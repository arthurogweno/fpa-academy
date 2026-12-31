# Changelog

## v1.0.3

- Install bar works on computers too: one-click Install in Chrome and Edge (Windows, Mac, Linux), and a File → Add to Dock hint in Safari on Mac.

## v1.0.2

- One-tap install: on Android Chrome an "Install" bar appears at the top; on iPhone it shows the Share → Add to Home Screen hint. Hidden once installed or dismissed.

## v1.0.1 — 2026-12-31
### Changed
- Faster in use: after the first screen appears, the app quietly downloads every module's content in the background, starting with your next module, at low priority. Screens that were taking 0.35–2.4 s on a throttled mid-range phone now open in 30–100 ms.
- `npm run speed` times common screens under phone throttling.

### Fixed
- A module could fail to load ("Couldn't load this module") when it was requested while a background download was running.

## Stage 4, v1.0.0 — 2026-12-30
### Added
- **Interview bank:** 28 questions (the plan's 12 plus 16 more across technical, planning, analysis, valuation, tools, behavioural, sector and career). Every model answer takes under two minutes to say, and every number in it is computed from the module calcs. Each has a self-check rubric, a 2-minute timer, local recording in the installed app, and a best-time record. Filters by category.
- **Case studies:** the plan's four 90-minute cases, each with a starter workbook whose self-checks turn TRUE (verified in LibreOffice), a model answer and a rubric. New datasets: a two-kitchen 2029 budget from six drivers (case 1) and a messy purchases export with a hidden duplicate payment (case 2). Cases 3 and 4 use modules 4.3 and 4.4.
- **Exams:** phase exams now draw an equal share of 40 questions from every module in the phase, and have the same 24-hour cool-off after a failed attempt as module exams.
- **Capstone and readiness screen:** modules balanced, phase exams, the project 7 board memo with a "rated board-ready by" record, interview and case progress, a mock-interview log, and the plan's six signs you're ready to apply (two update automatically).
- **Weekly email:** `apps-script/Code.gs` for the progress Sheet sends a Sunday 18:00 (Nairobi) summary to aa.ogweno@gmail.com: hours vs target, exams that week, weak topics, next week's focus. It refuses to run under any other account. Three unit tests run it against mocked Google services.
- **Progress Sheet:** new Focus and Weak spots tabs for the email; older Sheets get the new tabs added automatically.
- **SETUP.md:** local run, GitHub Pages deployment, Google Cloud project, OAuth consent screen in Testing, client ID, the weekly email, quotas and troubleshooting.
- **Deployment:** `.github/workflows/deploy.yml` checks, builds and publishes to GitHub Pages.
- **Performance:** module content now loads on demand (first load 188 KB instead of about 550 KB compressed); the service worker precaches every module after install for offline use. `scripts/perf.mjs` measures with Lighthouse's mobile throttling and scoring curves: estimated score 99, plus an accessibility check across 11 screens with no issues found.

### Fixed
- `sharp` (used to draw the app icons at build time) was missing from devDependencies.

### Known gaps
- Lighthouse itself couldn't run in the build environment; run it in Chrome DevTools after deploying (SETUP.md, Part 2).
- Google sign-in, Drive sync and the email script are tested against mocks; they go live once you complete SETUP.md Parts 3 and 4.
- Videos and pages are confirmed by search listings; re-verify before relying on them.

## Stage 3, Phase 4 — 2026-12-30
### Added
- Modules 4.1 to 4.4 written to the same standard: 16 lessons, 163 questions (every option explained), 62 flashcards, four animated explainers (70–88 s), four starter workbooks whose self-checks turn TRUE (each verified by recalculating a filled-in copy in LibreOffice), and 20 free resources. All 22 modules of the syllabus are now written: 95 lessons, 909 questions, 466 flashcards.
  - 4.1 Storytelling: one message, answer first (pyramid principle); choosing charts; decluttering a cost-per-meal chart; five-slide executive decks and the 10-second test.
  - 4.2 Business partnering: from scorekeeper to partner; translating variances into grams and plates; a five-step monthly review that changed Kayole's portioning (78 g → 75.2 g, KES 71,820 saved in three months); influence and professional ethics. Cites FP&A Trends survey figures on partnering as a priority skill.
  - 4.3 Capstone (portfolio project 7): should a school-feeding NGO open 10 kitchens? Narrative to numbers, NPV KES 6.6m at a 14% hurdle, IRR 15.8%, payback 5.0 years, break-even only 3.7% below plan, a severe downside, and a phased recommendation with a measurable gate, written as a board memo.
  - 4.4 Interview sprint: the plan's 12 questions answered with numbers, the four timed cases (including a 15% shilling shock: +KES 39m cost, margin 10% → 6.1%), a STAR story bank, an eight-week sprint and the readiness check.

### Changed
- Shorter labels on four step diagrams so they fit their boxes.
- The end-to-end test now opens every lesson in all four phases.

### Known gaps
- Videos and pages are confirmed by search listings; re-verify before release.
- Stage 4: exams, interview bank, capstone flow, weekly email, SETUP.md, Lighthouse, deploy.

## Stage 3, Phase 3 — 2026-12-30
### Added
- Modules 3.1 to 3.6 written to the same standard: 26 lessons with all nine layers, 249 questions (every option explained), 103 flashcards, six animated explainers (74–92 s), six starter workbooks whose self-checks turn TRUE (each verified by recalculating a filled-in copy in LibreOffice), and 41 free videos and official pages.
  - 3.1 Power BI: a star schema of kitchen food spend (actual, budget, last year), Power Query and relationships, DAX measures with CALCULATE and ALL, time intelligence (TOTALYTD, SAMEPERIODLASTYEAR, fiscal year ends), and one-page report design.
  - 3.2 SQL: a ledger extract queried with SELECT/WHERE/GROUP BY, JOINs (finding unused accounts), CTEs and CASE for a P&L, and window functions (LAG, running totals). Every query in the lessons was run in SQLite and matches the stated results.
  - 3.3 Python: pandas reads and cleans the module 1.5 petty-cash exports, groups and merges with the budget, and writes an Excel report with checks. The lesson's script was run on the starter workbook and gives the stated numbers (KES 163,900; variance −3,900).
  - 3.4 Valuation: a DCF of Mlo Bora from the 2.4 model (FCFF, 19% from a shilling risk-free rate of 12% rounded from 2026 10-year yields, 6% terminal growth): EV KES 12.9m, equity 16.0m, terminal value 64% of EV; multiples cross-check (median 5.85×, EV 15.6m); ROIC 28% vs 19%.
  - 3.5 Scenarios and stress: Chakula Bora's 2028 plan with base, bull and bear; a tornado; a stress case that breaches the reserve minimum; reverse stress tests (donor −19.4%, food +18.9%, runway 3.6 months); a sized, trigger-based playbook. Cites the 2026 FP&A Trends Survey.
  - 3.6 AI for finance: strengths and limits, a five-part finance prompt, auditing an AI-drafted commentary of the 2.3 bridge (3 errors in 8 claims), the AI error log, honest time savings, and data protection.
- Module 2.4's calcs now export the forecast, which 3.4 values directly.

### Changed
- Chart labels show up to two decimals for small values (KES millions), so they match the outputs above them.
- The end-to-end test now opens every lesson in Phases 1–3.

### Known gaps
- Videos are confirmed by search listings; re-verify before release.
- Phase 4 (4.1–4.4), then Stage 4 (exams, interview bank, capstone, weekly email, SETUP.md, Lighthouse, deploy).

## Stage 3, Phase 2 — 2026-12-30
### Added
- Modules 2.1 to 2.6 written to the Phase 1 standard: 25 lessons with all nine layers, 246 questions, 150 flashcards, six animated explainers (80–94 s), six starter workbooks whose self-checks turn TRUE (each verified by recalculating a filled-in copy in LibreOffice), and 44 free videos and official pages.
  - 2.1 Budgeting: the Eastlands cluster budget built from an assumptions book; top-down vs bottom-up gap (KES 30.72 vs KES 28 a meal) with priced levers; incremental vs zero-based; the budget calendar; phasing by school days. Food-inflation assumption anchored to KNBS (Nov 2026).
  - 2.2 Driver-based planning: a cost-per-meal driver tree (recipe grams × price per kg), P&L and cash from the same drivers, sensitivity ranking, rolling forecasts; the plan's three-input proof test.
  - 2.3 Variance analysis: flexed budgets, a price/volume/mix/rate bridge that closes to the shilling, rice price and usage variances, and three-line commentary.
  - 2.4 Three-statement model: Mlo Bora's five-year forecast from its 1.2 balance sheet; schedules, depreciation by vintage, no circularity; balances every year; the Safaricom portfolio brief.
  - 2.5 Cash forecasting: a 13-week direct forecast for an NGO with a late donor tranche, levers, and weekly accuracy tracking.
  - 2.6 Statistical forecasting: patterns and baselines, regression, seasonal indices and FORECAST.ETS, and a back-test (MAPE and bias); real KNBS CPI data points.
- Lesson front matter with an unquoted ": " is now quoted automatically.
- Authoring: a bare "Right." on a correct option takes the first sentence of the explanation, so every correct option still says why.

### Fixed
- Waterfall charts could draw bars past the track when a running total exceeded every single bar; the scale now includes running totals.
- A unit test still expected module 1.2 to be outline-only; replaced with tests that 1.2 becomes available after 1.1 and that unwritten modules are never offered.

### Known gaps
- Videos are confirmed by search listings; re-verify before release.
- The 2.4 starter workbook checks the model's key outputs and balance row; the full model is the learner's build.
- Phases 3 and 4, then Stage 4 (exams, interview bank, capstone, weekly email, SETUP.md, Lighthouse, deploy).

## Stage 3, Phase 1 — 2026-12-30
### Added
- Modules 1.2 to 1.6 written to the same standard as 1.1: 22 lessons with all nine layers, 209 questions (every option explained), 125 flashcards, five animated explainers (72–98 s, captions and narration), five starter workbooks whose self-checks turn TRUE (verified by recalculating filled-in copies in LibreOffice), and 37 free videos and official pages.
  - 1.2 Accounting for analysts: Mlo Bora Foods' first year built from ten transactions; three statements, accruals, working capital (DSO/DIO/DPO/CCC), the KES 100 depreciation walk-through, reading Safaricom's FY26 report.
  - 1.3 Finance foundations: TVM, NPV/IRR, CAPM with a Kenyan risk-free rate (364-day T-bill, CBK results dated 21 Dec 2026), WACC, and a full capital budgeting case (Ruiru kitchen: NPV KES 3.32m, IRR 18.3%).
  - 1.4 Modelling standards: FAST/ICAEW structure, row consistency, checks, documentation and version control, with a messy budget containing three planted errors.
  - 1.5 Power Query: get data, cleaning, append and merge (including anti-joins), refreshable folder pipelines with parameters, on a petty-cash export like the monthly Lotus/M-Pesa file.
  - 1.6 What FP&A is: the planning loop, the FP&A Trends Maturity Model (six dimensions, five levels), business partnering, career paths in Kenya.
- Generic illustration engine: content-defined interactive calculators (sliders, outputs, bar and waterfall charts) and step-through diagrams, both validated by `check:content`. A safe expression evaluator (no eval) with NPV, IRR, PV, FV and PMT.
- `scripts/author.ts`: questions and flashcards are written as plain text (questions.txt, flashcards.txt) and compiled to JSON. Faster to write and review.
- Number formats `pct2` and `dec1`; negative numbers render with a true minus sign before "KES".
- End-to-end test that opens every Phase 1 lesson, operates each illustration, steps each explainer and fails on any console error.

### Fixed
- A caption containing ": " silently broke a lesson's front matter; `check:content` now fails on a missing title or minutes.
- Cross-references to later modules now match the plan's module numbers.

### Known gaps
- Video links are confirmed by search listings (YouTube rate-limits page fetches); re-verify before release, as for 1.1.
- Phases 2 to 4, phase exams' pools, case datasets, the Apps Script weekly email and SETUP.md (Stage 4).

## Stage 2 — 2026-12-30
### Added
- App shell: 5 tabs on phones (Today, Path, Practise, Projects, Progress), sidebar from 900 px, glass bars, light and dark mode, reduce motion and reduce transparency support, installable PWA with offline service worker.
- Design system on the apple-look tokens with the ledger-ink accent (#2f45c4 / #9aa8ff) and a balanced-green signal; all text pairs 4.5:1 or more.
- Signature element: four mastery checks and the "Balances" double underline, which draws once when a module balances.
- Motion (apple-motion): spring engine with damping ratio and response, velocity hand-off, momentum projection, rubber-banding; draggable sheets; flick-to-grade flashcards; press feedback on pointer-down.
- Data: IndexedDB stores, per-record merge, JSON backup export/import, Google Drive appData + Sheet sync (mock-tested, refuses any account other than aa.ogweno@gmail.com).
- Mastery gating with Unlock Anyway (reason logged), 24-hour exam cool-off, phase exams at 85%.
- Practice engine: Learn, Timed exam, Weak spots, Phase exam; FSRS-4.5 flashcards; interview bank with model answers and local recording; case-study timer.
- Today: next task from the timetable, weekly hours ring, streak, milestone countdown, daily habit (reading prompt, mental-maths drill, insight), focus timer, journal with Copy for LinkedIn.
- Progress: hours chart, quarterly rubric radar against targets, 18 checkpoints, exam history, forecast-accuracy log, activity log.
- Module 1.1 Expert Excel: 6 lessons × 9 layers, 6 interactive illustrations, an 84-second animated explainer with captions and optional narration, 42 questions (every option explained), 26 flashcards, a starter .xlsx with live formulas and self-checks, and 9 ExcelIsFun videos.
- `check:content`, 22 unit tests, 3 end-to-end tests; claude.ai preview build with in-memory routing and the downloads capability.

### Fixed during review
- Icons inside buttons rendered oversized; tick-boxes waited on storage before responding (now optimistic); an unwritten module showed a false "Practise" check; the Today card claimed all modules balanced when the next one was outline-only; chart labels overlapped; text showed through the toolbar; five-option controls could overflow small phones.

### Known gaps (for Stage 3/4)
- 6 of 9 videos are confirmed by YouTube search listings, and 3 by fetching their pages (YouTube rate-limited the fetch service). Re-verify before release.
- Modules 1.2–4.4, phase exams' question pools, case-study datasets, Apps Script weekly email and SETUP.md.

## Stage 1 — 2026-12-30
- Added `docs/fpa-plan.md` and `docs/STAGE-1-PROPOSAL.md`.
