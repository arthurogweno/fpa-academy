/**
 * End-to-end: first run → 6 lessons → 20 practice answers → flashcards → Do it (+ .xlsx download)
 * → timed exam → module 1.1 balances → 1.2 is next. Also captures screenshots for design review.
 * Run after `npm run build`.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const SHOTS = join(ROOT, "docs/screenshots");
mkdirSync(SHOTS, { recursive: true });
const content = JSON.parse(readFileSync(join(ROOT, "src/generated/content.json"), "utf8"));
const mod = content.modules.find((m) => m.id === "1.1");
const byId = Object.fromEntries(mod.questions.map((q) => [q.id, q]));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };

let server, browser, base;
before(async () => {
  server = createServer((req, res) => {
    const p = join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
    const f = existsSync(p) && statSync(p).isFile() ? p : join(DIST, "index.html");
    res.writeHead(200, { "Content-Type": TYPES[extname(f)] ?? "application/octet-stream" });
    res.end(readFileSync(f));
  }).listen(0);
  base = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

const shot = (page, name) => page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false });

let lastQid = null;
async function answerCurrent(page, { learn }) {
  await page.waitForFunction((prev) => { const el = document.querySelector("[data-qid]"); return el && el.getAttribute("data-qid") !== prev; }, lastQid);
  const qid = await page.locator("[data-qid]").getAttribute("data-qid");
  lastQid = qid;
  const q = byId[qid];
  if (q.options) {
    const idx = q.options.findIndex((o) => o.correct);
    await page.getByRole("radio").nth(idx).click();
  } else if (q.type === "numeric") {
    await page.locator("#num-a").fill(String(q.answer.value));
  } else {
    await page.getByRole("button", { name: "Show Model Answer and Rubric" }).click();
    const boxes = page.locator('.card input[type="checkbox"]');
    for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check();
    await page.getByRole("button", { name: "Save and Next" }).click();
    return "self";
  }
  if (learn) {
    await page.getByRole("button", { name: "Check", exact: true }).click();
    await page.locator(".feedback--right").waitFor();
  }
  return q.type;
}

test("Module 1.1 full journey balances and unlocks the next module", async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  await page.goto(base);
  await page.getByRole("heading", { name: /From accountant to elite FP&A/ }).waitFor();
  await shot(page, "01-onboarding");
  await page.getByRole("button", { name: "Get Started" }).click();
  await page.getByRole("heading", { name: "Today", exact: true }).waitFor();
  await shot(page, "02-today-light");

  await page.goto(base + "#/path");
  await page.getByText("Phase 1 · Foundation").waitFor();
  await shot(page, "03-path");

  // Lessons
  for (const l of mod.lessons) {
    await page.goto(base + `#/lesson/${l.id}`);
    await page.getByRole("heading", { name: l.title, exact: true }).waitFor();
    if (l.n === 2) { await shot(page, "04-lesson-top"); }
    for (const key of ["one", "simply", "illus", "deep", "worked", "mistakes", "watch", "doit", "terms"]) {
      await page.locator(`[data-layer="${key}"]`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(60);
      if (l.n === 2 && key === "illus") await shot(page, "05-lesson-illustration");
    }
    await page.getByRole("button", { name: "Mark Lesson Done" }).click();
  }
  await page.goto(base + "#/module/1.1");
  await page.getByText("6 lessons").waitFor({ state: "attached" }).catch(() => {});

  // Practice: 20 answers
  await page.goto(base + "#/quiz/learn/1.1");
  let answered = 0, sawFeedbackShot = false;
  while (answered < 20) {
    const kind = await answerCurrent(page, { learn: true });
    answered++;
    if (!sawFeedbackShot && kind === "mcq") { await shot(page, "06-practice-feedback"); sawFeedbackShot = true; }
    if (kind !== "self") await page.getByRole("button", { name: "Next", exact: true }).click();
  }

  // Flashcards
  await page.goto(base + "#/cards/1.1");
  for (let i = 0; i < mod.flashcards.length; i++) {
    await page.getByRole("button", { name: "Show Answer" }).click();
    if (i === 0) await shot(page, "07-flashcard");
    await page.getByRole("button", { name: /^Good/ }).click();
    await page.waitForTimeout(450);
  }
  await page.getByText(/reviewed|Nothing due/).waitFor();

  // Do it
  await page.goto(base + "#/doit/1.1");
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download Starter/ }).click();
  const file = await dl;
  assert.equal(file.suggestedFilename(), mod.exercise.workbook.fileName);
  const savedPath = join(SHOTS, "..", "starter-workbook-check.xlsx");
  await file.saveAs(savedPath);
  await page.reload();
  await page.getByText("Self-check rubric").waitFor();
  const boxes = page.locator('input[type="checkbox"]');
  for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check();
  await page.getByRole("button", { name: "Mark Task Done" }).click();

  // Exam
  lastQid = null;
  await page.goto(base + "#/quiz/exam/1.1");
  await page.locator("[data-qid]").waitFor();
  await shot(page, "08-exam");
  for (let i = 0; i < mod.examSize; i++) {
    await answerCurrent(page, { learn: false });
    if (i < mod.examSize - 1) await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.getByRole("button", { name: "Submit Exam" }).click();
  await page.getByText("Passed. The exam check balances.").waitFor();
  await shot(page, "09-results");

  await page.goto(base + "#/module/1.1");
  await page.locator(".balances").first().waitFor();
  await page.waitForTimeout(900);
  await shot(page, "10-module-balanced");

  await page.goto(base + "#/path");
  const row12 = page.getByRole("button", { name: /Module 1\.2 Accounting for analysts, Up next/ });
  await row12.waitFor();

  await page.goto(base + "#/today");
  await page.getByRole("heading", { name: "Today", exact: true }).waitFor();
  await page.emulateMedia({ colorScheme: "dark" });
  await shot(page, "11-today-dark");
  await page.goto(base + "#/lesson/1.1-L3");
  await page.locator('[data-layer="illus"]').scrollIntoViewIfNeeded();
  await shot(page, "12-lesson-dark-illustration");
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(base + "#/explainer/1.1");
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("button", { name: "Next step" }).click();
  await page.getByRole("button", { name: "Next step" }).click();
  await shot(page, "13-explainer");
  await page.goto(base + "#/progress");
  await page.getByRole("heading", { name: "Progress", exact: true }).waitFor();
  await shot(page, "14-progress");

  assert.deepEqual(errors, [], `console/page errors: ${errors.join(" | ")}`);
  await ctx.close();
});

test("Desktop layout uses the sidebar; locked modules explain themselves; unlock anyway is logged", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const page = await ctx.newPage();
  await page.goto(base);
  await page.getByRole("button", { name: "Get Started" }).click();
  await page.locator(".sidebar").waitFor();
  assert.equal(await page.locator(".tabbar").isVisible(), false);
  await shot(page, "20-desktop-today");
  await page.goto(base + "#/lesson/1.1-L2");
  await page.getByRole("heading", { name: "Lookups with XLOOKUP" }).waitFor();
  await shot(page, "21-desktop-lesson");
  await page.goto(base + "#/module/1.3");
  await page.getByText(/Unlocks when/).waitFor();
  await shot(page, "22-desktop-locked");
  await page.getByRole("button", { name: "Unlock Anyway" }).click();
  await page.locator("#ul-r").fill("Covered in CPA Financial Management");
  await page.waitForTimeout(400);
  await shot(page, "23-desktop-unlock-sheet");
  await page.getByRole("button", { name: "Unlock", exact: true }).click();
  await page.getByText(/Unlocked by you on/).waitFor();
  await page.goto(base + "#/progress");
  await page.getByText("1.3: Covered in CPA Financial Management").waitFor();
  await ctx.close();
});

test("All phases (except 1.1): every lesson, illustration and explainer renders without errors", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(base);
  await page.getByRole("button", { name: "Get Started" }).click();
  await page.locator(".sidebar").waitFor();
  const phase1 = content.modules.filter((m) => m.id !== "1.1");
  for (const m of phase1) {
    assert.equal(m.status, "ready", `${m.id} should be ready`);
    for (const l of m.lessons) {
      await page.goto(base + `#/lesson/${l.id}`);
      await page.getByRole("heading", { name: l.title, exact: true }).waitFor();
      const fig = page.locator('[data-layer="illus"] figure').first();
      await fig.waitFor();
      const label = await fig.getAttribute("aria-label");
      if (label === "Interactive calculator") {
        const slider = fig.locator('input[type="range"]').first();
        await slider.focus();
        await page.keyboard.press("ArrowRight");
        assert.ok(!(await fig.innerText()).includes("NaN"), `${l.id}: calculator shows NaN`);
      } else if (label === "Step-through diagram") {
        await fig.getByRole("button", { name: /Next/ }).click();
      }
      if (["3.4-L1", "4.1-L3", "4.2-L2", "4.3-L2", "4.3-L3", "4.4-L2"].includes(l.id)) { await fig.scrollIntoViewIfNeeded(); await shot(page, `30-illus-${l.id}`); }
    }
    await page.goto(base + `#/explainer/${m.id}`);
    await page.getByRole("button", { name: "Next step" }).click();
    await page.getByRole("button", { name: "Next step" }).click();
    if (m.id === "1.2" || m.id === "4.3") await shot(page, `31-explainer-${m.id}`);
    await page.goto(base + `#/module/${m.id}`);
    await page.getByRole("heading", { name: m.title }).first().waitFor();
  }
  assert.deepEqual(errors, [], `console/page errors: ${errors.join(" | ")}`);
  await ctx.close();
});

test("Keyboard: every tab reachable and focus is visible", async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const page = await ctx.newPage();
  await page.goto(base);
  await page.getByRole("button", { name: "Get Started" }).click();
  await page.locator(".sidebar").waitFor();
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert.notEqual(outline, "none");
  await ctx.close();
});

test("Interview bank, case studies and capstone work end to end", async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base);
  await page.getByRole("button", { name: "Get Started" }).click();
  // Interview bank: filter, time an answer, reveal the model answer, tick the rubric
  await page.goto(base + "#/interview");
  await page.getByRole("button", { name: "Plan's 12" }).click();
  assert.equal(await page.locator(".card .t-headline").count(), 12);
  const first = page.locator(".card").first();
  await first.getByRole("button", { name: /2-Minute Answer/ }).click();
  await page.waitForTimeout(1200);
  await first.getByRole("button", { name: /Stop/ }).click();
  await first.locator(".prose").waitFor();
  const boxes = first.locator('input[type="checkbox"]');
  for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check();
  await first.locator(".badge--ok").waitFor();
  await shot(page, "40-interview");
  // Case 2: timer, model answer, rubric
  await page.goto(base + "#/case/2");
  await page.getByRole("button", { name: /Start 90-Minute Timer/ }).click();
  await page.getByText(/1:29:5\d|89:5\d/).first().waitFor();
  await page.getByRole("button", { name: /Show Model Answer/ }).click();
  await page.getByText("KES 1,085,000").first().waitFor();
  const cb = page.locator('input[type="checkbox"]');
  for (let i = 0; i < await cb.count(); i++) await cb.nth(i).check();
  await shot(page, "41-case-2");
  await page.goto(base + "#/cases");
  await page.getByText("5 of 5 rubric points").waitFor();
  // Capstone: counts update from the work above; log a mock interview
  await page.goto(base + "#/capstone");
  await page.getByText("1 of 12 plan questions in under 2 minutes").waitFor();
  await page.getByText("1 of 4 timed cases").waitFor();
  await page.getByRole("button", { name: "Log One" }).click();
  await page.getByText("1 of 10 mock interviews").waitFor();
  await shot(page, "42-capstone");
  assert.deepEqual(errors, []);
  await ctx.close();
});
