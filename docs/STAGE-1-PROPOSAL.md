# FP&A Academy — Stage 1 proposal

Status: waiting for your "go". Date: 30 December 2026.

This covers the four things Stage 1 asks for: information architecture, data model, screen list and HIG (Human Interface Guidelines) decisions. It also flags the decisions that need your yes before Stage 2.

---

## 0. Decisions that need your "go"

1. **Stack change (reason: this build environment cannot reach the npm registry).** Vite, Motion, Recharts, SheetJS, MDX, vite-plugin-pwa and Vitest can't be installed here. Every replacement below is already installed here, is free, and installs normally on your laptop:

   | Prompt asked for | Proposed | Why it's fine |
   | --- | --- | --- |
   | Vite | **esbuild** (Vite uses esbuild underneath) with a 60-line dev server and live reload | Same speed, fewer moving parts |
   | Motion | **In-house spring engine** (about 150 lines) using Apple's damping-ratio and response model, straight from the apple-motion skill | Exactly the physics the skill describes: interruptible, velocity hand-off, momentum projection, rubber-banding |
   | Recharts | **d3-scale and d3-shape** with hand-drawn SVG | Fewer dependencies; charts drawn to HIG chart rules |
   | SheetJS | **JSZip** plus a small SpreadsheetML writer | Starter .xlsx files can contain **live Excel formulas**, which matters for an Excel course |
   | MDX | **Markdown with front matter** (marked, gray-matter, KaTeX for formulas) plus `::illustration{id}` directives that map to React components | Lessons stay plain text you can edit; no JSX in content |
   | vite-plugin-pwa | Hand-written service worker and web manifest | Full control over offline caching |
   | Vitest | **node:test** (built into Node 22) | No dependency at all |
   | Playwright | Playwright (installed here) | Unchanged |

   If you'd rather have the original stack, say so. Claude Code on your laptop can swap it later; the content format doesn't change.

2. **Visual identity: "the ledger that balances".** One accent colour, *ledger ink* (a deep fountain-pen blue), and one signal colour, *balanced green*, used only for "passed" and "balances". The signature element is the **mastery check**: like the integrity checks on a financial model, every module has four checks (Learn · Practise · Do it · Exam). When all four pass, the module shows **"Balances ✓"** and the next module unlocks. This comes straight from your world (model checks, reconciliations), not from a template.

3. **Navigation: 5 tabs:** Today · Path · Practise · Projects · Progress. Journal, Settings and Sync live inside these tabs, not as tabs of their own.

---

## 1. Assumptions (one line each)

- The curriculum is `docs/fpa-plan.md` exactly: 4 phases, 22 modules, 7 projects, the 18-row checkpoint table, the 7-dimension rubric, 12 interview questions and 4 case studies.
- The programme starts on Monday 4 January 2027; dates in the app are calculated from that day and can be moved in Settings.
- One user (you); no admin panel.
- English UI, KES formatting (`KES 1,234,567`), East Africa Time (UTC+3), weeks starting on Monday.
- Videos need internet; everything else works offline.
- The Apple look skill's HIG pages and tokens (`references/tokens.md`, `web-build.md`) were read in this session. The two skills couldn't be installed into Claude's settings folder here (a safety check blocked writing there), so they are read in place from a cloned copy. On your laptop, install them as your guide describes.

---

## 2. Information architecture

```
FP&A Academy
├── Today (tab)
│   ├── Next task (from the weekly timetable; starts a focus timer)
│   ├── This week: hours vs 10-hour target (ring)
│   ├── Streak · next milestone with countdown
│   ├── Daily habit card (15 minutes): Read · Mental-maths drill · Write an insight
│   ├── Flashcards due today
│   └── Journal (list → entry sheet: What happened / Why / So what · Copy for LinkedIn)
├── Path (tab)
│   ├── Phase 1–4 (sections) → Module rows with progress ring + lock state + hours left
│   └── Module
│       ├── Overview: objective, hours, CPA links, mastery checks, outline
│       ├── Lessons 1–8 → Lesson view (9 layers, a–i)
│       ├── Animated explainer
│       ├── Do it: practical task, starter .xlsx, self-check rubric
│       └── Proof-of-Mastery exam (≥ 80%)
│   └── Phase exam (≥ 85%) after each phase; Capstone at the end
├── Practise (tab)
│   ├── Flashcards (spaced repetition: FSRS)
│   ├── Learn mode (instant feedback) · Weak spots · Timed exam
│   ├── Interview bank (model answers; record locally)
│   └── Case studies (90-minute timed)
├── Projects (tab)
│   └── 7 portfolio projects: brief · data sources · deliverables · rubric · status · links
└── Progress (tab)
    ├── Checkpoints (18 months)
    ├── Rubric radar chart by quarter, with scoring sheet
    ├── Hours by module · exam history · forecast-accuracy log
    ├── Activity log (includes every "unlock anyway")
    └── Settings & Sync (account, Google sync status, export/import, start date)
```

