import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import contentJson from "@content";
import type {
  Content, Module, ModuleProgress, PhaseExamProgress, Attempt, QuestionStat, Session, JournalEntry,
  RubricScore, CheckpointState, ForecastEntry, ProjectState, LogEntry, Settings, SyncMeta, PracticeScore,
} from "../lib/types";
import { IDBAdapter, MemoryAdapter, STORES, type Adapter, type Rec, type StoreName, exportSnapshot, importSnapshot } from "../lib/store";
import type { CardState } from "../lib/fsrs";
import { moduleStatuses, checks, isBalanced, emptyProgress, type ModuleStatus } from "../lib/gating";
import { eatDate } from "../lib/time";

export const content = contentJson as unknown as Content & { core?: boolean };

// ---------- On-demand module content ----------
// The installable app ships a light "core" content file and fetches each module's lessons, questions,
// flashcards, illustrations, explainer and exercise the first time a screen needs them (the service
// worker caches them for offline use). The one-file preview carries everything, so nothing is fetched.
const loadedMods = new Set<string>();
const inflight = new Map<string, Promise<void>>();
export const isModuleLoaded = (id: string) => !content.core || loadedMods.has(id);
export function loadModule(id: string, priority: "high" | "low" = "high"): Promise<void> {
  if (isModuleLoaded(id)) return Promise.resolve();
  let p = inflight.get(id);
  if (!p) {
    p = fetch(`content/${id}.json`, { priority } as RequestInit).then((r) => { if (!r.ok) throw new Error(`content ${id}: ${r.status}`); return r.json(); })
      .then((heavy) => { Object.assign(content.modules.find((m) => m.id === id)!, heavy, { stub: false }); loadedMods.add(id); })
      .finally(() => inflight.delete(id));
    inflight.set(id, p);
  }
  return p;
}
/**
 * Background prefetch: once the first screen is up, quietly fetch every module's content
 * (the given one first), one at a time while the browser is idle, so later screens open instantly.
 */
