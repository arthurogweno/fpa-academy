// ---------- Content (compiled from /content and docs/fpa-plan.md) ----------

export type Video = {
  youtubeId: string; title: string; channel: string;
  start: number; end: number; why: string;
  verifiedAt: string; verifiedVia: "page-fetch" | "search-listing";
};

export type KeyTerm = { term: string; def: string };

export type Lesson = {
  id: string; moduleId: string; n: number; title: string; minutes: number;
  oneSentence: string; simply: string;
  illustration: { id: string; caption: string };
  deepDive: string; worked: string; mistakes: string; interviews: string;
  videos: Video[]; doIt: string; keyTerms: KeyTerm[];
};

export type QType = "mcq" | "numeric" | "spot-error" | "case" | "excel";

export type Question = {
  id: string; moduleId: string; type: QType; objective: string; difficulty: 1 | 2 | 3;
  prompt: string;
  options?: { id: string; text: string; correct: boolean; why: string }[];
  answer?: { value: number; tolerance: number; unit?: string; calc: string };
  modelAnswer?: string; rubric?: string[];
  explanation: string;
};

export type Flashcard = { id: string; moduleId: string; front: string; back: string };

export type ExplainerStep = { at: number; caption: string; narration: string; state: Record<string, unknown> };
export type Explainer = { id: string; moduleId: string; title: string; duration: number; illustration: string; steps: ExplainerStep[] };

export type Exercise = { title: string; brief: string; rubric: string[]; workbook: WorkbookSpec };

export type CellSpec = string | number | { f: string } | null;
export type SheetSpec = { name: string; rows: CellSpec[][]; widths?: number[]; boldRows?: number[] };
export type WorkbookSpec = { fileName: string; sheets: SheetSpec[] };

export type Module = {
  id: string; phase: number; order: number; title: string; objective: string; hours: number;
  resource: string; exerciseSummary: string; proof: string; cpaLink: string;
  status: "ready" | "outline";
  lessons: Lesson[]; questions: Question[]; flashcards: Flashcard[];
  explainer?: Explainer; exercise?: Exercise; outline: string[];
  examSize: number; passMark: number;
};

export type Phase = { n: number; title: string; months: string; dates: string; focus: string; hours: number; passMark: number };
export type Project = { n: number; title: string; brief: string; data: string; deliverables: string; excellent: string; when: string };
export type Checkpoint = { month: number; by: string; text: string };
export type RubricDim = { name: string; five: string; targets: number[] };
export type TimetableRow = { day: string; fpa: number; cpa: number; what: string };

export type Content = {
  generatedAt: string;
  phases: Phase[]; modules: Module[]; projects: Project[]; checkpoints: Checkpoint[];
  rubric: RubricDim[]; rubricQuarters: string[]; interview: string[]; cases: string[];
  timetable: TimetableRow[]; habits: string[];
};

// ---------- User data (IndexedDB) ----------

export type Stamped = { updatedAt: number; deleted?: boolean };

export type ModuleProgress = Stamped & {
  id: string; // moduleId
  lessonsDone: string[];
  practiceCount: number;
  cardsReviewed: boolean;
  exerciseTicks: number[];
  exerciseDone: boolean;
  examBest: number;      // 0..1
  examLastFailAt?: number;
  balancedAt?: number;
  manualUnlock?: { at: number; reason: string };
};

export type PhaseExamProgress = Stamped & { id: string; best: number; passedAt?: number; lastFailAt?: number; manualUnlock?: { at: number; reason: string } };

export type AttemptAnswer = { qid: string; given: string; correct: boolean; ms: number; selfScore?: number };
export type Attempt = Stamped & {
  id: string; mode: "learn" | "exam" | "weak" | "phase"; scope: string;
  startedAt: number; endedAt?: number; questionIds: string[]; answers: AttemptAnswer[]; score?: number;
};

export type QuestionStat = Stamped & { id: string; right: number; wrong: number; lastWrongAt?: number };
export type Session = Stamped & { id: string; date: string; moduleId: string; minutes: number; source: "timer" | "manual" };
export type JournalEntry = Stamped & { id: string; date: string; what: string; why: string; soWhat: string };
export type RubricScore = Stamped & { id: string; scores: number[] };
export type CheckpointState = Stamped & { id: string; done: boolean; note?: string };
export type ForecastEntry = Stamped & { id: string; date: string; what: string; predicted: number; actual?: number };
export type ProjectState = Stamped & { id: string; status: "not-started" | "in-progress" | "published"; ticks: number[]; links: string[] };
export type LogEntry = Stamped & { id: string; at: number; kind: string; detail: string };
export type Settings = Stamped & {
  id: "settings"; startDate: string; narration: boolean; onboarded: boolean;
  googleClientId?: string; allowedEmail: string;
};
export type SyncMeta = Stamped & { id: "sync"; lastSyncAt?: number; driveFileId?: string; sheetId?: string; schema: number; lastError?: string };