Wide screens (900 px or wider) replace the tab bar with a sidebar listing the same 5 sections. Lesson reading keeps a 720 px column.

---

## 3. Screen list

| # | Screen | Job | Key elements |
| --- | --- | --- | --- |
| 1 | Today | Tell me the one thing to do now | Next task card with a Start button, week ring, streak, milestone countdown, habit card, cards-due chip |
| 2 | Focus timer (sheet) | Log study time with no effort | Start/pause, module picker, auto-saved minutes |
| 3 | Journal list + entry (sheet) | One insight a day | Three fields, word counter, Copy for LinkedIn |
| 4 | Path | See the whole journey and where I am | Phases as grouped lists, module rows with mastery checks and lock badges |
| 5 | Module overview | Understand a module and what's left | Four mastery checks, outline, CPA links, Start/Continue |
| 6 | Locked module preview | Explain why it's locked, not just block it | Outline, prerequisite, "Unlock anyway" with a reason (logged) |
| 7 | Lesson view | Learn one idea well | Layers a–i, progress through the layers, Ask Claude, mark lesson done |
| 8 | Animated explainer | Make the hardest idea click | Play/pause/scrub, captions, narration toggle, interruptible |
| 9 | Do it | Turn knowledge into skill | Task, Download starter .xlsx, rubric checklist, mark done |
| 10 | Question (Learn mode) | Practise with instant feedback | Prompt, answer input by type, explanation of right and wrong options, Ask Claude |
| 11 | Exam (timed) | Prove mastery | Timer, question navigator, flag, submit; no feedback until the end |
| 12 | Exam results | Show exactly what to fix | Score vs pass mark, per-topic breakdown, review answers, "Practise weak spots" |
| 13 | Flashcards | Keep it in memory | Card flip, Again/Hard/Good/Easy, due count |
| 14 | Interview bank | Interview-ready answers | Question, model answer reveal, record/playback (local only) |
| 15 | Projects list + detail | Build the portfolio | Brief, sources, deliverables, rubric checks, status, links |
| 16 | Progress | Am I on track? | Checkpoints, radar chart, hours bar chart, exam history |
| 17 | Rubric scoring (sheet) | Quarterly self-score | 7 dimensions × 1–5 with the "5 means" descriptions |
| 18 | Settings & Sync | Own my data | Google sign-in, last sync, sync now, export/import JSON, start date |
| 19 | First run | Get set up in 60 seconds | Welcome, start date, optional Google sign-in (can be skipped) |

---

## 4. Mastery gating rules

