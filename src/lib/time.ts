/** Dates in East Africa Time (UTC+3, no daylight saving). Weeks start Monday. */
const EAT_OFFSET = 3 * 60 * 60 * 1000;
const DAY = 86_400_000;

export function eatDate(ms: number): string {
  return new Date(ms + EAT_OFFSET).toISOString().slice(0, 10);
}

export function weekStart(ms: number): string {
  const d = new Date(ms + EAT_OFFSET);
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - dow * DAY).toISOString().slice(0, 10);
}

export function dayIndex(ms: number): number {
  return (new Date(ms + EAT_OFFSET).getUTCDay() + 6) % 7;
}

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function addDays(iso: string, n: number): string {
  return new Date(Date.parse(iso + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso + "T00:00:00Z") - Date.parse(fromIso + "T00:00:00Z")) / DAY);
}

/** Consecutive study days ending today (or yesterday, so a streak isn't lost before today's session). */
export function streak(dates: Set<string>, todayIso: string): number {
  let d = dates.has(todayIso) ? todayIso : addDays(todayIso, -1);
  let n = 0;
  while (dates.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

/** Last day of the programme month m (1-based) counted from the start date. */
export function monthEnd(startIso: string, m: number): string {
  const s = new Date(startIso + "T00:00:00Z");
  return new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + m, 0)).toISOString().slice(0, 10);
}

export function fmtKES(n: number, decimals = 0): string {
  const sign = n < 0 ? "−" : "";
  return `${sign}KES ${Math.abs(n).toLocaleString("en-KE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }): string {
  return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
}

export function fmtHours(minutes: number): string {
  const h = minutes / 60;
  return h % 1 === 0 ? `${h}` : h.toFixed(1);
}
