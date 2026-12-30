/**
 * Compiles the curriculum:
 *   docs/fpa-plan.md            → phases, modules, projects, checkpoints, rubric, interview bank, timetable
 *   content/modules/(id)-(slug) → lessons, questions, flashcards, explainer, exercise, videos
 * Numbers in lessons come from calcs.ts via {{kes:name}} / {{num:name}} / {{pct:name}} / {{int:name}} placeholders.
 * Output: src/generated/content.json
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";
import type { Content, Module, Lesson, Phase, Video } from "../src/lib/types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const plan = readFileSync(join(ROOT, "docs/fpa-plan.md"), "utf8");

// ---------- markdown helpers ----------
function section(md: string, heading: string, level = 2): string {
  const hashes = "#".repeat(level);
  const lines = md.split("\n");
  const start = lines.findIndex((l) => l.startsWith(`${hashes} `) && l.slice(level + 1).startsWith(heading));
  if (start < 0) throw new Error(`Plan section not found: ${heading}`);
  const end = lines.findIndex((l, i) => i > start && new RegExp(`^#{1,${level}} `).test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}
function tables(md: string): string[][][] {
  const out: string[][][] = [];
  let cur: string[][] | null = null;
  for (const line of md.split("\n")) {
    if (line.trim().startsWith("|")) {
      const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-{3,}:?$/.test(c))) continue;
      (cur ??= []).push(cells);
    } else if (cur) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  return out;
}
const strip = (s: string) => s.replace(/\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\\/g, "").trim();
const inline = (s: string) => (marked.parseInline(s.replace(/\\/g, "")) as string);
const listItems = (md: string, after: string) => {
  const i = md.indexOf(after);
  const lines = md.slice(i).split("\n").slice(1);
  const items: string[] = [];
  for (const l of lines) {
    if (/^(\d+\.|-)\s/.test(l.trim())) items.push(l.trim().replace(/^(\d+\.|-)\s+/, ""));
    else if (items.length && l.trim() === "") { if (items.length) { /* allow blank between */ } }
    else if (items.length && l.trim()) break;
  }
  return items;
};

// ---------- plan ----------
const exec = section(plan, "Executive summary");
const phaseRows = tables(exec)[0].slice(1);
const phases: Phase[] = phaseRows.map((r, i) => ({
  n: i + 1, title: strip(r[0]).replace(/^\d+\.\s*/, ""), months: r[1], dates: r[2].replace("\u2013", "–"),
  focus: strip(r[3]), hours: Number(r[4]), passMark: 0.85,
}));

