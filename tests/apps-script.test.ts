import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const code = readFileSync(new URL("../apps-script/Code.gs", import.meta.url), "utf8");
const load = (globals: Record<string, unknown>) => { const ctx: Record<string, unknown> = { module: { exports: {} }, ...globals }; vm.createContext(ctx); vm.runInContext(code, ctx); return (ctx.module as { exports: Record<string, (...a: unknown[]) => unknown> }).exports; };
void require;

const tabs = {
  Focus: [["Item", "Value"], ["Next module", "2.3 Variance analysis"], ["Checks done on next module (of 4)", 2], ["Modules balanced", 8], ["Modules in programme", 22], ["Phase exams passed", 1], ["Weekly target (hours)", 10]],
  Exams: [["Date", "Type", "Scope", "Score %", "Questions"], ["2028-03-07", "exam", "2.2", 84, 25], ["2028-03-12", "phase", "1", 80, 40], ["2028-03-02", "exam", "2.1", 90, 25]],
  Hours: [["Week starting", "Hours", "Target", "Gap"], ["2028-02-14", 9, 10, -1], ["2028-02-21", 11, 10, 1], ["2028-02-28", 10, 10, 0], ["2028-03-06", 7.5, 10, -2.5]],
  Weak: [["Module", "Objective", "Wrong", "Right", "Miss rate %"], ["2.3", "Mix and efficiency", 4, 2, 67], ["1.3", "WACC", 2, 2, 50]],
};

test("weekly email: summarises the week that just ended, in Nairobi time", () => {
  const { buildWeeklyEmail } = load({});
  // Sunday 12 March 2028, 18:00 Nairobi = 15:00 UTC
  const m = buildWeeklyEmail(tabs, new Date("2028-03-12T15:00:00Z")) as Record<string, string | number>;
  assert.equal(m.hours, 7.5);
  assert.equal(m.exams, 2, "exams from 6 to 12 March only");
  assert.equal(m.passed, 1, "module 84% passes; phase 80% does not (85% needed)");
  assert.match(String(m.subject), /week of 2028-03-06: 7\.5 h of 10 · 1 exam passed/);
  assert.match(String(m.text), /WEAK TOPICS: 2\.3 Mix and efficiency \(67% missed\); 1\.3 WACC/);
  assert.match(String(m.text), /NEXT WEEK'S FOCUS: 2\.3 Variance analysis \(2 of 4 checks done\)/);
  assert.match(String(m.text), /Short by 2\.5 h/);
  assert.match(String(m.html), /<b style="color:#2f45c4">HOURS<\/b>/);
});

test("weekly email: sends only to the allowed account, and refuses any other", () => {
  const sent: Record<string, string>[] = [];
  const sheet = (rows: unknown[][]) => ({ getDataRange: () => ({ getValues: () => rows }) });
  const g = (email: string) => ({
    Session: { getEffectiveUser: () => ({ getEmail: () => email }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n: string) => sheet((tabs as Record<string, unknown[][]>)[n === "Weak spots" ? "Weak" : n] ?? []) }) },
    MailApp: { sendEmail: (o: Record<string, string>) => sent.push(o) },
  });
  load(g("aa.ogweno@gmail.com")).sendWeeklyEmail();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "aa.ogweno@gmail.com");
  assert.throws(() => load(g("someone@gmail.com")).sendWeeklyEmail(), /only runs for aa\.ogweno@gmail\.com/);
  assert.equal(sent.length, 1);
});

test("weekly trigger: Sunday 18:00 Africa/Nairobi, replacing old copies", () => {
  const made: string[] = []; const deleted: string[] = [];
  const builder: Record<string, unknown> = {};
  Object.assign(builder, {
    timeBased: () => builder, onWeekDay: (d: string) => { made.push(`day:${d}`); return builder; },
    atHour: (h: number) => { made.push(`hour:${h}`); return builder; }, inTimezone: (z: string) => { made.push(`tz:${z}`); return builder; }, create: () => made.push("create"),
  });
  load({ ScriptApp: { WeekDay: { SUNDAY: "SUNDAY" }, getProjectTriggers: () => [{ getHandlerFunction: () => "sendWeeklyEmail" }], deleteTrigger: () => deleted.push("x"), newTrigger: (f: string) => { made.push(`fn:${f}`); return builder; } } }).installWeeklyTrigger();
  assert.deepEqual(made, ["fn:sendWeeklyEmail", "day:SUNDAY", "hour:18", "tz:Africa/Nairobi", "create"]);
  assert.equal(deleted.length, 1);
});
