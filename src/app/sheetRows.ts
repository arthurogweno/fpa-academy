import { content } from "./state";
import { checks, checksDone, moduleStatuses, nextModule, phaseExamPassed } from "../lib/gating";
import type { Snapshot } from "../lib/store";
import type { ModuleProgress, Attempt, Session, RubricScore, JournalEntry, Module, PhaseExamProgress, QuestionStat } from "../lib/types";
import { weekStart } from "../lib/time";

/** Builds the readable Google Sheet tabs from a merged snapshot. The weekly email script reads Focus, Exams, Hours and Weak spots. */
export function sheetRows(snap: Snapshot, now = Date.now()) {
  const prog = Object.fromEntries((snap.moduleProgress ?? []).map((r) => [r.id, r as unknown as ModuleProgress]));
  const Modules: (string | number)[][] = [["Module", "Title", "Phase", "Checks (of 4)", "Balanced on", "Best exam %", "Lessons done", "Practice answers", "Manual unlock"]];
  for (const m of content.modules) {
    const p = prog[m.id];
    const c = checks(m as Module, p);
    Modules.push([m.id, m.title, m.phase, checksDone(c), p?.balancedAt ? new Date(p.balancedAt).toISOString().slice(0, 10) : "", p ? Math.round(p.examBest * 100) : "", p?.lessonsDone.length ?? 0, p?.practiceCount ?? 0, p?.manualUnlock ? p.manualUnlock.reason : ""]);
  }
  const Exams: (string | number)[][] = [["Date", "Type", "Scope", "Score %", "Questions"]];
  for (const a of (snap.attempts ?? []) as unknown as Attempt[]) if (a.mode !== "learn" && a.score !== undefined)
    Exams.push([new Date(a.startedAt).toISOString().slice(0, 10), a.mode, a.scope, Math.round(a.score * 100), a.questionIds.length]);
  const weeks = new Map<string, number>();
  for (const s of (snap.sessions ?? []) as unknown as Session[]) { const w = weekStart(Date.parse(s.date + "T12:00:00Z")); weeks.set(w, (weeks.get(w) ?? 0) + s.minutes); }
  const Hours: (string | number)[][] = [["Week starting", "Hours", "Target", "Gap"]];
  for (const [w, m] of [...weeks.entries()].sort()) Hours.push([w, +(m / 60).toFixed(2), 10, +(m / 60 - 10).toFixed(2)]);
  const Rubric: (string | number)[][] = [["Quarter", ...content.rubric.map((r) => r.name)]];
  for (const r of (snap.rubric ?? []) as unknown as RubricScore[]) Rubric.push([r.id, ...r.scores]);
  const Journal: (string | number)[][] = [["Date", "What happened", "Why", "So what"]];
  for (const j of ((snap.journal ?? []) as unknown as JournalEntry[]).sort((a, b) => a.date.localeCompare(b.date))) Journal.push([j.date, j.what, j.why, j.soWhat]);
  // Focus: what the weekly email calls "next week's focus"
  const pe = Object.fromEntries((snap.phaseExams ?? []).map((r) => [r.id, r as unknown as PhaseExamProgress]));
  const st = moduleStatuses(content.modules as Module[], prog, pe);
  const next = nextModule(content.modules as Module[], st);
  const nextP = next ? prog[next.id] : undefined;
  const thisWeek = weekStart(now);
  const Focus: (string | number)[][] = [
    ["Item", "Value"],
    ["Updated", new Date(now).toISOString().slice(0, 16).replace("T", " ") + " UTC"],
    ["Next module", next ? `${next.id} ${next.title}` : "All modules balance"],
    ["Checks done on next module (of 4)", next ? checksDone(checks(next as Module, nextP)) : 4],
    ["Modules balanced", content.modules.filter((m) => st[m.id] === "balanced").length],
    ["Modules in programme", content.modules.length],
    ["Phase exams passed", content.phases.filter((ph) => phaseExamPassed(ph.n, pe)).length],
    ["Hours this week", +(((weeks.get(thisWeek) ?? 0) / 60).toFixed(2))],
    ["Weekly target (hours)", 10],
  ];
  // Weak spots: objectives with the highest miss rate (at least 2 answers)
  const qById = new Map(content.modules.flatMap((m) => m.questions.map((q) => [q.id, q] as const)));
  const agg = new Map<string, { module: string; objective: string; wrong: number; right: number }>();
  for (const s of (snap.questionStats ?? []) as unknown as QuestionStat[]) {
    const q = qById.get(s.id); if (!q) continue;
    const k = `${q.moduleId}|${q.objective}`;
    const a = agg.get(k) ?? { module: q.moduleId, objective: q.objective, wrong: 0, right: 0 };
    a.wrong += s.wrong; a.right += s.right; agg.set(k, a);
  }
  const Weak: (string | number)[][] = [["Module", "Objective", "Wrong", "Right", "Miss rate %"]];
  for (const a of [...agg.values()].filter((a) => a.wrong + a.right >= 2 && a.wrong > 0).sort((x, y) => y.wrong / (y.wrong + y.right) - x.wrong / (x.wrong + x.right) || y.wrong - x.wrong).slice(0, 15))
    Weak.push([a.module, a.objective, a.wrong, a.right, Math.round((a.wrong / (a.wrong + a.right)) * 100)]);
  return { Focus, Modules, Exams, Hours, "Weak spots": Weak, Rubric, Journal };
}
