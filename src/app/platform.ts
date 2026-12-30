/**
 * Differences between the installable PWA and the claude.ai preview page.
 * The preview runs in a sandboxed frame: no service worker, no microphone, no YouTube iframes,
 * no Google sign-in, no direct downloads (they go through the `downloads` capability),
 * and only a plain #name may pass through the URL hash, so routing is kept in memory there.
 */
declare const __PREVIEW__: boolean;
export const PREVIEW: boolean = typeof __PREVIEW__ !== "undefined" && __PREVIEW__;

type DownloadsNS = { save: (r: { filename: string; data: Blob | ArrayBufferView | string }) => Promise<{ status: string }> };
type ClaudeGlobal = { use: (name: string) => Promise<unknown> };

let downloadsP: Promise<DownloadsNS | null> | null = null;
function downloads(): Promise<DownloadsNS | null> {
  const c = (globalThis as unknown as { claude?: ClaudeGlobal }).claude;
  if (!c?.use) return Promise.resolve(null);
  downloadsP ??= c.use("downloads").then((d) => (d as DownloadsNS) ?? null).catch(() => null);
  return downloadsP;
}
if (PREVIEW) setTimeout(() => { downloads(); }, 0); // warm up, never within the first run

/** Save a generated file. Returns a message for the toast. */
export async function saveFile(filename: string, data: Uint8Array | string, mime: string): Promise<string> {
  if (PREVIEW) {
    const d = await downloads();
    if (!d) return "Downloads aren't available in this view. Use the installed app to save files.";
    try { await d.save({ filename, data: typeof data === "string" ? data : new Blob([data as BlobPart], { type: mime }) }); return `Saved ${filename}.`; }
    catch (e) {
      const code = (e as { code?: string })?.code;
      if (code === "declined") return "Download cancelled.";
      if (code === "rate_limited") return "A download prompt is already open.";
      return "This view can't save files. Open the installed app to download.";
    }
  }
  const blob = new Blob([data as BlobPart], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return `Downloaded ${filename}.`;
}

export const CAN_EMBED_VIDEO = !PREVIEW;
export const CAN_RECORD = !PREVIEW && typeof MediaRecorder !== "undefined";
export const CAN_SYNC = !PREVIEW;
export const CAN_PRINT = !PREVIEW;