export function prefetchModules(firstId?: string) {
  if (!content.core) return;
  const ids = content.modules.map((m) => m.id);
  const order = firstId ? [firstId, ...ids.filter((i) => i !== firstId)] : ids;
  const idle = (cb: () => void) => ("requestIdleCallback" in window ? (window as unknown as { requestIdleCallback: (f: () => void, o: { timeout: number }) => void }).requestIdleCallback(cb, { timeout: 2000 }) : setTimeout(cb, 300));
  const step = (i: number) => { if (i >= order.length) return; idle(() => { loadModule(order[i], "low").catch(() => undefined).finally(() => step(i + 1)); }); };
  step(0);
}
export const loadAllModules = () => Promise.all(content.modules.map((m) => loadModule(m.id))).then(() => undefined);
/** True once every listed module's full content is in memory; starts loading if not. */
export function useModules(ids: string[]): { ready: boolean; failed: boolean } {
  const [, bump] = useState(0);
  const [failed, setFailed] = useState(false);
  const ready = ids.every(isModuleLoaded);
  const key = ids.join(",");
  useEffect(() => {
    if (ready) return;
    let live = true;
    setFailed(false);
    Promise.all(ids.map((i) => loadModule(i))).then(() => live && bump((x) => x + 1)).catch((e) => { console.error("module load failed", e); if (live) setFailed(true); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
  return { ready, failed };
}
export const ALLOWED_EMAIL = "aa.ogweno@gmail.com";
export const PROGRAMME_START = "2027-01-04";

export type Data = {
  settings: Settings;
  syncMeta: SyncMeta;
  moduleProgress: Record<string, ModuleProgress>;
  phaseExams: Record<string, PhaseExamProgress>;
  attempts: Record<string, Attempt>;
  questionStats: Record<string, QuestionStat>;
  cards: Record<string, CardState>;
  sessions: Record<string, Session>;
  journal: Record<string, JournalEntry>;
  rubric: Record<string, RubricScore>;
  checkpoints: Record<string, CheckpointState>;
  forecastLog: Record<string, ForecastEntry>;
  projects: Record<string, ProjectState>;
  log: Record<string, LogEntry>;
  practiceScores: Record<string, PracticeScore>;
};

const defaultSettings = (): Settings => ({
  id: "settings", startDate: PROGRAMME_START, narration: true, onboarded: false, allowedEmail: ALLOWED_EMAIL, updatedAt: 0,
});

function pickAdapter(): Adapter {
  try { if (typeof indexedDB !== "undefined") return new IDBAdapter(); } catch { /* private mode etc. */ }
  return new MemoryAdapter();
}

type Ctx = {
  ready: boolean;
  data: Data;
  now: () => number;
  today: string;
  statuses: Record<string, ModuleStatus>;
  put: <S extends keyof Data>(store: S, rec: Rec) => Promise<void>;
  patchProgress: (moduleId: string, patch: Partial<ModuleProgress>) => Promise<void>;
  patchSettings: (patch: Partial<Settings>) => Promise<void>;
  log: (kind: string, detail: string) => Promise<void>;
  toast: (msg: string) => void;
  toastMsg: string | null;
  adapter: Adapter;
  reload: () => Promise<void>;
  exportAll: () => Promise<ReturnType<typeof exportSnapshot>>;
  importAll: (snap: Awaited<ReturnType<typeof exportSnapshot>>, mode: "merge" | "replace") => Promise<void>;
  balancedJustNow: string | null;
};

const AppCtx = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(AppCtx); if (!c) throw new Error("useApp outside provider"); return c; };

const toMap = <T extends { id: string }>(rows: Rec[]) => Object.fromEntries(rows.filter((r) => !r.deleted).map((r) => [r.id, r])) as unknown as Record<string, T>;

export function AppProvider({ children, adapter: given }: { children: React.ReactNode; adapter?: Adapter }) {
  const adapter = useMemo(() => given ?? pickAdapter(), [given]);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(() => ({
    settings: defaultSettings(), syncMeta: { id: "sync", schema: 1, updatedAt: 0 },
    moduleProgress: {}, phaseExams: {}, attempts: {}, questionStats: {}, cards: {}, sessions: {}, journal: {},
    rubric: {}, checkpoints: {}, forecastLog: {}, projects: {}, log: {}, practiceScores: {},
  }));
  const [toastMsg, setToast] = useState<string | null>(null);
  const [balancedJustNow, setBalancedJustNow] = useState<string | null>(null);
  const toastTimer = useRef<number>(0);
  const now = useCallback(() => Date.now(), []);

  const reload = useCallback(async () => {
    const all: Partial<Record<StoreName, Rec[]>> = {};
    for (const s of STORES) if (s !== "recordings") all[s] = await adapter.all(s);
    setData({
      settings: { ...defaultSettings(), ...((all.settings ?? [])[0] as unknown as Settings | undefined) },
      syncMeta: ((all.syncMeta ?? [])[0] as unknown as SyncMeta) ?? { id: "sync", schema: 1, updatedAt: 0 },
      moduleProgress: toMap(all.moduleProgress ?? []), phaseExams: toMap(all.phaseExams ?? []),
      attempts: toMap(all.attempts ?? []), questionStats: toMap(all.questionStats ?? []), cards: toMap(all.cards ?? []),
      sessions: toMap(all.sessions ?? []), journal: toMap(all.journal ?? []), rubric: toMap(all.rubric ?? []),
      checkpoints: toMap(all.checkpoints ?? []), forecastLog: toMap(all.forecastLog ?? []), projects: toMap(all.projects ?? []),
      log: toMap(all.log ?? []), practiceScores: toMap(all.practiceScores ?? []),
    });
    setReady(true);
  }, [adapter]);

  useEffect(() => { reload(); }, [reload]);

  const put = useCallback(async <S extends keyof Data>(store: S, rec: Rec) => {
    const stamped = { ...rec, updatedAt: Date.now() };
    // Optimistic: the screen updates on this frame (feedback on input, apple-motion §1); storage follows.
    setData((d) => {
      const next = (store === "settings" || store === "syncMeta")
        ? { ...d, [store]: stamped }
        : { ...d, [store]: { ...(d[store] as Record<string, Rec>), [rec.id]: stamped } };
      dataRef.current = next as Data;
      return next as Data;
    });
    await adapter.put(store as StoreName, stamped);
  }, [adapter]);

  const log = useCallback(async (kind: string, detail: string) => {
    const at = Date.now();
    await put("log", { id: `${at}-${Math.random().toString(36).slice(2, 6)}`, at, kind, detail, updatedAt: at });
  }, [put]);

  const dataRef = useRef(data);
  dataRef.current = data;

  const patchProgress = useCallback(async (moduleId: string, patch: Partial<ModuleProgress>) => {
    const cur = dataRef.current.moduleProgress[moduleId] ?? emptyProgress(moduleId);
    const next = { ...cur, ...patch } as ModuleProgress;
    const mod = content.modules.find((m) => m.id === moduleId) as Module | undefined;
    if (mod && !cur.balancedAt && isBalanced(checks(mod, next))) {
      next.balancedAt = Date.now();
      setBalancedJustNow(moduleId);
      setTimeout(() => setBalancedJustNow(null), 4000);
      await log("balanced", `Module ${moduleId} balances`);
    }
    await put("moduleProgress", next as unknown as Rec);
  }, [put, log]);

  const patchSettings = useCallback(async (patch: Partial<Settings>) => {
    await put("settings", { ...dataRef.current.settings, ...patch } as unknown as Rec);
  }, [put]);

  const toast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const statuses = useMemo(
    () => moduleStatuses(content.modules, data.moduleProgress, data.phaseExams),
    [data.moduleProgress, data.phaseExams],
  );

  const value: Ctx = {
    ready, data, now, today: eatDate(Date.now()), statuses, put, patchProgress, patchSettings, log, toast, toastMsg,
    adapter, reload, balancedJustNow,
    exportAll: () => exportSnapshot(adapter),
    importAll: async (snap, mode) => { await importSnapshot(adapter, snap, mode); await reload(); },
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export const moduleById = (id: string) => content.modules.find((m) => m.id === id) as Module | undefined;
export const lessonById = (id: string) => {
  for (const m of content.modules) { const l = m.lessons.find((x) => x.id === id); if (l) return { mod: m as Module, lesson: l }; }
  return undefined;
};
export const allQuestions = () => content.modules.flatMap((m) => m.questions);
