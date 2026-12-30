---
title: Checks and error-proofing
minutes: 40
illustration: error-cost
caption: Set the three planted errors. Watch the surplus the model shows drift from the truth, and the gap that a single check cell would have flagged.
---

## One sentence

Checks are formulas that test whether a model's numbers agree with each other or with known facts, rolled up into one master flag, so errors announce themselves instead of waiting to be found by your Financial Controller.

## Explain it simply

A good cook tastes before serving. A good model checks itself before anyone reads it.

A check is just a formula that should be zero (or TRUE) when everything is right:

- Does the total equal the sum of its parts?
- Does the balance sheet balance?
- Does the cash flow's closing cash equal the balance sheet cash?
- Do the kitchen totals add up to the company total?

Put each check next to what it tests, then add them all up into **one master check** that sits at the top of your output page. If the master check says "OK", you can present with confidence. If it doesn't, you know before anyone else does.

## Deep dive

**Types of checks.**

- **Integrity checks**: internal consistency. Total vs sum of months; balance sheet balances; sub-totals add to totals.
- **Reconciliation checks**: the model agrees with an outside source. Revenue in the model equals revenue in Sage for actual months; headcount equals the HR list.
- **Reasonableness checks (flags)**: not errors, but warnings. A negative stock balance, a margin above 60%, a month with zero meals during term time.

**Build them well.**

- Use a tolerance for rounding: `=ABS(total − SUM(months)) < 0.5` rather than `=total = SUM(months)`, which can fail on tiny floating-point differences.
- Sum the checks: `=SUM(check range)=0` or `=AND(check range)` on a single master cell.
- Show the master check on every output page and in the file's first screen.
- Use conditional formatting: green when OK, red when not.

**Error-proof the inputs.** Data validation limits inputs to sensible ranges (meals per day between 0 and 10,000; a dropdown for kitchen names). It prevents errors rather than catching them.

**Self-review routine before sending any model:**

1. Master check is OK.
2. Change one key input by a big amount and see whether the outputs move the way you'd expect (a "stress test").
3. Trace precedents (`Ctrl+[`) on the headline output to its inputs.
4. Read the output as the recipient would: does every number make sense?

**Why this is a career skill.** Your Financial Controller remembers the analyst whose numbers never need correcting. Checks are how you become that person, especially under deadline pressure.

## Worked example

The messy Kayole model reports a six-month surplus of **{{kes:messyTotalSurplus}}**. One check would have caught it: *total surplus = sum of monthly surpluses*. With the total row stopping at May, that check alone shows a gap of {{kes:totalRowShortBy}}.

A reconciliation check catches the rest: comparing modelled meals with the kitchen's attendance roll shows February 4,000 meals short, which is {{kes:errFebContribution}} of contribution. A reasonableness flag (*overheads more than 20% above the monthly average*) catches May's {{kes:errMayOverhead}} typo.

Total gap between what the model showed and the truth: **{{kes:checkGap}}**. All three checks take less than ten minutes to build.

## Common mistakes

- **Checks that are always TRUE** because they compare a cell with itself.
- **No tolerance**, so rounding makes checks fail and people start ignoring them.
- **Checks hidden at the bottom of a calculation sheet** where nobody looks.
- **Turning a check off** to get a model out the door.
- **No reconciliation to source systems**, so the model is consistent but wrong.

## In interviews

*"How do you make sure your numbers are right before sending them?"* Give your routine: integrity checks rolled into a master flag, reconciliation to the source system, a stress test of key inputs, and a read-through as the recipient. Mention a real example from your Sage or Lotus reconciliation work: interviewers love evidence.

## Do it

On **Your rebuild**, finish the checks block: total surplus correct, and total = sum of months, rolled up to **All checks**. Add one reasonableness flag (e.g. a month whose overheads differ from the input) with conditional formatting. Then add the same three checks to a real workbook you use at work.

## Key terms

- **Integrity check**: tests that a model's own numbers agree with each other.
- **Reconciliation check**: tests that the model agrees with an outside source.
- **Reasonableness flag**: warns when a value looks unusual, without proving it's wrong.
- **Master check**: one cell that summarises every check in the model.
- **Data validation**: rules that limit what can be entered in an input cell.
