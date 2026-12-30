# FP&A Academy

A free, installable, offline-first learning app that takes Arthur from accountant to elite FP&A professional in 18 months. The curriculum is `docs/fpa-plan.md` (4 phases, 22 modules, 7 projects). Each module unlocks only when the previous one **balances**: Learn · Practise · Do it · Exam (80% or more).

**Status: Stage 2 complete, waiting for review.** The app shell, design system, data layer, gating, spaced repetition, exams and Google sync code are done, and **Module 1.1 Expert Excel** is complete. The other 21 modules show their outline and are written in Stage 3.

## Run it on your laptop

```bash
npm install          # React, esbuild, JSZip, d3, Playwright, tsx, TypeScript
npm run dev          # http://localhost:5173 with live reload
npm run build        # dist/ = installable PWA; dist-single/index.html = one-file preview
```

## Check it

```bash
npm run check:content   # recalculates every number in answers and examples; fails on any mismatch
npm test                # 22 unit tests: springs, FSRS, gating, exams, store/merge, Google sync (mocked), xlsx, dates
npm run test:e2e        # Chromium: full Module 1.1 journey to "Balances", desktop layout, keyboard focus
npm run typecheck       # strict TypeScript on all logic (src/lib, content calcs)
```

UI files are type-checked once `@types/react` is installed (`npm install` does this); the Stage 2 build environment had no npm registry access.

## Deploy (free)

`npm run build`, then publish `dist/` to GitHub Pages, Cloudflare Pages or Vercel. On your Android phone, open the site in Chrome and choose **Add to Home screen**. Google sync setup is in SETUP.md (Stage 4); the app works fully without it.

## Project map

| Path | What it holds |
| --- | --- |
| `docs/fpa-plan.md` | The curriculum: single source of truth |
| `content/modules/1.1-expert-excel/` | Lessons (Markdown, 9 layers each), `questions.json`, `flashcards.json`, `explainer.json`, `exercise.json`, `videos.json`, `calcs.ts` (every number) |
| `scripts/build-content.ts` | Compiles the plan and module content into `src/generated/content.json` |
| `scripts/check-content.ts` | The content quality gate |
| `src/lib/` | Logic: spring physics, FSRS, gating, exams, IndexedDB store and merge, Google sync, xlsx writer, dates |
| `src/app/` | Screens, design components, the six interactive illustrations, platform layer (PWA vs preview) |
| `src/styles/apple-base.css` | Tokens and components from the apple-look skill (MIT), with the ledger-ink accent |
| `e2e/`, `tests/` | End-to-end and unit tests |
| `docs/screenshots/` | Light, dark, phone and desktop screenshots from the e2e run |

## Stack (and why it differs from the original prompt)

The Stage 2 environment couldn't reach the npm registry, so the stack uses packages that were already installed and are free: esbuild instead of Vite, an in-house spring engine (Apple's damping-ratio/response model) instead of Motion, d3 instead of Recharts, JSZip + a SpreadsheetML writer instead of SheetJS (starter files carry **live Excel formulas**), Markdown with front matter instead of MDX, and node:test instead of Vitest. Playwright is unchanged.
