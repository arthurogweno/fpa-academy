/**
 * Splits src/generated/content.json for fast first load:
 *  - src/generated/content-core.json: everything the Today, Path and Progress screens need, with light
 *    stubs for lessons, questions, flashcards, explainers and exercises (ids, titles, counts).
 *  - <outDir>/content/<module>.json: each module's full lessons, questions, flashcards, illustrations,
 *    explainer and exercise, fetched the first time a screen needs them (and cached by the service worker).
 * Returns the list of chunk paths for the service worker to precache.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

export function splitContent(root, outDir) {
  const full = JSON.parse(readFileSync(join(root, "src/generated/content.json"), "utf8"));
  mkdirSync(join(outDir, "content"), { recursive: true });
  const chunks = [];
  const core = { ...full, core: true, modules: full.modules.map((m) => {
    const heavy = { lessons: m.lessons, questions: m.questions, flashcards: m.flashcards, illustrations: m.illustrations, explainer: m.explainer, exercise: m.exercise };
    const file = `content/${m.id}.json`;
    writeFileSync(join(outDir, file), JSON.stringify(heavy));
    chunks.push(file);
    return {
      ...m,
      lessons: m.lessons.map((l) => ({ id: l.id, moduleId: l.moduleId, n: l.n, title: l.title, minutes: l.minutes, illustration: l.illustration, videos: [], keyTerms: [] })),
      questions: m.questions.map((q) => ({ id: q.id, moduleId: q.moduleId, type: q.type, objective: q.objective })),
      flashcards: m.flashcards.map((f) => ({ id: f.id, moduleId: f.moduleId })),
      illustrations: {},
      explainer: m.explainer ? { id: m.explainer.id, moduleId: m.explainer.moduleId, title: m.explainer.title, duration: m.explainer.duration, steps: [] } : undefined,
      exercise: m.exercise ? { title: m.exercise.title, rubric: m.exercise.rubric } : undefined,
      stub: true,
    };
  }) };
  writeFileSync(join(root, "src/generated/content-core.json"), JSON.stringify(core));
  return chunks;
}
