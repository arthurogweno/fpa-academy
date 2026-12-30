---
title: "DAX measures and CALCULATE"
minutes: 50
illustration: filter-context
caption: Step through how the same measure gives different answers in different cells, and how CALCULATE changes the filters.
---

## One sentence

A DAX measure is a formula evaluated in whatever filter context it sits in, and CALCULATE lets you change that context on purpose.

## Explain it simply

In Excel, a formula lives in a cell and points at fixed ranges. In Power BI, a **measure** has no fixed answer:

`Actual = SUM(FactActual[Food spend])`

Put it on a card with no filters: **{{int:actQ1}}**. Put it in a table with a row per kitchen: each row shows that kitchen's number, because each row **filters** the facts to one kitchen. That set of filters is the **filter context**.

**CALCULATE** is how you change the filter context:

- `Nairobi actual = CALCULATE([Actual], DimKitchen[County] = "Nairobi")` → **{{int:nairobiQ1}}**, whatever row it's in.
- `All kitchens = CALCULATE([Actual], ALL(DimKitchen))` → the grand total in every row, so you can compute shares.

## Deep dive

**Build measures on measures.**

- `Budget = SUM(FactBudget[Budget])`
- `Variance = [Budget] - [Actual]` (positive = under budget for a cost)
- `Variance % = DIVIDE([Actual] - [Budget], [Budget])`
- `Share of total = DIVIDE([Actual], CALCULATE([Actual], ALL(DimKitchen)))`

Writing [Actual] once and reusing it means one place to fix if the definition changes.

**DIVIDE, not "/".** `DIVIDE(a, b)` returns blank when b is zero instead of an error. Shares and percentages should always use it.

**How CALCULATE works.** It takes the current filter context, applies each filter argument (replacing any existing filter on that column), then evaluates the expression. `ALL(DimKitchen)` removes kitchen filters; `ALLEXCEPT` and `REMOVEFILTERS` are relatives.

**Row context vs filter context.** Iterators like `SUMX(FactActual, [Qty] * [Price])` walk row by row (row context). A measure called inside a row context needs CALCULATE (often implicit) to turn the row into a filter. This is the idea most people find hardest; the SQLBI videos below make it visual.

**Totals aren't sums of rows.** A measure's total row is computed in the total's own context. For a ratio, the total is the overall ratio, not the sum of the rows' ratios. That's correct, and it surprises people.

## Worked example

Q1 2028, KES '000:

- Actual **{{int:actQ1}}**, Budget **{{int:budQ1}}**.
- Variance = 21,000 − 21,490 = **{{int:varQ1}}** (over budget).
- Variance % = 490 ÷ 21,000 = **{{dec1:varPctQ1}}%** over.
- Mukuru: actual **{{int:mukuruQ1}}**, variance **{{int:mukuruVar}}**. Kayole variance **{{int:kayoleVar}}**. Together they explain 350 of the 490.
- Mukuru share = 6,490 ÷ 21,490 = **{{dec1:mukuruShare}}%**.

## Common mistakes

- **Calculated columns where a measure belongs.**
- **"/" instead of DIVIDE**, so a kitchen with no budget shows an error.
- **Hard-coding numbers** in measures ("= [Actual] / 21000").
- **Summing a ratio column** and expecting the right total.
- **Implicit measures** (dragging a numeric column and letting Power BI sum it): fine for exploring, but write explicit measures for anything you publish.

## In interviews

*"What does CALCULATE do?"* "It evaluates an expression in a modified filter context. Its filter arguments replace existing filters on those columns; ALL removes them." Then give the share-of-total example. That one sentence and example separates people who've used DAX from people who've watched a video.

## Do it

In your model, write Actual, Budget, Variance, Variance %, Nairobi actual and Mukuru share. Put them in a table by kitchen and on cards. Check the cards against the Answers sheet.

## Key terms

- **Measure**: a DAX formula evaluated at query time.
- **Filter context**: the filters in force for a cell (rows, columns, slicers).
- **CALCULATE**: evaluates an expression in a changed filter context.
- **ALL**: removes filters from a table or column.
- **DIVIDE**: safe division that returns blank on zero.
