---
title: FAST rules for formulas and rows
minutes: 45
illustration: row-consistency
caption: Step through a row with one inconsistent formula. It looks right on screen, ignores the input, and quietly costs KES 20,000.
---

## One sentence

Write each calculation once per row, keep formulas short and free of typed numbers, and make every row do one job the same way in every column, so a reviewer can check one cell and trust the whole row.

## Explain it simply

If you check one month of a row and every other month uses the same formula, you've checked the whole row. That's the power of **consistency**. If even one month is different, you'd have to check every cell, and nobody does.

A few rules make models reviewable:

- **One formula per row**, copied across. No special cases hidden in March.
- **No typed numbers in formulas.** `=C2*25` hides the price. `=C2*Price` shows it.
- **Short formulas.** If a formula needs a scroll bar, split it into helper rows. A reviewer should understand it at a glance.
- **One job per row.** "Meals", then "Revenue", then "Food cost" — not "Revenue less food less a bit of overhead" in one cell.
- **Positive numbers and clear signs.** Decide whether costs are shown as positive or negative and stick to it; label it.

## Deep dive

**Why consistency beats cleverness.** Nested IFs and giant array formulas impress nobody in a review meeting. FAST and the ICAEW Code both push towards formulas a colleague can read aloud. Use helper rows: they cost nothing and let each step be checked.

**Ways to find inconsistent formulas fast.**

- `Ctrl+\` (select row differences) or **Go To Special → Row differences**.
- **Show Formulas** (Ctrl plus the grave-accent key, left of 1) and scan a row visually.
- `=FORMULATEXT(D2)` next to the row, or `=ISFORMULA()` to spot typed-over cells.
- Excel's error-checking flag ("inconsistent formula") — but don't rely on it alone.

**Hard-codes are the most common serious error.** A hard-code is a typed number where a formula or link should be. It's invisible on screen. FAST-style models allow numbers only on input sheets; everywhere else, every cell is a formula.

**Ranges that stop short.** A total `=SUM(C6:G6)` over six months (C to H) silently drops June. Use whole-row-band ranges that include the total column's neighbour, Tables, or a check: *total = sum of months*.

**Flows and balances.** FAST distinguishes flows (things that happen in a period, like revenue) from balances (things at a date, like cash). Balances are built as **corkscrews**: opening balance + flows in − flows out = closing balance; next period's opening = this period's closing. You'll use this constantly in module 2.4.

**Names: help or hindrance?** Named ranges like `Price` make formulas readable, but too many names, or names pointing to the wrong place, hide logic. A short list of well-documented names for key inputs is a good balance.

## Worked example

The messy Kayole model's **Meals** row: January to June should all be *school days × 4,200*. February reads `=20*4000`.

- Correct February meals: 20 × 4,200 = 84,000. The model shows 80,000.
- Each meal earns KES 25 − KES 20 = **KES {{int:contributionPerMeal}}** of contribution.
- Missing contribution: 4,000 meals × KES 5 = **{{kes:errFebContribution}}**.

The same model's May overheads were typed as 530,000 instead of 350,000 (digits transposed): surplus understated by **{{kes:errMayOverhead}}**. And the total row sums C:G instead of C:H, dropping June's surplus of **{{kes:totalRowShortBy}}**.

Together, the messy model shows a six-month surplus of **{{kes:messyTotalSurplus}}**. The truth is **{{kes:totalSurplus}}**. Three small, invisible errors turned a surplus into a deficit. Each would have been caught in seconds by row-consistency rules and one check.

## Common mistakes

- **Special-casing one month** inside a formula instead of using an input row (e.g. a holiday flag).
- **Typing over a formula** to "fix" a number before a meeting.
- **Mega-formulas** that only their author can read.
- **SUM ranges that stop one column short** or miss the newest row.
- **Mixing signs**: costs positive in one block and negative in another.

## In interviews

Some interviews hand you a flawed model and ask: *"Find the errors in 15 minutes."* Work systematically: show formulas, check each row for consistency, look for hard-codes and short ranges, then check totals. Narrate your method; the process impresses more than the count.

## Do it

On the **Your rebuild** sheet, build the six-month budget with one formula per row, copied across, every assumption linked from **Inputs**. Then use `Ctrl+\` on the **Messy model** sheet to find the inconsistent February cell, and record all three planted errors and their cost in your journal.

## Key terms

- **Consistent formula**: the same formula across a row, adjusted only by relative references.
- **Hard-code**: a typed number where a formula or link should be.
- **Helper row**: an extra row that breaks a long calculation into readable steps.
- **Corkscrew**: opening balance + inflows − outflows = closing balance, linked period to period.
- **Row differences**: Excel's tool (Ctrl+\) for finding cells that differ from the rest of a row.
