/**
 * In-use speed: time to open common screens on a throttled mid-range phone (4x CPU, slow 4G),
 * after the first screen has been up for N ms (default 8000). Usage: node scripts/inuse.mjs [ms]
 */
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";
const DIST = "/home/claude/fpa-academy/dist";
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png" };
const s = createServer((q, r) => { let p = new URL(q.url, "http://x").pathname; if (p.endsWith("/")) p += "index.html"; const f = join(DIST, p); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": T[extname(f)] ?? "x", "Content-Encoding": "gzip" }); r.end(gzipSync(readFileSync(f))); });
await new Promise((r) => s.listen(0, r)); const url = `http://localhost:${s.address().port}/`;
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, serviceWorkers: "block" });
const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 204800, uploadThroughput: 96000 });
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await page.goto(url); await page.getByRole("button", { name: "Get Started" }).click(); await page.waitForTimeout(Number(process.argv[2] ?? 8000));
const time = async (label, fn, sel) => { const t = Date.now(); await fn(); await page.locator(sel).first().waitFor(); console.log(label.padEnd(34), Date.now() - t, "ms"); };
await time("Today → Path", () => page.goto(url + "#/path"), "text=Capstone and readiness");
await time("Path → module 2.3 (first open)", () => page.goto(url + "#/module/2.3"), ".screen:not([aria-busy]) h1");
await time("Module → lesson 2.3-L2", () => page.goto(url + "#/lesson/2.3-L2"), ".screen:not([aria-busy]) h1");
await time("Lesson → practice quiz", () => page.goto(url + "#/quiz/learn/2.3"), "[data-qid]");
await time("Quiz → module 3.4 (first open)", () => page.goto(url + "#/module/3.4"), ".screen:not([aria-busy]) h1");
await time("→ Flashcards (all modules)", () => page.goto(url + "#/cards"), ".screen:not([aria-busy])");
await time("→ Interview bank", () => page.goto(url + "#/interview"), ".card .t-headline");
await b.close(); s.close();
