import { content } from "./state";
import { checks, checksDone } from "../lib/gating";
import type { Snapshot } from "../lib/store";
import type { ModuleProgress, Attempt, Session, RubricScore, JournalEntry, Module } from "../lib/types";
import { weekStart } from "../lib/time";

/** Builds the readable Google Sheet tabs from a merged snapshot. */
export function sheetRows(snap: Snapshot) {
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
  return { Modules, Exams, Hours, Rubric, Journal };
}
