---
title: Conditional totals with SUMIFS and PivotTables
minutes: 45
illustration: sumifs-filter
caption: Choose a kitchen and a category. Rows that meet every condition light up and add into the total; the rest are skipped.
---

## One sentence

SUMIFS adds up only the rows that meet every condition you set, and it's the formula behind almost every management report.

## Explain it simply

Picture a pile of petty-cash receipts. Your manager asks: "How much did Kayole spend on food in January?" You'd go through the pile and keep only receipts that are (1) from Kayole **and** (2) for food, then add them up.

`=SUMIFS(sum_range, criteria_range1, criteria1, criteria_range2, criteria2, …)` does exactly that:

- **sum_range**: the amounts to add.
- Then pairs of **where to check** and **what to check for**: the Kitchen column must equal "Kayole", the Category column must equal "Food".

`COUNTIFS` counts the matching rows instead of adding them. `AVERAGEIFS`, `MAXIFS` and `MINIFS` work the same way.

A **PivotTable** answers the same questions by dragging fields around instead of writing formulas: Kitchen in rows, Category in columns, Amount as values. It's great for exploring. SUMIFS is better for reports that must look the same every month.

## Deep dive

**Every condition is AND.** All pairs must be true for a row to count. For OR (Kayole *or* Kibera), add two SUMIFS together, or give one criterion an array: `=SUM(SUMIFS(Amount, Kitchen, {"Kayole","Kibera"}))`.

**Operators go in quotes and join with &.** Over 10,000: `">10000"`. Over a threshold in cell H1: `">"&H1`. Dates between two input cells: `Date, ">="&H2, Date, "<="&H3`. This is how you build period-to-date reports that update when you change one date.

**Build the report grid once.** Put kitchens down the rows and categories across the columns, then write one SUMIFS with **mixed references**: `=SUMIFS(Ledger[Amount], Ledger[Kitchen], $A2, Ledger[Category], B$1)`. Copy it across the whole grid. That's lesson 1 and lesson 3 working together, and it's exactly how a budget-vs-actual report is built.

**Always reconcile.** The grid's grand total must equal the ledger total. If it doesn't, a row has a kitchen or category that isn't in your grid (often a typo such as "Kayole " with a space). Put that check next to the report (lesson 6).

**PivotTables: know their traps.** They don't refresh by themselves (right-click → Refresh), and the source range must include new rows (use a Table as the source). `GETPIVOTDATA` formulas pull numbers out of a pivot. Use them knowingly, or turn the feature off.

## Worked example

The January ledger has {{int:ledgerRows}} payments across four kitchens, totalling **{{kes:ledgerTotal}}**.

1. Kayole's food spend: `=SUMIFS(Ledger[Amount], Ledger[Kitchen], "Kayole", Ledger[Category], "Food")`. Two Kayole food payments qualify: 18,450 and 17,600, so **{{kes:kayoleFood}}**.
2. Kibera's food spend, same formula with "Kibera": 21,300 + 22,100 = **{{kes:kiberaFood}}**.
3. Food across all kitchens: `=SUMIFS(Ledger[Amount], Ledger[Category], "Food")` = **{{kes:foodTotal}}**, which is **{{pct:foodShare}}** of all spend.
4. Payments over KES 10,000: `=COUNTIFS(Ledger[Amount], ">10000")` = **{{int:over10k}}**, and they add up to **{{kes:over10kTotal}}**: exactly the food total. Every food payment is above 10,000 and nothing else is. Spotting a pattern like that is the kind of insight managers remember.
5. First half of January (on or before 15 Jan): `=SUMIFS(Ledger[Amount], Ledger[Date], "<="&DATE(2027,1,15))` = **{{kes:firstHalfTotal}}**.

Kitchen totals: Kayole {{kes:kayoleTotal}}, Mukuru {{kes:mukuruTotal}}, Kibera {{kes:kiberaTotal}}, Ruiru {{kes:ruiruTotal}}. Add them and you get {{kes:ledgerTotal}}, so the report reconciles.

## Common mistakes

- **Ranges of different sizes.** `SUMIFS(E2:E17, C2:C16, …)` returns `#VALUE!`. Tables prevent this.
- **The old SUMIF argument order.** `SUMIF(range, criteria, sum_range)` puts the sum range *last*. SUMIFS puts it *first*. Mixing them up gives wrong answers, not errors.
- **Criteria without quotes or `&`.** `>10000` without quotes is a syntax error; `">H1"` compares with the *text* "H1" instead of the cell.
- **Not reconciling the report to the ledger**, so typos and new categories fall out silently.
- **Stale PivotTables.** Numbers that don't change after the data changes.

## In interviews

A common live test: "Here's a transaction list. Build a summary of spend by region and month." The examiner checks for one consistent SUMIFS with mixed references, date criteria built from input cells, and a check that the summary total equals the raw total. Say the check out loud, because it shows controller-level discipline.

## Do it

In the starter workbook, tasks 2 and 5: Kayole's food spend with SUMIFS, and the count of payments over KES 10,000 with COUNTIFS. Then build a kitchen × category grid with **one** formula copied across, and add a cell that checks the grid total equals the ledger total.

## Key terms

- **SUMIFS**: adds values from rows that meet every condition.
- **COUNTIFS**: counts rows that meet every condition.
- **Criteria range**: the column a condition is tested against.
- **Criteria**: the test itself, e.g. `"Food"` or `">"&H1`.
- **PivotTable**: a drag-and-drop summary of a table; it must be refreshed when the data changes.
