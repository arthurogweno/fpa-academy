---
title: Dynamic arrays and LET
minutes: 45
illustration: spill-range
caption: One formula, many answers. Change the threshold and the spilled list grows or shrinks by itself; the blue border shows the spill range.
---

## One sentence

Dynamic-array formulas return a whole list from one cell, so reports resize themselves when the data changes.

## Explain it simply

Old Excel formulas give one answer per cell. If you wanted a list of every kitchen, you typed it by hand, and when a new kitchen opened, your list was out of date.

Dynamic arrays change that. You type **one** formula, and Excel **spills** the results into as many cells below (or beside) as it needs:

- `=UNIQUE(Ledger[Kitchen])`: every kitchen, once each.
- `=SORT(UNIQUE(Ledger[Kitchen]))`: the same list in A–Z order.
- `=FILTER(Ledger, Ledger[Amount]>10000)`: every row over KES 10,000.

When a fifth kitchen appears in the ledger, the list grows by itself. To refer to the whole spilled list elsewhere, add `#` to the first cell: `B9#` means "everything that spilled from B9".

**LET** gives names to parts of a long formula, like writing your working on a scrap of paper: `=LET(food, SUMIFS(…, "Food"), total, SUM(…), food/total)`. It's easier to read and Excel calculates each part only once.

## Deep dive

**Spill errors.** `#SPILL!` means something is blocking the cells the formula needs. Clear them and it spills. Never put inputs below a spill range.

**FILTER is a lookup that returns every match.** `FILTER(array, include, [if_empty])`. Several conditions: multiply them for AND, `(Ledger[Kitchen]="Kayole")*(Ledger[Category]="Food")`, and add them for OR. Always give `if_empty` (e.g. `"None"`) so an empty result doesn't show `#CALC!`.

**Combine functions into reports.** `=SORT(FILTER(Ledger, Ledger[Category]="Food"), 5, -1)` lists food payments largest first. `=TAKE(…, 3)` keeps the top three. This replaces many manual pivots.

**Feed a spilled list into SUMIFS.** `=SUMIFS(Ledger[Amount], Ledger[Kitchen], B9#)` returns one total per kitchen, and it spills too. The kitchen list and the totals stay aligned automatically.

**SEQUENCE builds timelines.** `=EOMONTH(Start, SEQUENCE(1, 12, 0))` spills twelve month-end dates across a row: the date header for a 12-month forecast, from one formula.

**LET makes models auditable.** Name each step: `=LET(rev, Units*Price, cogs, rev*CogsPct, gp, rev-cogs, gp/rev)`. A reviewer can read the logic without tracing five cells. LAMBDA (a later module) turns a LET into your own reusable function.

**Compatibility.** Dynamic arrays need Microsoft 365 or Excel 2021 or later. On older Excel they show errors, and in Google Sheets most have equivalents (FILTER, SORT, UNIQUE work; `#` references don't). Check what your audience uses before you send a file.

## Worked example

From the January ledger:

1. `=UNIQUE(Ledger[Kitchen])` spills **{{int:uniqueKitchens}}** names: Kayole, Mukuru, Kibera, Ruiru. `=COUNTA(UNIQUE(Ledger[Kitchen]))` returns {{int:uniqueKitchens}}.
2. `=SORT(UNIQUE(Ledger[Kitchen]))` puts them in order: Kayole, Kibera, Mukuru, Ruiru.
3. `=FILTER(Ledger, Ledger[Amount]>10000, "None")` returns **{{int:over10k}}** rows. All of them are food payments, totalling {{kes:over10kTotal}}.
4. Largest food payment: `=MAX(FILTER(Ledger[Amount], Ledger[Category]="Food"))` = **{{kes:largestFood}}** (Kibera, 21 January).
5. Food share with LET:

```
=LET(
  food,  SUMIFS(Ledger[Amount], Ledger[Category], "Food"),
  total, SUM(Ledger[Amount]),
  food / total)
```

Result: **{{pct:foodShare}}** ({{kes:foodTotal}} out of {{kes:ledgerTotal}}).

## Common mistakes

- **Typing over a spill range**, which causes `#SPILL!` and breaks every formula that uses it.
- **Referencing `B9:B12` instead of `B9#`.** The fixed range doesn't grow when the list does.
- **No `if_empty` in FILTER**, so an empty month shows `#CALC!` in a board pack.
- **Sending dynamic-array files to someone on old Excel.** Paste values first, or check their version.
- **Nesting ten functions without LET**, so the formula is unreadable even to you a month later.

## In interviews

"How would you build a report that updates automatically when new categories appear?" Strong answer: *a spilled `SORT(UNIQUE(…))` list for the row labels, and SUMIFS pointing at the spill reference with `#`, so labels and totals grow together. Plus a check that the report total equals the source total.* Mentioning compatibility (who will open the file) shows judgement, not just technique.

## Do it

Starter workbook, tasks 4, 7 and 8: count the distinct kitchens, spill the sorted kitchen list into B9, and next to it spill food spend per kitchen using `B9#`. Then add a new ledger row for a fifth kitchen (e.g. "Thika", Food, 12,000) and watch both lists grow.

## Key terms

- **Dynamic array**: a formula that returns several values into neighbouring cells.
- **Spill range**: the cells a dynamic-array formula fills; shown with a blue border.
- **Spill reference (`#`)**: refers to an entire spill range, e.g. `B9#`.
- **FILTER**: returns every row that meets a condition.
- **LET**: names intermediate results inside one formula.