const syllabus = section(plan, "Syllabus");
const modules: Module[] = [];
let order = 0;
phases.forEach((ph) => {
  const sub = syllabus.split(/^### /m).find((s) => s.startsWith(`Phase ${ph.n}.`))!;
  for (const r of tables(sub)[0].slice(1)) {
    const name = strip(r[0]);
    const m = name.match(/^(\d+\.\d+)\s+([^:]+)(?::\s*(.*))?$/);
    if (!m) throw new Error(`Can't read module name: ${name}`);
    modules.push({
      id: m[1], phase: ph.n, order: order++, title: m[2].trim(), objective: (m[3] ?? m[2]).trim(),
      hours: Number(r[2]), resource: inline(r[1]), exerciseSummary: strip(r[3]), proof: strip(r[4]), cpaLink: strip(r[5]),
      status: "outline", lessons: [], questions: [], flashcards: [], outline: [], examSize: 25, passMark: 0.8, illustrations: {},
    });
  }
});

const projSec = section(plan, "Portfolio projects");
const projects = tables(projSec)[0].slice(1).map((r) => {
  const bold = r[1].match(/\*\*(.+?)\*\*/)?.[1] ?? strip(r[1]);
  return {
    n: Number(r[0]), title: bold.replace(/\.$/, ""), brief: strip(r[1].replace(/\*\*.+?\*\*/, "")),
    data: inline(r[2]), deliverables: strip(r[3]), excellent: strip(r[4]), when: r[5],
  };
});

const weekly = section(plan, "Weekly operating system");
const timetable = tables(weekly)[0].slice(1).filter((r) => !r[0].includes("Total")).map((r) => ({
  day: strip(r[0]), fpa: Number(r[2]) || 0, cpa: Number(r[3]) || 0, what: strip(r[4]),
}));
const habits = listItems(weekly, "**Daily habits").map(strip);

const ms = section(plan, "Milestones and self-assessment");
const msTables = tables(ms);
const checkpoints = msTables[0].slice(1).map((r) => ({ month: Number(r[0]), by: r[1], text: strip(r[2]) }));
const rubricHeader = msTables[1][0];
const rubric = msTables[1].slice(1).map((r) => ({ name: r[0], five: r[1], targets: r.slice(2).map(Number) }));
const interview = listItems(ms, "**Interview questions").map(strip);
const cases = listItems(ms, "**Case studies").map(strip);
const readiness = listItems(ms, "**Signs you").map(strip);

// ---------- module content ----------
type Calcs = Record<string, () => number>;
const fmt = (kind: string, v: number): string => {
  // Negative numbers use a true minus sign and put it before "KES".
  if (v < 0) return "−" + fmt(kind, -v);
  if (kind === "kes") return `KES ${v.toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;
  if (kind === "kes2") return `KES ${v.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (kind === "pct") return `${(v * 100).toFixed(1)}%`;
  if (kind === "pct2") return `${(v * 100).toFixed(2)}%`;
  if (kind === "dec") return v.toLocaleString("en-KE", { maximumFractionDigits: 4 });
  if (kind === "dec1") return v.toLocaleString("en-KE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  if (kind === "int") return v.toLocaleString("en-KE", { maximumFractionDigits: 0 });
  return v.toLocaleString("en-KE", { maximumFractionDigits: 2 });
};
function fill(text: string, calcs: Calcs, where: string): string {
  return text.replace(/\{\{(kes2|kes|pct2|pct|int|num|dec1|dec):([a-zA-Z0-9_]+)\}\}/g, (_, kind, name) => {
    if (!calcs[name]) throw new Error(`${where}: unknown calc "${name}"`);
    return fmt(kind, calcs[name]());
  });
}
const LAYERS: [keyof Lesson, string][] = [
  ["oneSentence", "One sentence"], ["simply", "Explain it simply"], ["deepDive", "Deep dive"],
  ["worked", "Worked example"], ["mistakes", "Common mistakes"], ["interviews", "In interviews"], ["doIt", "Do it"],
];

async function loadModule(mod: Module, dir: string) {
  const calcsPath = join(dir, "calcs.ts");
  const calcsMod = existsSync(calcsPath) ? await import(pathToFileURL(calcsPath).href) : {};
  const calcs: Calcs = calcsMod.calcs ?? {};
  const meta = JSON.parse(readFileSync(join(dir, "module.json"), "utf8"));
  const videos: Record<string, Video[]> = JSON.parse(readFileSync(join(dir, "videos.json"), "utf8"));
  mod.outline = meta.outline; mod.examSize = meta.examSize ?? 25; mod.passMark = meta.passMark ?? 0.8;
  const illPath = join(dir, "illustrations.json");
  mod.illustrations = existsSync(illPath) ? JSON.parse(readFileSync(illPath, "utf8")) : {};
  const lessonFiles = readdirSync(join(dir, "lessons")).filter((f) => f.endsWith(".md")).sort();
  mod.lessons = lessonFiles.map((f, i) => {
    const where = `${mod.id}/${f}`;
    // Quote unquoted front-matter values that contain ": " (YAML would otherwise fail silently).
    const raw = fill(readFileSync(join(dir, "lessons", f), "utf8"), calcs, where)
      .replace(/^(title|caption): (?!["'])(.*: .*)$/gm, (_m, k: string, v: string) => `${k}: ${JSON.stringify(v)}`);
    const { data, content } = matter(raw);
    const parts: Record<string, string> = {};
    for (const chunk of content.split(/^## /m).slice(1)) {
      const nl = chunk.indexOf("\n");
      parts[chunk.slice(0, nl).trim()] = chunk.slice(nl + 1).trim();
    }
    const lesson: Lesson = {
      id: `${mod.id}-L${i + 1}`, moduleId: mod.id, n: i + 1, title: data.title, minutes: data.minutes,
      illustration: { id: data.illustration, caption: data.caption },
      videos: videos[String(i + 1)] ?? [],
      keyTerms: (parts["Key terms"] ?? "").split("\n").filter((l) => l.startsWith("- ")).map((l) => {
        const m = l.match(/^- \*\*(.+?)\*\*:?\s*(.*)$/);
        if (!m) throw new Error(`${where}: bad key term line: ${l}`);
        return { term: m[1].replace(/:$/, ""), def: m[2] };
      }),
    } as Lesson;
    for (const [key, head] of LAYERS) {
      if (!parts[head]) throw new Error(`${where}: missing layer "## ${head}"`);
      (lesson as Record<string, unknown>)[key] = marked.parse(parts[head]) as string;
    }
    return lesson;
  });
  mod.questions = JSON.parse(fill(readFileSync(join(dir, "questions.json"), "utf8"), calcs, `${mod.id}/questions`))
    .map((q: Record<string, unknown>) => ({ ...q, moduleId: mod.id }));
  mod.flashcards = JSON.parse(readFileSync(join(dir, "flashcards.json"), "utf8")).map((c: Record<string, unknown>) => ({ ...c, moduleId: mod.id }));
  mod.explainer = JSON.parse(readFileSync(join(dir, "explainer.json"), "utf8"));
  mod.exercise = JSON.parse(fill(readFileSync(join(dir, "exercise.json"), "utf8"), calcs, `${mod.id}/exercise`));
  if (mod.exercise) {
    mod.exercise.brief = marked.parse(mod.exercise.brief) as string;
    if (calcsMod.exerciseWorkbook) mod.exercise.workbook = calcsMod.exerciseWorkbook;
    if (!mod.exercise.workbook) throw new Error(`${mod.id}: exercise has no workbook`);
  }
  mod.status = "ready";
  return calcs;
}

// ---------- interview bank and case studies (content/practice) ----------
async function loadPractice() {
  const dir = join(ROOT, "content/practice");
  if (!existsSync(dir) || process.argv.includes("--plan-only")) return { interviewBank: [], caseStudies: [], calcs: {} as Calcs };
  const calcsMod = await import(pathToFileURL(join(dir, "calcs.ts")).href);
  const calcs: Calcs = calcsMod.calcs;
  const interviewBank = readFileSync(join(dir, "interview.txt"), "utf8").split(/^## /m).filter((b) => b.trim()).map((b, k) => {
    const lines = b.trim().split("\n");
    const [category, moduleId, origin] = lines[0].split("|").map((x) => x.trim());
    const prompt = lines.filter((l) => l.startsWith("? ")).map((l) => l.slice(2)).join(" ");
    const answer = lines.filter((l) => l.startsWith("> ")).map((l) => l.slice(2)).join("\n\n");
    const rubric = lines.filter((l) => l.startsWith("* ")).map((l) => l.slice(2));
    const where = `interview #${k + 1}`;
    return { id: `iv-${k + 1}`, n: k + 1, category, moduleId, fromPlan: origin === "plan", prompt: fill(prompt, calcs, where), answer: marked.parse(fill(answer, calcs, where)) as string, rubric: rubric.map((r) => fill(r, calcs, where)) };
  });
  const wbs: Record<string, unknown> = {
    case1: (await import(pathToFileURL(join(dir, "case1.ts")).href)).workbook,
    case2: (await import(pathToFileURL(join(dir, "case2.ts")).href)).workbook,
    case4: (await import(pathToFileURL(join(dir, "case4.ts")).href)).workbook,
    m43: (await import(pathToFileURL(join(ROOT, "content/modules/4.3-capstone-board-memo/calcs.ts")).href)).exerciseWorkbook,
  };
  const caseStudies = readFileSync(join(dir, "cases.md"), "utf8").split(/^<!-- case \d+ -->$/m).filter((b) => b.trim()).map((b, k) => {
    const where = `case ${k + 1}`;
    const title = b.match(/^# (.+)$/m)![1].trim();
    const wb = b.match(/^workbook: (\S+)$/m)![1];
    const minutes = Number(b.match(/^minutes: (\d+)$/m)![1]);
    const sec = (name: string) => (b.split(`## ${name}`)[1] ?? "").split(/^## /m)[0].trim();
    if (!wbs[wb]) throw new Error(`${where}: unknown workbook ${wb}`);
    return {
      id: `case-${k + 1}`, n: k + 1, title, minutes, workbook: wbs[wb],
      brief: marked.parse(fill(sec("Brief"), calcs, where)) as string,
      answer: marked.parse(fill(sec("Model answer"), calcs, where)) as string,
      rubric: sec("Rubric").split("\n").filter((l) => l.startsWith("* ")).map((l) => fill(l.slice(2), calcs, where)),
    };
  });
  return { interviewBank, caseStudies, calcs };
}

export async function buildContent(): Promise<{ content: Content; calcsByModule: Record<string, Calcs> }> {
  const calcsByModule: Record<string, Calcs> = {};
  const modRoot = join(ROOT, "content/modules");
  if (!process.argv.includes("--plan-only") && existsSync(modRoot)) {
    for (const d of readdirSync(modRoot)) {
      const id = d.split("-")[0];
      const mod = modules.find((m) => m.id === id);
      if (!mod) throw new Error(`content/modules/${d}: no module ${id} in the plan`);
      calcsByModule[id] = await loadModule(mod, join(modRoot, d));
    }
  }
  const practice = await loadPractice();
  calcsByModule["practice"] = practice.calcs;
  const content: Content = {
    generatedAt: new Date().toISOString(), interviewBank: practice.interviewBank as Content["interviewBank"], caseStudies: practice.caseStudies as Content["caseStudies"], phases, modules, projects, checkpoints, rubric,
    rubricQuarters: rubricHeader.slice(2), interview, cases, readiness, timetable, habits,
  };
  return { content, calcsByModule };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { content } = await buildContent();
  mkdirSync(join(ROOT, "src/generated"), { recursive: true });
  writeFileSync(join(ROOT, "src/generated/content.json"), JSON.stringify(content));
  const ready = content.modules.filter((m) => m.status === "ready");
  console.log(`content: ${content.phases.length} phases, ${content.modules.length} modules (${ready.length} ready), ${content.projects.length} projects, ${content.checkpoints.length} checkpoints, ${content.rubric.length} rubric dims, ${content.interview.length} interview Qs, ${content.cases.length} cases, ${content.timetable.length} timetable days`);
}
