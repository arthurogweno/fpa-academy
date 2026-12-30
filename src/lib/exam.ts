import type { Question, QuestionStat } from "./types.ts";

/** Deterministic PRNG so an exam built from a seed is reproducible. */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Questions the exam engine can mark by itself (no self-marking). */
export const autoMarkable = (q: Question) => q.type === "mcq" || q.type === "numeric" || q.type === "spot-error";

/**
 * Build an exam: auto-markable questions only, spread across objectives
 * (round-robin), so every learning objective is tested.
 */
export function buildExam(bank: Question[], size: number, seed: number): Question[] {
  const rand = mulberry32(seed);
  const pool = bank.filter(autoMarkable);
  const byObj = new Map<string, Question[]>();
  for (const q of shuffle(pool, rand)) {
    const list = byObj.get(q.objective) ?? [];
    list.push(q); byObj.set(q.objective, list);
  }
  const lists = shuffle([...byObj.values()], rand);
  const out: Question[] = [];
  while (out.length < Math.min(size, pool.length)) {
    for (const l of lists) {
      const q = l.shift();
      if (q && out.length < size) out.push(q);
    }
  }
  return out;
}

/**
 * Phase exam: an equal share of questions from every module in the phase (the remainder going to
 * the first modules), each share spread across that module's objectives. Shuffled at the end.
 */
export function buildPhaseExam(banks: Question[][], size: number, seed: number): Question[] {
  const rand = mulberry32(seed);
  const n = banks.length;
  const out: Question[] = [];
  banks.forEach((bank, i) => {
    const share = Math.floor(size / n) + (i < size % n ? 1 : 0);
    out.push(...buildExam(bank, share, seed + i + 1));
  });
  return shuffle(out, rand);
}

/** Weak spots: most-missed first, then least recently wrong. */
export function weakSpots(bank: Question[], stats: Record<string, QuestionStat | undefined>, size: number): Question[] {
  return bank
    .filter((q) => (stats[q.id]?.wrong ?? 0) > 0)
    .sort((a, b) => {
      const sa = stats[a.id]!, sb = stats[b.id]!;
      const ra = sa.wrong / (sa.wrong + sa.right), rb = sb.wrong / (sb.wrong + sb.right);
      return rb - ra || (sb.lastWrongAt ?? 0) - (sa.lastWrongAt ?? 0);
    })
    .slice(0, size);
}

export function parseNumber(input: string): number | null {
  const cleaned = input.replace(/kes|ksh|,|\s/gi, "").replace(/%$/, "");
  if (cleaned === "" || !/^-?\d*\.?\d+(e-?\d+)?$/i.test(cleaned)) return null;
  return Number(cleaned);
}

/** Mark one answer. For numeric, tolerance is absolute. */
export function mark(q: Question, given: string): boolean {
  if (q.type === "numeric" && q.answer) {
    const n = parseNumber(given);
    return n !== null && Math.abs(n - q.answer.value) <= q.answer.tolerance + 1e-9;
  }
  if (q.options) {
    const opt = q.options.find((o) => o.id === given);
    return !!opt?.correct;
  }
  return false; // case/excel are self-marked
}

export function score(results: boolean[]): number {
  return results.length ? results.filter(Boolean).length / results.length : 0;
}

/** Per-objective breakdown for the results screen. */
export function breakdown(questions: Question[], correct: Record<string, boolean>) {
  const map = new Map<string, { right: number; total: number }>();
  for (const q of questions) {
    const e = map.get(q.objective) ?? { right: 0, total: 0 };
    e.total++; if (correct[q.id]) e.right++;
    map.set(q.objective, e);
  }
  return [...map.entries()].map(([objective, v]) => ({ objective, ...v, pct: v.right / v.total }))
    .sort((a, b) => a.pct - b.pct);
}
