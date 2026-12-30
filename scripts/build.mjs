/**
 * Production build with esbuild.
 *   dist/          → installable PWA (index.html, app.js, app.css, sw.js, manifest, icons) for any static host
 *   dist-single/   → one self-contained index.html (preview/artifact; no service worker)
 */
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { splitContent } from "./split-content.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist"), SINGLE = join(ROOT, "dist-single");
rmSync(DIST, { recursive: true, force: true }); rmSync(SINGLE, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true }); mkdirSync(SINGLE, { recursive: true });
const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 12);

const chunks = splitContent(ROOT, DIST);
const opts = (outdir, preview) => ({
  entryPoints: [join(ROOT, "src/main.tsx")],
  bundle: true, minify: true, sourcemap: false, format: "iife", target: ["es2022", "chrome110", "safari16"],
  jsx: "automatic", loader: { ".json": "json" }, outdir, entryNames: "app", write: true,
  define: { "process.env.NODE_ENV": '"production"', __PREVIEW__: String(preview) }, legalComments: "none",
  // The installable app loads module content on demand; the one-file preview carries everything.
  alias: { "@content": join(ROOT, preview ? "src/generated/content.json" : "src/generated/content-core.json") },
});
await build(opts(DIST, false));
const TMP = join(ROOT, ".preview-build");
await build(opts(TMP, true));
const js = readFileSync(join(TMP, "app.js"), "utf8"), css = readFileSync(join(TMP, "app.css"), "utf8");
rmSync(TMP, { recursive: true, force: true });

const html = readFileSync(join(ROOT, "public/index.html"), "utf8");
writeFileSync(join(DIST, "index.html"), html.replace("<!--STYLE-->", '<link rel="stylesheet" href="app.css" />').replace("<!--SCRIPT-->", '<script src="app.js" defer></script>'));
writeFileSync(join(DIST, "sw.js"), readFileSync(join(ROOT, "public/sw.js"), "utf8").replace("__BUILD__", stamp).replace("/*__CHUNKS__*/", chunks.map((c) => `"./${c}"`).join(", ")));
copyFileSync(join(ROOT, "public/manifest.webmanifest"), join(DIST, "manifest.webmanifest"));

// Icons: ledger-ink tile with a double underline (the "balances" mark)
const icon = (pad) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${pad ? 0 : 112}" fill="#2f45c4"/><text x="256" y="${pad ? 286 : 290}" font-family="Helvetica, Arial, sans-serif" font-size="${pad ? 150 : 190}" font-weight="700" fill="#fff" text-anchor="middle">F&amp;A</text><rect x="${pad ? 150 : 120}" y="${pad ? 318 : 330}" width="${pad ? 212 : 272}" height="14" rx="7" fill="#5fd39a"/><rect x="${pad ? 150 : 120}" y="${pad ? 344 : 358}" width="${pad ? 212 : 272}" height="14" rx="7" fill="#5fd39a"/></svg>`);
await sharp(icon(false)).resize(192, 192).png().toFile(join(DIST, "icon-192.png"));
await sharp(icon(false)).resize(512, 512).png().toFile(join(DIST, "icon-512.png"));
await sharp(icon(true)).resize(512, 512).png().toFile(join(DIST, "icon-512-maskable.png"));
const icon192 = readFileSync(join(DIST, "icon-192.png")).toString("base64");

// Single-file version
const single = html
  .replace("<title>FP&amp;A Academy</title>", '<title>FP&amp;A Academy</title>\n  <meta name="claude:search" content="An installable study app for financial planning and analysis (FP&amp;A): 22 modules in 4 phases, each unlocked by passing four mastery checks (Learn, Practise, Do it, Exam). Lessons with interactive Excel illustrations, an animated explainer, practice questions, timed exams, spaced-repetition flashcards, projects and progress charts. A calm, Apple-style learning app like a personal finance academy or course tracker." />')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1" />')
  .replace('<link rel="manifest" href="manifest.webmanifest" />', "")
  .replace(/<link rel="(icon|apple-touch-icon)" href="icon-192.png" \/>/g, `<link rel="$1" href="data:image/png;base64,${icon192}" />`)
  .replace("<!--STYLE-->", () => `<style>${css}</style>`)
  .replace("<!--SCRIPT-->", () => `<script>${js.replace(/<\/script/gi, "<\\/script")}</script>`);
writeFileSync(join(SINGLE, "index.html"), single);

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(`build ${stamp}: app.js ${kb(js.length)}, app.css ${kb(css.length)}, single-file ${kb(single.length)}`);
