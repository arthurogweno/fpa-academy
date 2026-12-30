# Changelog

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
