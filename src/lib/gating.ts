import type { Module, ModuleProgress, PhaseExamProgress } from "./types.ts";

export const MIN_PRACTICE = 20;
export const COOL_OFF_MS = 24 * 60 * 60 * 1000;

export type Checks = { learn: boolean; practise: boolean; doIt: boolean; exam: boolean };
export type ModuleStatus = "balanced" | "available" | "locked" | "manual" | "outline";

export function emptyProgress(moduleId: string, now = 0): ModuleProgress {
  return {
    id: moduleId, lessonsDone: [], practiceCount: 0, cardsReviewed: false,
    exerciseTicks: [], exerciseDone: false, examBest: 0, updatedAt: now,
  };
}

export function checks(mod: Module, p: ModuleProgress | undefined): Checks {
  const pr = p ?? emptyProgress(mod.id);
  const learn = mod.lessons.length > 0 && mod.lessons.every((l) => pr.lessonsDone.includes(l.id));
  const practise = mod.questions.length > 0 && pr.practiceCount >= Math.min(MIN_PRACTICE, mod.questions.length) && (mod.flashcards.length === 0 || pr.cardsReviewed);
  const doIt = pr.exerciseDone && (mod.exercise ? pr.exerciseTicks.length >= mod.exercise.rubric.length : true);
  const exam = pr.examBest >= mod.passMark;
  return { learn, practise, doIt, exam };
}

export const isBalanced = (c: Checks) => c.learn && c.practise && c.doIt && c.exam;
export const checksDone = (c: Checks) => [c.learn, c.practise, c.doIt, c.exam].filter(Boolean).length;

/** Status for every module, in programme order. */
export function moduleStatuses(
  modules: Module[],
  progress: Record<string, ModuleProgress | undefined>,
  phaseExams: Record<string, PhaseExamProgress | undefined>,
): Record<string, ModuleStatus> {
  const out: Record<string, ModuleStatus> = {};
  const ordered = [...modules].sort((a, b) => a.order - b.order);
  ordered.forEach((m, i) => {
    const p = progress[m.id];
    if (p && isBalanced(checks(m, p))) { out[m.id] = "balanced"; return; }
    let unlocked = i === 0;
    if (!unlocked) {
      const prev = ordered[i - 1];
      const prevDone = out[prev.id] === "balanced";
      const crossesPhase = prev.phase !== m.phase;
      const phasePassed = !crossesPhase || phaseExamPassed(prev.phase, phaseExams);
      unlocked = prevDone && phasePassed;
    }
    if (m.status === "outline" && !p?.manualUnlock) { out[m.id] = unlocked ? "outline" : "locked"; return; }
    if (unlocked) out[m.id] = "available";
    else if (p?.manualUnlock) out[m.id] = "manual";
    else out[m.id] = "locked";
  });
  return out;
}

export function phaseExamPassed(phase: number, phaseExams: Record<string, PhaseExamProgress | undefined>): boolean {
  const pe = phaseExams[`phase-${phase}`];
  return !!pe && (!!pe.passedAt || !!pe.manualUnlock);
}

export function phaseExamAvailable(phase: number, modules: Module[], statuses: Record<string, ModuleStatus>): boolean {
  return modules.filter((m) => m.phase === phase).every((m) => statuses[m.id] === "balanced");
}

/** Milliseconds left before a failed exam can be retaken; 0 if it can be taken now. */
export function coolOffRemaining(lastFailAt: number | undefined, now: number): number {
  if (!lastFailAt) return 0;
  return Math.max(0, lastFailAt + COOL_OFF_MS - now);
}

export function nextModule(modules: Module[], statuses: Record<string, ModuleStatus>): Module | undefined {
  return [...modules].sort((a, b) => a.order - b.order)
    .find((m) => statuses[m.id] === "available" || statuses[m.id] === "manual" || statuses[m.id] === "outline");
}