- Modules unlock **in order** within the whole programme (1.1 → 1.2 → … → 4.4).
- A module is **"Balances ✓"** when all four checks pass:
  1. **Learn:** every lesson marked done (each lesson needs its layers scrolled through).
  2. **Practise:** at least 20 questions answered in Learn mode, plus that module's flashcards reviewed once.
  3. **Do it:** practical task marked done, with every rubric item ticked.
  4. **Exam:** Proof-of-Mastery exam at **80% or more** (timed, 25 questions drawn from the module's bank of 40 or more, weighted to the objectives).
- The **next module unlocks** when the current module balances.
- The **phase exam** (85% or more) unlocks when every module in the phase balances. The next phase's first module needs the phase exam passed.
- **Unlock anyway:** available on any locked item. Asks for a one-line reason, stamps the date, and writes an entry to the activity log. A badge shows the module was unlocked manually.
- Retakes: unlimited, with a 24-hour cool-off after a failed exam (shown as a countdown, with weak-spot practice offered meanwhile).

---

## 5. Data model

### 5.1 Content (static, in `/content`, editable without code)

```
content/
  plan.json                 ← generated from docs/fpa-plan.md by `npm run build:plan`
  phases/1-foundation/
    1.1-expert-excel/
      module.md             ← front matter: id, title, objective, hours, cpa[], prerequisites
      lessons/01-*.md …     ← front matter + layer sections (## one-sentence, ## simply, …)
      questions.json        ← ≥ 40 questions
      flashcards.json
      explainer.json        ← timed steps: caption, narration, illustration state
      exercise.md + exercise.xlsx.json (starter workbook spec incl. formulas)
      videos.json           ← youtubeId, start, end, why, verifiedAt
      calcs.ts              ← code that calculates every number used in examples and answers
```

**Question schema (summary)**

```ts
type Question = {
  id: string;                      // "1.1-q-017"
  moduleId: string;
  type: "mcq" | "numeric" | "spot-error" | "case" | "excel";
  objective: string;               // which learning objective it tests
  difficulty: 1 | 2 | 3;
  prompt: string;                  // markdown
  options?: { id: string; text: string; correct: boolean; why: string }[]; // why = why right / why wrong
  answer?: { value: number; tolerance: number; unit?: "KES" | "%" | "x" | "days"; calc: string };
  //                                              calc = function name in calcs.ts; check:content re-runs it
  modelAnswer?: string; rubric?: string[];       // case / spot-error / excel
  explanation: string;
  sources?: { title: string; url: string; asOf: string }[];
};
```

### 5.2 Your data (IndexedDB, local-first)

| Store | Key | Holds |
| --- | --- | --- |
| `settings` | singleton | Start date, narration on/off, reduce-motion override, sync account |
| `moduleProgress` | moduleId | Lessons done, practice count, exercise done + rubric ticks, best exam %, balancedAt, manualUnlock {at, reason} |
| `attempts` | id | Mode, module or phase, start/end, answers [qid, given, correct, ms], score |
| `questionStats` | qid | Times right/wrong, last wrong at (feeds Weak spots) |
| `cards` | cardId | FSRS state: due, stability, difficulty, reps, lapses |
| `sessions` | id | Date, module, minutes, source (timer or manual) → hours, streak |
| `journal` | date | What happened, why, so what |
| `rubric` | quarter | 7 scores |
| `checkpoints` | month | Done, note |
| `forecastLog` | id | Date, what I predicted, actual, error |
| `projects` | projectId | Status, rubric ticks, links |
| `recordings` | id | Interview audio blobs (local only, never synced) |
| `log` | id | Event audit (unlock anyway, exam taken, sync) |
| `syncMeta` | singleton | Last sync, Drive file id, Sheet id, schema version |

Every record carries `updatedAt`. Sync merges per record (latest `updatedAt` wins); deletions are tombstones.

### 5.3 Sync to aa.ogweno@gmail.com (all free)

- **Sign-in:** Google Identity Services token client in the browser. The app refuses any account except `aa.ogweno@gmail.com`.
- **Backup of everything:** `fpa-academy.json` in Drive's hidden `appDataFolder` (scope `drive.appdata`), synced on open, every 5 minutes while open, and on demand.
- **Readable copy:** Google Sheet "FP&A Academy — Progress" (scope `drive.file`, so the app sees only files it created) with tabs Modules, Exams, Hours, Rubric, Journal.
- **Weekly email:** an Apps Script bound to that Sheet, with a time trigger every Sunday at 18:00 Africa/Nairobi. It emails `aa.ogweno@gmail.com` hours vs target, exams passed, weak topics and next week's focus.
- **Limits to confirm at Stage 4 (written up in SETUP.md):** Apps Script's daily email quota for a consumer Gmail account; Drive and Sheets API per-user request quotas; the OAuth "testing" publishing status and its test-user rules. The design stays far below any of these (one sync every 5 minutes at most, one email a week).

---

## 6. Content pipeline and quality checks

1. `npm run build:plan`: reads `docs/fpa-plan.md` and generates `content/plan.json` (phases, modules, hours, projects, checkpoints, rubric, interview bank). The plan stays the single source of truth.
2. Lessons are written to the layer template a–i. A **lint** fails if any layer is missing.
3. `npm run check:content`:
   - Re-runs every `calc` in `calcs.ts` and fails if any stated number in a worked example or answer key differs.
   - Checks each module has 40 or more questions, each MCQ has a `why` on every option, and each numeric question has a tolerance.
   - Checks every source and video has a URL and an `asOf` or `verifiedAt` date.
   - Checks every lesson has the nine layers and every module has CPA links.
4. Videos: each one is verified (official YouTube oEmbed lookup for the ID and title) before it is used. Unverified videos aren't shipped.
5. Writing: original notes only. Sources are linked, never copied.

---

## 7. HIG decisions (apple-look) and motion decisions (apple-motion)

Context: this is a **web PWA** used on an Android phone and a laptop. Per the look skill, a web app gets Apple's principles and foundations (accessibility, colour, type, layout, writing) in full, and Apple's component conventions as a design language. Citations are to the HIG pages in the skill; values marked *suggestion* are the skill's or mine, not Apple's.

### Grid and spacing
- 4-based spacing scale 4 · 8 · 12 · 16 · 20 · 24 · 32 px (*skill suggestion*, `tokens.md › Spacing`). Container margins 16–20 px; reading column 720 px maximum (*suggestion*).
- Layout adapts to available width, not device: narrow (< 900 px) uses tab bar + stacked cards; wide (≥ 900 px) uses sidebar + content pane (`layout.md › Adaptability`; 900 px is a *suggestion*).
- Safe areas respected on all sides (`layout.md › Guides and safe areas`).

### Type
- System font stack (`typography.md › Using system fonts`; SF is not embedded). On your Android phone this renders Roboto, which is correct.
- Apple's iOS type scale converted to rem so it grows with the browser text-size setting: Body 17/22, Headline 17/22 semibold, Title 1 28/34, Large Title 34/41, Footnote 13/18, Caption 12/16 (`typography.md › Specifications`, via `tokens.md`).
- Minimum 11 px text; no light or thin weights below Title size (`typography.md › Ensuring legibility`).
- **Finance detail:** all numbers use tabular figures (`font-variant-numeric: tabular-nums`) so columns of KES align (*suggestion*).
- Size-specific tracking: −0.02em on large titles, 0 on body (apple-motion §15; *skill suggestion*).

### Colour and contrast
All text pairs at 4.5:1 or more, computed:

| Token | Light | Dark | Contrast (computed) |
| --- | --- | --- | --- |
| `--accent` (ledger ink): text and fill | `#2f45c4` | text `#9aa8ff` · fill `#3a51d6` | ink on white **7.58:1**; on grouped grey **6.80:1**; white on fill **7.58:1** (light) / **6.31:1** (dark); ink text on black **9.42:1**, on dark cell **7.63:1** |
| `--balanced` (passed/balances only) | `#1f7a4d` | `#5fd39a` | on white **5.32:1**; on grouped **4.77:1**; dark on black **11.27:1**, on cell **9.13:1**; white on green fill **5.32:1** |
| Neutrals | Apple semantic tokens from the skill (`--label`, `--label-2`, `--bg-grouped`, `--separator` …) | same | as computed in `tokens.md` |

- One colour means one thing: ink = interactive and current; green = passed/balances; red (`--red-fill`) = failed/destructive only (`color.md`). Status is never shown by colour alone; it always has an icon and a word.
- Light and dark follow the system; there's no in-app appearance switch (`dark-mode.md › Best practices`).

### Controls and touch targets
- Every interactive element is at least 44 × 44 px (`accessibility.md › Mobility`, `buttons.md › Best practices`). On Android this also meets Material's 48 dp once padding is counted (*suggestion*: rows are 48 px).
- One or two prominent buttons per view, e.g. "Start Lesson" and "Take Exam"; labels start with a verb (`web-build.md`, `buttons.md`).

### Navigation
- Tab bar with 5 tabs, always visible, never disabled; it hides only under a full-screen modal such as an exam (`tab-bars.md › Best practices`). Tabs navigate, they don't act.
- Locked modules are **visible and explained, not disabled** (applying the same tab-bar principle to content: explain why something is unavailable).
- Sheets for short tasks: timer, journal entry, rubric scoring, unlock-anyway. One sheet at a time, with a grabber, swipe to dismiss and a Cancel (`sheets.md › Best practices`).
- The exam is a full-screen modal with an explicit Exit (with an "Exit without submitting?" confirmation, since that loses the attempt).

### Materials
- Glass (backdrop blur) **only** on the tab bar, sidebar and toolbar; never behind lesson text or cards (`materials.md › Liquid Glass`). With reduced transparency it becomes solid.

### Charts (Progress, lessons)
- One message per chart with a text headline ("You're 2.5 hours behind this week"), detail on demand, and accessibility labels for every value (`charting-data.md › Best practices`).

### Motion (apple-motion)
- Default spring: damping 1.0, response 0.35 s (no bounce) for navigation, sheets and progress. A slight bounce (damping 0.8) only after a flick, such as a flashcard swipe or a sheet throw.
- Press feedback on pointer-down (scale 0.97 + opacity) on every button and row.
- Everything you can drag (sheets, flashcards, explainer scrubber, variance-waterfall bars, driver-tree sliders) tracks 1:1 with your finger, keeps the grab offset, can be interrupted mid-flight, hands its velocity to the spring on release, and rubber-bands at the edges.
- Flashcard flick: momentum projection picks the grade (left = Again, right = Good) from where the flick is *going*, not where your finger stopped.
- Reduce motion: springs and slides become short cross-fades, and the explainer steps instead of animating (`motion.md › Best practices`: "make motion optional").
- **The one orchestrated moment:** when a module balances, its four checks tick in sequence and the ledger line draws a double underline, the accountant's mark for a closed total. It lasts under 1 second and is skipped under reduce motion.

### Accessibility
- WCAG AA contrast (above), full keyboard navigation with a visible 3 px focus ring, ARIA roles and labels on every control, charts with text summaries, captions on every explainer, transcripts for narration, and text that scales to 200% without breaking the layout.

---

## 8. Wireframes

**Today, narrow (phone)**
```
┌──────────────────────────────┐
│ Today              Wed 6 Jan │  Large title
│ ┌──────────────────────────┐ │
│ │ NEXT · 1.1 Expert Excel  │ │  card
│ │ Lesson 3: XLOOKUP        │ │
│ │ ~25 min      [ Start ▶ ] │ │  prominent button
│ └──────────────────────────┘ │
│ ┌─────────┐ ┌──────────────┐ │
│ │ ◔ 4.5/10│ │ 🔥 6-day     │ │  week ring · streak
│ │ hours   │ │ streak       │ │
│ └─────────┘ └──────────────┘ │
│ Milestone: Excel proof · 23d │
│ ── Daily habit (15 min) ──── │
│ [Read] [Mental maths] [Write]│  segmented control
│ 12 flashcards due        ›   │
│ Journal                  ›   │
│                              │
│ ╭──────────────────────────╮ │
│ │Today Path Practise Proj Prog│  floating glass tab bar
│ ╰──────────────────────────╯ │
└──────────────────────────────┘
```

**Lesson, wide (laptop)**
```
┌──────────┬──────────────────────────────────────────────┐
│ Today    │ 1.1 · Lesson 3 of 6          [Ask Claude] ⋯   │ toolbar (glass)
│ Path   ● │──────────────────────────────────────────────│
│ Practise │   In one sentence                             │
│ Projects │   Explain it simply                           │ 720 px column
│ Progress │   [ interactive illustration ]                │
│          │   Deep dive · Worked example (KES)            │
│          │   Common mistakes · In interviews             │
│          │   Watch (2 videos, timestamps)                │
│          │   Do it [Download starter .xlsx]              │
│          │   Key terms · [Print summary]                 │
│          │                       [ Mark Lesson Done ]    │
└──────────┴──────────────────────────────────────────────┘
```

---

## 9. Stage 2: scope and definition of done

- App shell: 5 tabs/sidebar, design tokens, spring engine, sheets, focus timer, dark mode, reduce motion and reduce transparency, PWA (installable, works offline).
- Data layer: IndexedDB stores, gating engine, FSRS scheduler, exam engine, export/import.
- Google sync: code complete and unit-tested with a mocked Google API. It's live-tested only on your laptop, because it needs your Google Cloud client ID, and setting that up is your step (SETUP.md).
- **Module 1.1 Expert Excel, complete:** 6 lessons with all 9 layers; 3 or more interactive illustrations; 1 animated explainer ("How XLOOKUP finds the row"); 40 or more questions; flashcards; Do-it task with a generated starter .xlsx with live formulas; mastery exam.
- Tests: node:test for scoring, gating, FSRS, merge/sync and calcs; Playwright for first run → lesson → exam → module balances → next unlocks; `check:content` passes.
- Delivered to you as: a live preview link you can open on your phone (published as a private page) and the full repo as a zip for your laptop.

## 10. Risks and how they're handled

| Risk | Handling |
| --- | --- |
| A video goes offline later | Each lesson works without its videos; dead links are flagged in Settings |
| Google sign-in isn't set up | The app is fully usable offline-only; sync is optional |
| Content volume (22 modules × 40+ questions) | Same template every module; `check:content` gates each module; phase summaries for your review |
| Accuracy of finance content | Numbers come from code; claims carry sources and dates; you review each phase |
