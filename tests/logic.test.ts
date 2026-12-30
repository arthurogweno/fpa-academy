import { test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { stepSpring, isSettled, project, rubberband, animateSpring, velocityFromHistory } from "../src/lib/spring.ts";
import { newCard, review, intervalDays, retrievability } from "../src/lib/fsrs.ts";
import { checks, isBalanced, moduleStatuses, coolOffRemaining, emptyProgress, phaseExamAvailable, COOL_OFF_MS } from "../src/lib/gating.ts";
import { buildExam, mark, parseNumber, score, weakSpots, breakdown, autoMarkable } from "../src/lib/exam.ts";
import { MemoryAdapter, mergeRecords, exportSnapshot, importSnapshot, toBackupJSON, fromBackupJSON } from "../src/lib/store.ts";
import { GoogleSync, syncOnce, SyncError } from "../src/lib/sync.ts";
import { buildXlsx, prefixFormula, colName } from "../src/lib/xlsx.ts";
import { streak, weekStart, eatDate, monthEnd, fmtKES } from "../src/lib/time.ts";
import content from "../src/generated/content.json" with { type: "json" };
import type { Content, Module, ModuleProgress } from "../src/lib/types.ts";

const C = content as unknown as Content;
const m11 = C.modules.find((m) => m.id === "1.1")! as Module;

// ---------- spring ----------
test("critically damped spring reaches target without overshoot", () => {
  let x = 0, v = 0, max = 0;
  for (let i = 0; i < 240; i++) { [x, v] = stepSpring(x, v, 100, { dampingRatio: 1, response: 0.35 }, 1 / 60); max = Math.max(max, x); }
  assert.ok(isSettled(x, v, 100, 0.05), `settled at ${x}`);
  assert.ok(max <= 100.01, `no overshoot (max ${max})`);
});
test("under-damped spring overshoots", () => {
  let x = 0, v = 0, max = 0;
  for (let i = 0; i < 120; i++) { [x, v] = stepSpring(x, v, 100, { dampingRatio: 0.5, response: 0.3 }, 1 / 60); max = Math.max(max, x); }
  assert.ok(max > 100);
});
test("momentum projection and rubber-banding match Apple's formulas", () => {
  assert.equal(Math.round(project(1000)), 499);
  assert.equal(project(0), 0);
  const r = rubberband(100, 400);
  assert.ok(r > 0 && r < 100);
  assert.ok(rubberband(1000, 400) < 400 * 1.01);
});
test("velocity from pointer history", () => {
  const v = velocityFromHistory([{ t: 0, y: 0 }, { t: 50, y: 25 }, { t: 100, y: 50 }]);
  assert.equal(Math.round(v), 500);
});
test("animateSpring can be retargeted mid-flight without jumping", () => {
  const frames: ((t: number) => void)[] = [];
  const raf = (cb: (t: number) => void) => { frames.push(cb); return frames.length; };
  const seen: number[] = [];
  const h = animateSpring(0, 100, { dampingRatio: 1, response: 0.35 }, (x) => seen.push(x), { raf, caf: () => {} });
  let t = 0;
  for (let i = 0; i < 10; i++) frames.shift()!(t += 16);
  const mid = h.value;
  h.retarget(0);
  frames.shift()!(t += 16);
  assert.ok(Math.abs(seen.at(-1)! - mid) < 15, "continues from the presentation value");
  for (let i = 0; i < 300 && frames.length; i++) frames.shift()!(t += 16);
  assert.equal(h.value, 0);
});
test("reduced motion jumps straight to target", () => {
  let last = -1;
  animateSpring(0, 50, { dampingRatio: 1, response: 0.35 }, (x) => (last = x), { reduced: true, raf: () => 0, caf: () => {} });
  assert.equal(last, 50);
});

// ---------- FSRS ----------
test("FSRS: Good grows the interval; Again schedules a 10-minute relearn", () => {
  const t0 = Date.UTC(2027, 0, 4);
  let c = review(newCard("x", t0), 3, t0);
  assert.ok(c.stability > 3 && c.stability < 4);
  const first = intervalDays(c.stability);
  c = review(c, 3, c.due);
  assert.ok(intervalDays(c.stability) > first, "second interval longer");
  const lapsed = review(c, 1, c.due);
  assert.equal(lapsed.lapses, 1);
  assert.equal(lapsed.due - c.due, 10 * 60_000);
  assert.ok(lapsed.stability < c.stability);
});
test("FSRS retrievability is 90% at t = stability", () => {
  assert.ok(Math.abs(retrievability(10, 10) - 0.9) < 1e-9);
});

// ---------- gating ----------
test("module 1.1 is available first; 1.2 locked until 1.1 balances", () => {
  const st = moduleStatuses(C.modules, {}, {});
  assert.equal(st["1.1"], "available");
  assert.equal(st["1.2"], "locked");
});
function balancedProgress(m: Module): ModuleProgress {
  return {
    ...emptyProgress(m.id, 1), lessonsDone: m.lessons.map((l) => l.id), practiceCount: 20, cardsReviewed: true,
    exerciseDone: true, exerciseTicks: m.exercise!.rubric.map((_, i) => i), examBest: 0.84,
  };
}
test("all four checks needed to balance", () => {
  const p = balancedProgress(m11);
  assert.ok(isBalanced(checks(m11, p)));
  assert.equal(isBalanced(checks(m11, { ...p, examBest: 0.79 })), false, "79% fails the 80% mark");
  assert.equal(isBalanced(checks(m11, { ...p, practiceCount: 19 })), false);
  assert.equal(isBalanced(checks(m11, { ...p, exerciseTicks: [0, 1] })), false);
  assert.equal(isBalanced(checks(m11, { ...p, lessonsDone: [] })), false);
});
test("balancing 1.1 makes 1.2 available and keeps 1.3 locked", () => {
  const st = moduleStatuses(C.modules, { "1.1": balancedProgress(m11) }, {});
  assert.equal(st["1.1"], "balanced");
  assert.equal(st["1.2"], "available");
  assert.equal(st["1.3"], "locked");
});
test("modules not yet written are never offered as available", () => {
  const st = moduleStatuses(C.modules, {}, {});
  for (const m of C.modules) if (m.status === "outline") assert.ok(["outline", "locked"].includes(st[m.id]));
});
test("unlock anyway marks a locked module as manual", () => {
  const st = moduleStatuses(C.modules, { "1.3": { ...emptyProgress("1.3"), manualUnlock: { at: 1, reason: "Did this at uni" } } }, {});
  assert.equal(st["1.3"], "manual");
});
test("phase exam availability and 24-hour cool-off", () => {
  const st = moduleStatuses(C.modules, {}, {});
  assert.equal(phaseExamAvailable(1, C.modules, st), false);
  assert.equal(coolOffRemaining(undefined, 5), 0);
  assert.equal(coolOffRemaining(1000, 1000 + COOL_OFF_MS - 1), 1);
  assert.equal(coolOffRemaining(1000, 1000 + COOL_OFF_MS), 0);
});

// ---------- exam ----------
test("exam: 25 auto-markable questions, every objective covered, reproducible", () => {
  const a = buildExam(m11.questions, 25, 42), b = buildExam(m11.questions, 25, 42);
  assert.equal(a.length, 25);
  assert.deepEqual(a.map((q) => q.id), b.map((q) => q.id));
  assert.ok(a.every(autoMarkable));
  assert.equal(new Set(a.map((q) => q.objective)).size, new Set(m11.questions.map((q) => q.objective)).size);
  assert.equal(new Set(a.map((q) => q.id)).size, 25, "no duplicates");
});
test("marking: MCQ, numeric with tolerance and KES formatting", () => {
  const num = m11.questions.find((q) => q.id === "1.1-q-09")!;
  assert.ok(mark(num, "67,850"));
  assert.ok(mark(num, "KES 67850"));
  assert.ok(!mark(num, "67851"));
  const pct = m11.questions.find((q) => q.id === "1.1-q-18")!;
  assert.ok(mark(pct, "81.3%"));
  const mcq = m11.questions.find((q) => q.id === "1.1-q-01")!;
  assert.ok(mark(mcq, "a"));
  assert.ok(!mark(mcq, "b"));
  assert.equal(parseNumber("abc"), null);
  assert.equal(score([true, true, false, true]), 0.75);
});
test("weak spots rank the most-missed first; breakdown sorts weakest first", () => {
  const qs = m11.questions.slice(0, 3);
  const ws = weakSpots(qs, {
    [qs[0].id]: { id: qs[0].id, right: 3, wrong: 1, updatedAt: 0 },
    [qs[1].id]: { id: qs[1].id, right: 0, wrong: 2, updatedAt: 0 },
  }, 5);
  assert.deepEqual(ws.map((q) => q.id), [qs[1].id, qs[0].id]);
  const bd = breakdown(m11.questions.slice(0, 10), { [m11.questions[0].id]: true });
  assert.ok(bd[0].pct <= bd[bd.length - 1].pct);
});

// ---------- store and sync ----------
test("merge: newest record wins, tombstones respected", () => {
  const merged = mergeRecords(
    [{ id: "a", updatedAt: 1, v: 1 }, { id: "b", updatedAt: 5, v: 1 }],
    [{ id: "a", updatedAt: 2, v: 2 }, { id: "b", updatedAt: 6, deleted: true }],
  );
  assert.equal(merged.find((r) => r.id === "a")!.v, 2);
  assert.equal(merged.find((r) => r.id === "b")!.deleted, true);
});
test("backup round-trip", async () => {
  const ad = new MemoryAdapter();
  await ad.put("journal", { id: "2027-01-04", updatedAt: 1, what: "x" });
  const json = toBackupJSON(await exportSnapshot(ad), 0);
  const ad2 = new MemoryAdapter();
  await importSnapshot(ad2, fromBackupJSON(json));
  assert.equal((await ad2.all("journal"))[0].what, "x");
  assert.throws(() => fromBackupJSON('{"hello":1}'));
});
function mockGoogle(email: string) {
  const calls: string[] = [];
  let stored: unknown = null;
  const fetchFn = async (url: string, init: RequestInit = {}) => {
    calls.push(`${init.method ?? "GET"} ${new URL(url).pathname}`);
    const json = (o: unknown) => new Response(JSON.stringify(o), { status: 200 });
    if (url.includes("userinfo")) return json({ email });
    if (url.includes("alt=media")) return json(stored);
    if (url.includes("uploadType=multipart")) { stored = JSON.parse(String(init.body).split("\r\n\r\n")[2].split("\r\n--")[0]); return json({ id: "f1" }); }
    if (url.includes("uploadType=media")) { stored = JSON.parse(String(init.body)); return json({ id: "f1" }); }
    if (url.includes("/drive/v3/files?")) return json({ files: stored ? [{ id: "f1" }] : [] });
    if (url.endsWith("/v4/spreadsheets")) return json({ spreadsheetId: "s1" });
    return json({});
  };
  return { fetchFn, calls, get stored() { return stored; } };
}
const rows = () => ({ Focus: [], Modules: [["x"]], Exams: [], Hours: [], "Weak spots": [], Rubric: [], Journal: [] });
test("sync: creates backup + sheet first time, merges remote next time", async () => {
  const g = mockGoogle("aa.ogweno@gmail.com");
  const sync = new GoogleSync("t", g.fetchFn as typeof fetch);
  const r1 = await syncOnce({ sync, allowedEmail: "aa.ogweno@gmail.com", local: { journal: [{ id: "d1", updatedAt: 1 }] }, sheetRows: rows });
  assert.equal(r1.driveFileId, "f1");
  assert.equal(r1.sheetId, "s1");
  assert.ok(g.calls.some((c) => c.startsWith("POST /upload/drive")));
  const r2 = await syncOnce({ sync, allowedEmail: "aa.ogweno@gmail.com", local: { journal: [{ id: "d2", updatedAt: 2 }] }, driveFileId: "f1", sheetId: "s1", sheetRows: rows });
  assert.deepEqual(r2.merged.journal!.map((r) => r.id).sort(), ["d1", "d2"]);
  assert.ok(g.calls.some((c) => c.startsWith("PATCH /upload/drive")));
  assert.ok(g.calls.some((c) => c.includes(":batchUpdate")), "adds missing tabs to an older sheet");
});
test("sync refuses any other Google account", async () => {
  const g = mockGoogle("someone@gmail.com");
  await assert.rejects(
    syncOnce({ sync: new GoogleSync("t", g.fetchFn as typeof fetch), allowedEmail: "aa.ogweno@gmail.com", local: {}, sheetRows: rows }),
    SyncError,
  );
});

// ---------- xlsx ----------
test("xlsx: live formulas with modern-function prefixes", async () => {
  assert.equal(prefixFormula("XLOOKUP(A1,B:B,C:C)"), "_xlfn.XLOOKUP(A1,B:B,C:C)");
  assert.equal(prefixFormula("SORT(UNIQUE(A1:A9))"), "_xlfn._xlws.SORT(_xlfn.UNIQUE(A1:A9))");
  assert.equal(prefixFormula("SUMIFS(A:A,B:B,1)"), "SUMIFS(A:A,B:B,1)");
  assert.equal(colName(0), "A"); assert.equal(colName(26), "AA");
  const bytes = await buildXlsx(m11.exercise!.workbook);
  const zip = await JSZip.loadAsync(bytes);
  const s3 = await zip.file("xl/worksheets/sheet3.xml")!.async("string");
  assert.ok(s3.includes("<f>B2=SUM(Ledger!E2:E17)</f>"));
  assert.ok(zip.file("xl/workbook.xml"));
});

// ---------- time ----------
test("EAT dates, weeks and streaks", () => {
  assert.equal(eatDate(Date.UTC(2027, 0, 4, 22, 0)), "2027-01-05"); // 22:00 UTC = 01:00 EAT next day
  assert.equal(weekStart(Date.UTC(2027, 0, 7)), "2027-01-04");
  assert.equal(streak(new Set(["2027-01-04", "2027-01-05", "2027-01-06"]), "2027-01-07"), 3);
  assert.equal(streak(new Set(["2027-01-04"]), "2027-01-07"), 0);
  assert.equal(monthEnd("2027-01-04", 1), "2027-01-31");
  assert.equal(monthEnd("2027-01-04", 18), "2028-06-30");
  assert.equal(fmtKES(67850), "KES 67,850");
});

// ---------- expression evaluator ----------
import { evaluate, evaluateAll, npv as npvF, irr as irrF, pv as pvF, pmt as pmtF } from "../src/lib/expr.ts";
test("expressions: precedence, functions and Excel-style finance", () => {
  assert.equal(evaluate("2+3*4^2", {}), 50);
  assert.equal(evaluate("-(a-b)/2", { a: 10, b: 4 }), -3);
  assert.equal(evaluate("if(x>5, 1, 2)", { x: 6 }), 1);
  assert.ok(Math.abs(npvF(0.1, 100, 100) - 173.5537) < 1e-3);
  assert.ok(Math.abs(irrF(-1000, 300, 400, 500) - 0.0889633947) < 1e-6);
  assert.ok(Math.abs(pvF(0.1, 3, -100) - 248.6852) < 1e-3);
  assert.ok(Math.abs(pmtF(0.01, 12, 10000) - -888.4879) < 1e-3);
  const out = evaluateAll([{ id: "rev", expr: "units*price" }, { id: "gp", expr: "rev*0.3" }], { units: 10, price: 50 });
  assert.equal(out.gp, 150);
  assert.throws(() => evaluate("foo(1)", {}));
  assert.equal(evaluate("1.5e3 + 0.25", {}), 1500.25);
});

test("phase exam draws an equal share from every module in the phase", async () => {
  const { buildPhaseExam } = await import("../src/lib/exam.ts");
  const mods = (content as unknown as { modules: { phase: number; questions: unknown[] }[] }).modules.filter((m) => m.phase === 3);
  const exam = buildPhaseExam(mods.map((m) => m.questions) as Parameters<typeof buildPhaseExam>[0], 40, 7);
  assert.equal(exam.length, 40);
  const per = new Map<string, number>();
  for (const q of exam) per.set(q.moduleId, (per.get(q.moduleId) ?? 0) + 1);
  assert.equal(per.size, mods.length);
  for (const n of per.values()) assert.ok(n === 6 || n === 7, `share ${n}`);
  assert.equal(new Set(exam.map((q) => q.id)).size, 40, "no duplicates");
});
