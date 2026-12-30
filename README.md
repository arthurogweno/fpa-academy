# FP&A Academy

A free, installable, offline-first learning app that takes Arthur from accountant to elite FP&A professional in 18 months. The curriculum is `docs/fpa-plan.md` (4 phases, 22 modules, 7 projects). Each module unlocks only when the previous one **balances**: Learn · Practise · Do it · Exam (80% or more). Each phase ends with a 40-question phase exam (85% or more).

**Status: v1.0.0, complete.** All 22 modules are written (95 lessons, 909 questions, 466 flashcards, 22 animated explainers, 22 starter workbooks with live formulas and self-checks). Also included: an interview bank of 28 questions with model answers, the plan's four timed case studies with workbooks, a capstone and readiness screen, Google Drive sync with a progress Sheet, and a weekly email script.

**To set it up on your laptop and phone, follow [SETUP.md](SETUP.md).**

## Commands

```bash
npm install
npm run dev             # http://localhost:5173 with live reload
npm run build           # dist/ = installable PWA; dist-single/index.html = one-file preview
npm run check:content   # recalculates every number in lessons, answers, interview answers and cases
npm test                # unit tests: springs, FSRS, gating, exams, store/merge, Google sync (mocked), xlsx, weekly email script
npm run test:e2e        # Chromium: Module 1.1 journey to "Balances", every lesson in every phase, interview bank, cases, capstone
npm run perf            # page-load score with Lighthouse's mobile throttling and scoring curves, plus an accessibility check
npm run test:all        # all of the above
```

## Deploy (free)

Push to a public GitHub repository and choose **Settings → Pages → Source: GitHub Actions**. `.github/workflows/deploy.yml` checks, builds and publishes `dist/`. On Android, open the site in Chrome and choose **Add to Home screen**. Details in SETUP.md.

## Project map

| Path | What it holds |
| --- | --- |
| `docs/fpa-plan.md` | The curriculum: single source of truth |
| `content/modules/<id>-<slug>/` | Lessons (Markdown, 9 layers each), `questions.txt`, `flashcards.txt`, `explainer.json`, `exercise.json`, `videos.json`, `illustrations.json`, `calcs.ts` (every number) |
| `content/practice/` | Interview bank (`interview.txt`), case studies (`cases.md`, `case1.ts`, `case2.ts`, `case4.ts`) and their calcs |
| `scripts/build-content.ts` | Compiles the plan and content into `src/generated/content.json` |
| `scripts/split-content.mjs` | Splits content into a light core plus one file per module, loaded on demand |
| `scripts/check-content.ts` | The content quality gate |
| `scripts/author.ts` | Converts `questions.txt` and `flashcards.txt` to JSON |
| `scripts/perf.mjs` | Performance and accessibility check |
| `src/lib/` | Logic: spring physics, FSRS, gating, exams, IndexedDB store and merge, Google sync, xlsx writer, dates |
| `src/app/` | Screens, design components, illustrations, platform layer (PWA vs preview) |
| `apps-script/` | The weekly email script for the progress Sheet |
| `e2e/`, `tests/` | End-to-end and unit tests |
| `docs/screenshots/` | Screenshots from the e2e run |

## Stack

The build environment couldn't reach the npm registry, so the stack uses free packages that were already installed: esbuild instead of Vite, an in-house spring engine (Apple's damping-ratio/response model) instead of Motion, d3 instead of Recharts, JSZip plus a SpreadsheetML writer instead of SheetJS (starter files carry **live Excel formulas**), Markdown with front matter instead of MDX, and node:test instead of Vitest. Playwright is unchanged. Everything installs normally on a laptop with `npm install`.
