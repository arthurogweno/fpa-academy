import type { Stamped } from "./types.ts";

/** Every user-data store. Recordings are local-only and never synced. */
export const STORES = [
  "settings", "moduleProgress", "phaseExams", "attempts", "questionStats", "cards",
  "sessions", "journal", "rubric", "checkpoints", "forecastLog", "projects", "log", "practiceScores",
  "syncMeta", "recordings",
] as const;
export type StoreName = (typeof STORES)[number];
export const SYNCED: StoreName[] = STORES.filter((s) => s !== "recordings" && s !== "syncMeta");

export type Rec = Stamped & { id: string; [k: string]: unknown };
export type Snapshot = Partial<Record<StoreName, Rec[]>>;

export interface Adapter {
  all(store: StoreName): Promise<Rec[]>;
  put(store: StoreName, rec: Rec): Promise<void>;
  clear(store: StoreName): Promise<void>;
}

export class MemoryAdapter implements Adapter {
  data = new Map<StoreName, Map<string, Rec>>();
  private m(s: StoreName) { if (!this.data.has(s)) this.data.set(s, new Map()); return this.data.get(s)!; }
  async all(s: StoreName) { return [...this.m(s).values()]; }
  async put(s: StoreName, r: Rec) { this.m(s).set(r.id, structuredClone(r)); }
  async clear(s: StoreName) { this.m(s).clear(); }
}

export class IDBAdapter implements Adapter {
  private db: Promise<IDBDatabase>;
  constructor(name = "fpa-academy", version = 2) {
    this.db = new Promise((resolve, reject) => {
      const req = indexedDB.open(name, version);
      req.onupgradeneeded = () => {
        for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: "id" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  private async tx(s: StoreName, mode: IDBTransactionMode) {
    return (await this.db).transaction(s, mode).objectStore(s);
  }
  async all(s: StoreName): Promise<Rec[]> {
    const os = await this.tx(s, "readonly");
    return new Promise((res, rej) => { const r = os.getAll(); r.onsuccess = () => res(r.result as Rec[]); r.onerror = () => rej(r.error); });
  }
  async put(s: StoreName, rec: Rec) {
    const os = await this.tx(s, "readwrite");
    await new Promise<void>((res, rej) => { const r = os.put(rec); r.onsuccess = () => res(); r.onerror = () => rej(r.error); });
  }
  async clear(s: StoreName) {
    const os = await this.tx(s, "readwrite");
    await new Promise<void>((res, rej) => { const r = os.clear(); r.onsuccess = () => res(); r.onerror = () => rej(r.error); });
  }
}

/** Per-record last-write-wins merge. Tombstones (deleted: true) win if newer. */
export function mergeRecords(a: Rec[], b: Rec[]): Rec[] {
  const map = new Map<string, Rec>();
  for (const r of [...a, ...b]) {
    const cur = map.get(r.id);
    if (!cur || r.updatedAt > cur.updatedAt) map.set(r.id, r);
  }
  return [...map.values()];
}

export function mergeSnapshots(local: Snapshot, remote: Snapshot): Snapshot {
  const out: Snapshot = {};
  for (const s of SYNCED) out[s] = mergeRecords(local[s] ?? [], remote[s] ?? []);
  return out;
}

export async function exportSnapshot(ad: Adapter, stores: StoreName[] = SYNCED): Promise<Snapshot> {
  const snap: Snapshot = {};
  for (const s of stores) snap[s] = await ad.all(s);
  return snap;
}

export async function importSnapshot(ad: Adapter, snap: Snapshot, mode: "merge" | "replace" = "merge") {
  for (const s of SYNCED) {
    const incoming = snap[s];
    if (!incoming) continue;
    if (mode === "replace") { await ad.clear(s); for (const r of incoming) await ad.put(s, r); continue; }
    const merged = mergeRecords(await ad.all(s), incoming);
    for (const r of merged) await ad.put(s, r);
  }
}

export const BACKUP_VERSION = 1;
export function toBackupJSON(snap: Snapshot, now: number): string {
  return JSON.stringify({ app: "fpa-academy", version: BACKUP_VERSION, exportedAt: new Date(now).toISOString(), data: snap }, null, 2);
}
export function fromBackupJSON(text: string): Snapshot {
  const j = JSON.parse(text);
  if (j?.app !== "fpa-academy" || typeof j.data !== "object") throw new Error("This file isn't an FP&A Academy backup.");
  return j.data as Snapshot;
}
