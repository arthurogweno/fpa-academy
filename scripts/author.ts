/**
 * Authoring helper: turns the plain-text question and flashcard sources in a module folder
 * into the JSON the app reads. Text is faster to write and review than JSON.
 *
 *   npx tsx scripts/author.ts content/modules/1.2-accounting-for-analysts
 *
 * questions.txt — blocks separated by a header line:
 *   ## mcq | Objective | difficulty            (also: spot-error)
 *   Prompt (may span lines)
 *   + correct option :: why it's right
 *   - wrong option :: why it's wrong
 *   = explanation
 *
 *   ## numeric | Objective | difficulty | calcName | value | tolerance | unit
 *   Prompt
 *   = explanation
 *
 *   ## case | Objective | difficulty            (also: excel)
 *   Prompt
 *   > model answer (may span lines)
 *   * rubric item
 *   = explanation
 *
 * flashcards.txt — one card per line:  front :: back
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, basename } from "node:path";

const dir = process.argv[2];
if (!dir) { console.error("usage: tsx scripts/author.ts <module dir>"); process.exit(1); }
const modId = basename(dir).split("-")[0];

type Opt = { id: string; text: string; correct: boolean; why: string };
const out: Record<string, unknown>[] = [];
const src = readFileSync(join(dir, "questions.txt"), "utf8").replace(/\r/g, "");
const blocks = src.split(/^## /m).map((b) => b.trim()).filter(Boolean);
blocks.forEach((b, i) => {
  const lines = b.split("\n");
  const head = lines.shift()!.split("|").map((s) => s.trim());
  const [type, objective, diff] = head;
  const id = `${modId}-q-${String(i + 1).padStart(2, "0")}`;
  const prompt: string[] = [], model: string[] = [], rubric: string[] = [], expl: string[] = [];
  const options: Opt[] = [];
  let mode: "prompt" | "model" | "expl" = "prompt";
  for (const raw of lines) {
    const l = raw.trimEnd();
    if (/^[+-] /.test(l)) {
      const [text, why] = l.slice(2).split(" :: ");
      if (why === undefined) throw new Error(`${id}: option without " :: why": ${l}`);
      options.push({ id: "abcdefgh"[options.length], text: text.trim(), correct: l[0] === "+", why: why.trim() });
      continue;
    }
    if (l.startsWith("> ")) { mode = "model"; model.push(l.slice(2)); continue; }
    if (l.startsWith("* ")) { rubric.push(l.slice(2).trim()); continue; }
    if (l.startsWith("= ")) { mode = "expl"; expl.push(l.slice(2)); continue; }
    (mode === "prompt" ? prompt : mode === "model" ? model : expl).push(l);
  }
  const q: Record<string, unknown> = {
    id, type, objective, difficulty: Number(diff),
    prompt: prompt.join("\n").trim(),
  };
  if (type === "mcq" || type === "spot-error") {
    // A bare "Right." on the correct option borrows the first sentence of the explanation,
    // so every correct option still says why it's right.
    const first = expl.join(" ").trim().split(/(?<=[.!?])\s/)[0] ?? "";
    for (const o of options) if (o.correct && o.why.length < 10 && first) o.why = `${o.why} ${first}`.trim();
    q.options = options;
  }
  if (type === "numeric") {
    const [, , , calc, value, tol, unit] = head;
    q.answer = { value: Number(value), tolerance: Number(tol), unit: unit || undefined, calc };
  }
  if (type === "case" || type === "excel") { q.modelAnswer = model.join("\n").trim(); q.rubric = rubric; }
  q.explanation = expl.join("\n").trim();
  if (!["mcq", "spot-error", "numeric", "case", "excel"].includes(type)) throw new Error(`${id}: unknown type ${type}`);
  out.push(q);
});
writeFileSync(join(dir, "questions.json"), JSON.stringify(out, null, 1) + "\n");

let cards = 0;
if (existsSync(join(dir, "flashcards.txt"))) {
  const fc = readFileSync(join(dir, "flashcards.txt"), "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
    .map((l, i) => {
      const [front, back] = l.split(" :: ");
      if (!back) throw new Error(`flashcard ${i + 1} has no " :: back"`);
      return { id: `${modId}-c-${String(i + 1).padStart(2, "0")}`, front: front.trim(), back: back.trim() };
    });
  writeFileSync(join(dir, "flashcards.json"), JSON.stringify(fc, null, 1) + "\n");
  cards = fc.length;
}
console.log(`${modId}: ${out.length} questions, ${cards} flashcards written`);
