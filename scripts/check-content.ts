/**
 * npm run check:content: fails (exit 1) on any content problem.
 *  - every numeric answer equals its calc (within tolerance)
 *  - ≥ 40 questions per ready module; every MCQ/spot-error option has a "why"; exactly one correct option
 *  - every lesson has all layers, key terms and an illustration; every module has CPA links
 *  - every video has an ID, a verification date and a "why"; no unresolved {{placeholders}}
 *  - exam pool large enough for the exam size; every objective has auto-markable questions
 */
import { buildContent } from "./build-content.ts";
import { autoMarkable } from "../src/lib/exam.ts";
import { evaluateAll } from "../src/lib/expr.ts";

const { content, calcsByModule } = await buildContent();
const errors: string[] = [];
const warn: string[] = [];
const err = (m: string) => errors.push(m);

const ILLUSTRATIONS = new Set(["ref-lock", "lookup-flow", "sumifs-filter", "spill-range", "eomonth-calendar", "checks-panel"]);

for (const mod of content.modules.filter((m) => m.status === "ready")) {
  const calcs = calcsByModule[mod.id] ?? {};
  const p = `Module ${mod.id}`;
  if (!mod.cpaLink) err(`${p}: no CPA link`);
  if (mod.questions.length < 40) err(`${p}: only ${mod.questions.length} questions (need 40)`);
  const ids = new Set<string>();
  for (const q of mod.questions) {
    if (ids.has(q.id)) err(`${p}: duplicate question id ${q.id}`);
    ids.add(q.id);
    if (!q.explanation) err(`${q.id}: no explanation`);
    if (q.type === "numeric") {
      if (!q.answer) { err(`${q.id}: numeric with no answer`); continue; }
      const f = calcs[q.answer.calc];
      if (!f) { err(`${q.id}: unknown calc ${q.answer.calc}`); continue; }
      const truth = f();
      if (Math.abs(truth - q.answer.value) > q.answer.tolerance + 1e-9)
        err(`${q.id}: stated answer ${q.answer.value} ≠ computed ${truth} (tolerance ${q.answer.tolerance})`);
    }
    if (q.type === "mcq" || q.type === "spot-error") {
      if (!q.options || q.options.length < 3) err(`${q.id}: needs ≥ 3 options`);
      if ((q.options ?? []).filter((o) => o.correct).length !== 1) err(`${q.id}: must have exactly one correct option`);
      for (const o of q.options ?? []) if (!o.why || o.why.length < 10) err(`${q.id}/${o.id}: option has no real "why"`);
    }
    if ((q.type === "case" || q.type === "excel") && (!q.modelAnswer || !q.rubric?.length)) err(`${q.id}: needs a model answer and rubric`);
    if (/\{\{/.test(JSON.stringify(q))) err(`${q.id}: unresolved placeholder`);
  }
  const pool = mod.questions.filter(autoMarkable);
  if (pool.length < mod.examSize) err(`${p}: exam needs ${mod.examSize} auto-markable questions, has ${pool.length}`);
  const objectives = new Set(mod.questions.map((q) => q.objective));
  for (const o of objectives) if (!pool.some((q) => q.objective === o)) err(`${p}: objective "${o}" has no auto-markable questions`);
  if (objectives.size < mod.lessons.length) warn.push(`${p}: ${objectives.size} objectives for ${mod.lessons.length} lessons`);

  for (const l of mod.lessons) {
    const lp = `${l.id} (${l.title})`;
    if (!l.title || !l.minutes) err(`${lp}: front matter missing title or minutes (quote values that contain ": ")`);
    for (const k of ["oneSentence", "simply", "deepDive", "worked", "mistakes", "interviews", "doIt"] as const)
      if (!l[k] || l[k].length < 40) err(`${lp}: layer ${k} is empty or too short`);
    if (!ILLUSTRATIONS.has(l.illustration.id) && !mod.illustrations[l.illustration.id]) err(`${lp}: unknown illustration "${l.illustration.id}"`);
    if (!l.illustration.caption) err(`${lp}: illustration has no caption`);
    if (l.keyTerms.length < 3) err(`${lp}: needs ≥ 3 key terms`);
    if (l.videos.length < 1 || l.videos.length > 3) err(`${lp}: needs 1–3 videos (has ${l.videos.length})`);
    for (const v of l.videos) {
      if (v.youtubeId ? !/^[\w-]{11}$/.test(v.youtubeId) : !/^https:\/\//.test(v.url ?? "")) err(`${lp}: video needs a YouTube id or an https url`);
      if (!v.verifiedAt || !v.why) err(`${lp}: video ${v.youtubeId} lacks verifiedAt or why`);
      if (v.end && v.end <= v.start) err(`${lp}: video ${v.youtubeId} end ≤ start`);
    }
    if (/\{\{/.test(JSON.stringify(l))) err(`${lp}: unresolved placeholder`);
  }
  for (const [id, sp] of Object.entries(mod.illustrations)) {
    if (sp.kind === "calc") {
      try {
        const out = evaluateAll(sp.formulas, Object.fromEntries(sp.inputs.map((i) => [i.id, i.value])));
        for (const o of sp.outputs) if (!Number.isFinite(out[o.id])) err(`${p}/${id}: output ${o.id} is not a finite number at default inputs`);
        for (const c of sp.chart?.items ?? []) if (!Number.isFinite(out[c.id])) err(`${p}/${id}: chart item ${c.id} not computed`);
        for (const i of sp.inputs) if (i.value < i.min || i.value > i.max) err(`${p}/${id}: input ${i.id} default outside range`);
      } catch (e) { err(`${p}/${id}: ${(e as Error).message}`); }
    } else {
      const ids = new Set(sp.nodes.map((n) => n.id));
      for (const e of sp.edges) if (!ids.has(e.from) || !ids.has(e.to)) err(`${p}/${id}: edge ${e.from}→${e.to} has an unknown node`);
      for (const st of sp.steps) for (const a of st.active) if (!ids.has(a)) err(`${p}/${id}: step names unknown node ${a}`);
    }
  }
  if (mod.explainer && mod.explainer.illustration !== "lookup-flow") {
    const sp = mod.illustrations[mod.explainer.illustration];
    if (!sp || sp.kind !== "steps") err(`${p}: explainer illustration must be a steps diagram`);
    else for (const st of mod.explainer.steps) { const k = Number((st.state as { step?: number }).step); if (!(k >= 0 && k < sp.steps.length)) err(`${p}: explainer step state out of range`); }
  }
  if (mod.flashcards.length < 15) err(`${p}: only ${mod.flashcards.length} flashcards`);
  if (!mod.explainer || mod.explainer.steps.length < 5) err(`${p}: explainer missing or too short`);
  else {
    const d = mod.explainer.duration;
    if (d < 60 || d > 120) err(`${p}: explainer is ${d}s (needs 60–120)`);
    mod.explainer.steps.forEach((s, i, a) => { if (i && s.at <= a[i - 1].at) err(`${p}: explainer steps out of order at ${i}`); });
  }
  if (!mod.exercise?.rubric.length) err(`${p}: exercise has no rubric`);
  console.log(`✓ ${p} ${mod.title}: ${mod.lessons.length} lessons, ${mod.questions.length} questions (${pool.length} auto-markable, ${objectives.size} objectives), ${mod.flashcards.length} flashcards, explainer ${mod.explainer?.duration}s, ${Object.keys(calcs).length} calcs`);
}

// ---------- interview bank and case studies ----------
{
  const bank = content.interviewBank ?? [];
  const planQs = bank.filter((q) => q.fromPlan);
  if (planQs.length !== content.interview.length) err(`interview bank: ${planQs.length} plan questions, plan has ${content.interview.length}`);
  for (const q of bank) {
    const words = q.answer.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    if (!q.prompt || !q.answer) err(`${q.id}: missing prompt or answer`);
    if (q.rubric.length < 3) err(`${q.id}: rubric needs 3 or more points`);
    if (words > 300) err(`${q.id}: model answer is ${words} words (over two minutes spoken)`);
    if (q.moduleId && !content.modules.some((m) => m.id === q.moduleId)) err(`${q.id}: unknown module ${q.moduleId}`);
  }
  const cs = content.caseStudies ?? [];
  if (cs.length !== content.cases.length) err(`case studies: ${cs.length}, plan has ${content.cases.length}`);
  for (const c of cs) {
    if (c.rubric.length < 4) err(`${c.id}: rubric needs 4 or more points`);
    const hasCheck = c.workbook.sheets.some((sh) => sh.rows.some((r) => r[0] === "All checks"));
    if (!hasCheck) err(`${c.id}: workbook has no "All checks" cell`);
  }
  console.log(`✓ Interview bank: ${bank.length} questions (${planQs.length} from the plan); ${cs.length} case studies with workbooks and model answers`);
}

const outline = content.modules.filter((m) => m.status !== "ready").length;
console.log(`  ${outline} modules are outline-only (written in Stage 3).`);
for (const w of warn) console.log(`! ${w}`);
if (errors.length) {
  console.error(`\n✗ check:content failed with ${errors.length} problem(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("\ncheck:content passed.");
