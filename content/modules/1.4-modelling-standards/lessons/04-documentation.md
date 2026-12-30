---
title: Documentation, review and version control
minutes: 35
illustration: version-flow
caption: "Step through how a model moves from draft to issued: naming, review, change log, cover page and protection."
---

## One sentence

A model isn't finished until someone else can pick it up, understand what it's for, see what changed and why, and know which version is the real one.

## Explain it simply

Imagine you're on leave and your manager opens your budget model. Can she tell:

- what the model is for, and who owns it?
- which file is the latest?
- what changed since the version she saw last week, and why the surplus moved?
- which cells she's allowed to change?

If the answer to any of these is "no", the model is a risk, however good the formulas are. Documentation and version control are how you make your work **survive without you**.

## Deep dive

**The cover page.** Keep it short: purpose and scope, owner and reviewer, status (draft / reviewed / issued), version and date, how to use it (which sheet holds inputs, which holds outputs), key assumptions and known limitations, and the master check.

**File naming.** Pick a rule and stick to it: `Entity_Model_Period_vX.Y_Initials.xlsx`, e.g. `Kayole_Budget_2027_v0.3_AO.xlsx`. Minor versions (0.1, 0.2) for drafts; major (1.0) when issued. Never "final", "final2" or "use this one". Store files in one shared folder with an `Archive` subfolder for superseded versions.

**The change log.** One row per change: date, version, who, what changed, why, and the effect on the headline output (e.g. "surplus +180,000: May overheads corrected from 530,000 to 350,000"). This turns "why did the number move?" from an hour's detective work into a ten-second read.

**Peer review.** Before a model is issued, a colleague reviews it with a checklist: inputs sourced and labelled; rows consistent; no hard-codes; checks all OK; outputs sensible; cover page and log up to date. Reviews catch what self-checks miss because the reviewer doesn't know what you *meant* to do.

**Protection.** Lock calculation and output sheets so users can change only input cells. It's not about security (Excel protection is easily removed); it's about preventing accidents.

**Beyond Excel.** Google Sheets and Excel on OneDrive/SharePoint keep version history automatically; use it, but don't rely on it as your change log, because it records *what* changed, not *why*. Teams that model in code (Python, R) use Git for version control; you'll meet it if you go further into automation.

**The ICAEW Financial Modelling Code** covers documentation and review in its later sections, and is free to download. Read it once; it's short.

## Worked example

Your Kayole rebuild, issued properly:

- **File**: `Kayole_Budget_2027H1_v1.0_AO.xlsx`.
- **Cover**: "Six-month budget for the Kayole kitchen (Jan–Jun 2027) to support the term 1 and 2 funding request. Owner: Arthur. Reviewer: Financial Controller. Status: issued. Master check: OK."
- **Change log**:
  - v0.1 — rebuilt from received file in FAST structure.
  - v0.2 — Feb meals linked to input (was typed 4,000): surplus +{{kes:errFebContribution}}.
  - v0.3 — May overheads corrected (530,000 → 350,000): surplus +{{kes:errMayOverhead}}.
  - v0.4 — total row extended to June: surplus +{{kes:totalRowShortBy}}.
  - v1.0 — reviewed and issued. Six-month surplus {{kes:totalSurplus}}.

Anyone can now see how {{kes:messyTotalSurplus}} became {{kes:totalSurplus}}, and why.

## Common mistakes

- **"Final_v2_REAL.xlsx"**: no naming rule, so nobody knows which file is current.
- **Changes without a log**, so numbers move and nobody can explain why.
- **No cover page**: the next user can't tell inputs from outputs.
- **Skipping peer review** under deadline pressure, which is exactly when errors happen.
- **Emailing copies** instead of sharing one file location, so versions multiply.

## In interviews

*"Tell me about a time a number you reported was wrong."* Have a real, honest story: what happened, how you found it, how you fixed and communicated it, and what control you added (a check, a log, a review step) so it couldn't happen again. Interviewers are testing judgement and ownership, not perfection.

## Do it

Add a **Cover** sheet and a **Change log** sheet to your rebuilt Kayole model, name the file by the rule above, and log the three fixes with their effect on the surplus. Then ask a colleague (or an AI reviewer) to review it with the checklist in this lesson. That review is part of this module's proof of mastery.

## Key terms

- **Cover page**: a model's first sheet: purpose, owner, status, how to use it, limitations.
- **Change log**: a record of each change, why it was made and its effect.
- **Version control**: rules and tools for knowing which version is current and how it got there.
- **Peer review**: a colleague checking a model against a checklist before it's issued.
- **Sheet protection**: locking cells so users can change only inputs.
