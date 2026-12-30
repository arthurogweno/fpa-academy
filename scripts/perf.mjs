/**
 * Page-load performance check, modelled on Lighthouse's mobile settings
 * (Lighthouse itself isn't installable in the build environment).
 *  - Serves dist/ with gzip, like GitHub Pages or Cloudflare Pages.
 *  - Throttles like Lighthouse's mobile preset: 150 ms RTT, 1.6 Mbps down, 750 Kbps up, 4× CPU slowdown,
 *    on a 412 × 823 phone viewport, cold cache.
 *  - Measures FCP, LCP, CLS and Total Blocking Time, then scores them with Lighthouse v10+'s
 *    log-normal curves and weights. Speed Index needs video frames, so LCP stands in for it (conservative).
 * Usage: node scripts/perf.mjs [runs=3]. Fails if the median score is below 90.
 */
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const f = join(DIST, p);
  if (!existsSync(f)) { res.writeHead(404); res.end(); return; }
  const body = readFileSync(f), type = TYPES[extname(f)] ?? "application/octet-stream";
  const gz = /text|json|javascript|manifest/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  res.writeHead(200, { "Content-Type": type, ...(gz ? { "Content-Encoding": "gzip" } : {}) });
  res.end(gz ? gzipSync(body, { level: 9 }) : body);
});
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}/`;

// Lighthouse v10+ mobile scoring: [p10, median], weight
const CURVES = { fcp: [1800, 3000, 0.10], si: [3387, 5800, 0.10], lcp: [2500, 4000, 0.25], tbt: [200, 600, 0.30], cls: [0.1, 0.25, 0.25] };
const erf = (x) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
const logNormal = ([p10, median], v) => { if (v <= 0) return 1; const z = (Math.log(v / median) * 0.9061938024368232) / -Math.log(p10 / median); return Math.max(0, Math.min(1, (1 - erf(z)) / 2)); };

async function run(browser) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    window.__perf = { lcp: 0, cls: 0, long: [] };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.long.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true });
  });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(5000); // let the app settle (Lighthouse waits for network and CPU quiet)
  const m = await page.evaluate(() => {
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0;
    const tbt = window.__perf.long.filter(([s]) => s >= fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
    const bytes = performance.getEntriesByType("resource").reduce((a, r) => a + (r.transferSize || 0), 0) + (performance.getEntriesByType("navigation")[0]?.transferSize ?? 0);
    return { fcp, lcp: window.__perf.lcp || fcp, cls: window.__perf.cls, tbt, kb: Math.round(bytes / 1024) };
  });
  await ctx.close();
  m.si = Math.max(m.fcp, m.lcp);
  m.score = Math.round(100 * Object.entries(CURVES).reduce((a, [k, [p10, med, w]]) => a + w * logNormal([p10, med], m[k]), 0));
  return m;
}

/** Basic accessibility audit (a subset of what Lighthouse checks): names for controls, labels for inputs, alt text, lang, headings. */
async function a11y(browser) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 823 } });
  const page = await ctx.newPage();
  await page.goto(url);
  // Finish onboarding so the main screens render
  const start = page.getByRole("button", { name: /get started|start|continue/i }).first();
  if (await start.count()) { await start.click().catch(() => {}); }
  const problems = [];
  for (const route of ["today", "path", "practise", "interview", "cases", "case/2", "projects", "progress", "capstone", "module/2.3", "lesson/2.3-L2"]) {
    await page.goto(url + "#/" + route); await page.waitForTimeout(600);
    const found = await page.evaluate(() => {
      const out = [];
      const name = (el) => (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").trim();
      for (const el of document.querySelectorAll("button, a[href], [role=button]")) if (!name(el)) out.push(`unnamed ${el.tagName.toLowerCase()}`);
      for (const el of document.querySelectorAll("input:not([type=hidden]), select, textarea")) {
        const id = el.getAttribute("id");
        const labelled = el.getAttribute("aria-label") || el.closest("label") || (id && document.querySelector(`label[for="${id}"]`)) || el.getAttribute("aria-labelledby") || el.getAttribute("placeholder");
        if (!labelled) out.push(`unlabelled ${el.tagName.toLowerCase()}`);
      }
      for (const el of document.querySelectorAll("img")) if (!el.hasAttribute("alt")) out.push("img without alt");
      if (!document.documentElement.lang) out.push("no lang");
      if (!document.querySelector("h1, [role=heading]")) out.push("no heading");
      return out;
    });
    for (const f of found) problems.push(`${route}: ${f}`);
  }
  await ctx.close();
  return problems;
}

const runs = Number(process.argv[2] ?? 3);
const browser = await chromium.launch();
const results = [];
for (let i = 0; i < runs; i++) results.push(await run(browser));
const issues = await a11y(browser);
await browser.close(); server.close();
console.log(issues.length ? `accessibility issues (${issues.length}):\n  ${[...new Set(issues)].join("\n  ")}` : "accessibility audit: no issues found on 11 screens");
results.sort((a, b) => a.score - b.score);
const med = results[Math.floor(results.length / 2)];
for (const r of results) console.log(`score ${r.score} · FCP ${Math.round(r.fcp)} ms · LCP ${Math.round(r.lcp)} ms · TBT ${Math.round(r.tbt)} ms · CLS ${r.cls.toFixed(3)} · ${r.kb} KB transferred`);
console.log(`median performance score (estimate): ${med.score}`);
if (med.score < 90 || issues.length) process.exit(1);
