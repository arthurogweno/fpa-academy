# Changelog

## Stage 3, Phase 1 — 2026-12-30
### Added
- Modules 1.2 to 1.6 written to the same standard as 1.1: 22 lessons with all nine layers, 205 questions (every option explained), 125 flashcards, five animated explainers (72–98 s, captions and narration), five starter workbooks whose self-checks turn TRUE (verified by recalculating filled-in copies in LibreOffice), and 32 verified free videos and official pages.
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
