/**
 * Google sync, free tier only:
 *  - Full backup: fpa-academy.json in Drive appDataFolder (scope drive.appdata).
 *  - Readable copy: Google Sheet "FP&A Academy — Progress" (scope drive.file).
 * Sign-in uses Google Identity Services' token client in the browser. Only the
 * allowed account may sync. `fetchFn` is injectable so this is unit-tested without Google.
 */
import { mergeSnapshots, type Snapshot } from "./store.ts";

export const SCOPES = [
  "openid", "email",
  "https://www.googleapis.com/auth/drive.appdata",
  "https://www.googleapis.com/auth/drive.file",
].join(" ");

export const BACKUP_NAME = "fpa-academy.json";
export const SHEET_TITLE = "FP&A Academy — Progress";
export const SHEET_TABS = ["Focus", "Modules", "Exams", "Hours", "Weak spots", "Rubric", "Journal"] as const;

type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

export class SyncError extends Error {}

export class GoogleSync {
  constructor(private token: string, private fetchFn: FetchFn = fetch) {}

  private async call(url: string, init: RequestInit = {}) {
    const res = await this.fetchFn(url, { ...init, headers: { Authorization: `Bearer ${this.token}`, ...(init.headers ?? {}) } });
    if (!res.ok) throw new SyncError(`Google returned ${res.status} for ${new URL(url).pathname}`);
    return res;
  }

  async email(): Promise<string> {
    const r = await this.call("https://www.googleapis.com/oauth2/v3/userinfo");
    return ((await r.json()) as { email: string }).email;
  }

  async findBackup(): Promise<string | undefined> {
    const q = encodeURIComponent(`name='${BACKUP_NAME}' and trashed=false`);
    const r = await this.call(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)`);
    return ((await r.json()) as { files: { id: string }[] }).files[0]?.id;
  }

  async readBackup(id: string): Promise<Snapshot> {
    const r = await this.call(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
    const j = await r.json();
    return (j?.data ?? {}) as Snapshot;
  }

  async writeBackup(snap: Snapshot, existingId?: string): Promise<string> {
    const body = JSON.stringify({ app: "fpa-academy", version: 1, savedAt: new Date().toISOString(), data: snap });
    if (existingId) {
      await this.call(`https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=media`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body,
      });
      return existingId;
    }
    const boundary = "fpa" + Math.random().toString(36).slice(2);
    const meta = JSON.stringify({ name: BACKUP_NAME, parents: ["appDataFolder"], mimeType: "application/json" });
    const multipart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
    const r = await this.call("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
      method: "POST", headers: { "Content-Type": `multipart/related; boundary=${boundary}` }, body: multipart,
    });
    return ((await r.json()) as { id: string }).id;
  }

  async ensureSheet(existingId?: string): Promise<string> {
    if (existingId) {
      // Sheets made by older versions may lack newer tabs: add any that are missing.
      const r = await this.call(`https://sheets.googleapis.com/v4/spreadsheets/${existingId}?fields=sheets.properties.title`);
      const have = new Set((((await r.json()) as { sheets?: { properties: { title: string } }[] }).sheets ?? []).map((x) => x.properties.title));
      const missing = SHEET_TABS.filter((t) => !have.has(t));
      if (missing.length) await this.call(`https://sheets.googleapis.com/v4/spreadsheets/${existingId}:batchUpdate`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requests: missing.map((t) => ({ addSheet: { properties: { title: t } } })) }),
      });
      return existingId;
    }
    const r = await this.call("https://sheets.googleapis.com/v4/spreadsheets", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ properties: { title: SHEET_TITLE, timeZone: "Africa/Nairobi" }, sheets: SHEET_TABS.map((t) => ({ properties: { title: t } })) }),
    });
    return ((await r.json()) as { spreadsheetId: string }).spreadsheetId;
  }

  async writeSheet(sheetId: string, tabs: Record<(typeof SHEET_TABS)[number], (string | number)[][]>) {
    const data = SHEET_TABS.map((t) => ({ range: `'${t}'!A1`, values: tabs[t] }));
    await this.call(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values:batchClear`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ranges: SHEET_TABS.map((t) => `'${t}'!A:Z`) }),
    });
    await this.call(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values:batchUpdate`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ valueInputOption: "RAW", data }),
    });
  }
}

/**
 * One full sync round: check the account, pull, merge, push backup, refresh the Sheet.
 * Returns the merged snapshot for the caller to write locally.
 */
export async function syncOnce(opts: {
  sync: GoogleSync; allowedEmail: string; local: Snapshot;
  driveFileId?: string; sheetId?: string;
  sheetRows: (snap: Snapshot) => Record<(typeof SHEET_TABS)[number], (string | number)[][]>;
}) {
  const email = (await opts.sync.email()).toLowerCase();
  if (email !== opts.allowedEmail.toLowerCase()) throw new SyncError(`Signed in as ${email}. Only ${opts.allowedEmail} can sync.`);
  const fileId = opts.driveFileId ?? (await opts.sync.findBackup());
  const remote = fileId ? await opts.sync.readBackup(fileId) : {};
  const merged = mergeSnapshots(opts.local, remote);
  const newFileId = await opts.sync.writeBackup(merged, fileId);
  const sheetId = await opts.sync.ensureSheet(opts.sheetId);
  await opts.sync.writeSheet(sheetId, opts.sheetRows(merged));
  return { merged, driveFileId: newFileId, sheetId };
}
