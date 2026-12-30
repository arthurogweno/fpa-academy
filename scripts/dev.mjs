/** Dev server: esbuild watch + serve with live reload on http://localhost:5173 */
import { context } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { splitContent } from "./split-content.mjs";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, ".dev"); mkdirSync(OUT, { recursive: true });
splitContent(ROOT, OUT);
writeFileSync(join(OUT, "index.html"), readFileSync(join(ROOT, "public/index.html"), "utf8")
  .replace("<!--STYLE-->", '<link rel="stylesheet" href="app.css" />')
  .replace("<!--SCRIPT-->", '<script src="app.js"></script><script>new EventSource("/esbuild").addEventListener("change", () => location.reload())</script>'));
const ctx = await context({
  entryPoints: [join(ROOT, "src/main.tsx")], bundle: true, outdir: OUT, entryNames: "app", jsx: "automatic",
  loader: { ".json": "json" }, sourcemap: true, define: { "process.env.NODE_ENV": '"development"', __PREVIEW__: "false" },
  alias: { "@content": join(ROOT, "src/generated/content-core.json") },
});
await ctx.watch();
const { port } = await ctx.serve({ servedir: OUT, port: 5173 });
console.log(`FP&A Academy dev server: http://localhost:${port}`);
