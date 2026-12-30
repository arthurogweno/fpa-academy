---
title: Variance basics and the flexed budget
minutes: 45
illustration: flex
caption: Change the actual meals and the actual cost per meal. The static variance mixes volume with cost control; the flexed variance isolates how well the kitchen controlled cost.
---

## One sentence

A variance is the difference between actual and plan, labelled favourable or adverse by its effect on profit, and comparing actual costs with a budget flexed to the actual volume separates "we did more" from "we spent more per unit".

## Explain it simply

The budget said Kayole would serve 80,000 standard plates in February at KES 24.89 each: **KES 1,991,200** of food and gas. Actual cost was **KES 1,969,920**. The cost came in KES 21,280 *under* budget. Good news?

No. The kitchen served only 76,000 plates. For 76,000 plates the budget would have allowed 76,000 × 24.89 = **KES 1,891,640**. Actual spending was KES 78,280 *more* than that. Cost per plate went up from KES 24.89 to KES 25.92.

The first comparison (the **static budget**) mixed two things: fewer meals (which lowers cost) and higher cost per meal (which raises it). The second comparison (the **flexed budget**) holds volume at the actual level, so what's left is cost control.

## Deep dive

**Sign conventions.** Say *favourable* (F) or *adverse* (A), meaning better or worse for profit. A revenue variance is favourable when actual is above budget; a cost variance is favourable when actual is below budget. In spreadsheets, a common convention is "+ = good for profit", which this module uses. State your convention on the report.

**Static vs flexed.**

- *Static budget variance* = budget − actual, at budgeted volume. Easy, and misleading for variable costs.
- *Flexed budget* = budgeted cost per unit × actual volume. The flexed variance shows efficiency and price; the difference between the static and flexed budgets is the volume effect.

Flex only what is variable. Fixed costs stay at budget whatever the volume.

**Materiality.** Don't explain every shilling. Set thresholds (for example, more than 5% *and* more than KES 50,000) and explain the variances that cross them. Small variances that recur every month in the same direction are worth explaining too: they're a trend.

**Actual vs budget vs forecast vs last year.** Each comparison answers a different question: performance against the commitment (budget), against the latest expectation (forecast), and against history (last year). Pick the one your reader needs; don't drown them in all three.

**Timing vs permanent.** Some variances reverse next month (an invoice booked late); some don't (a price rise). Always say which. Accrual errors are the most common timing variances (module 1.2).

## Worked example

Kayole's standard plate, February 2028:

- Static budget: 80,000 × KES {{num:budStdCost}} = KES 1,991,200.
- Actual: 76,000 × KES {{num:actStdCost}} = KES 1,969,920.
- **Static variance: +21,280 (F)**. Looks like good cost control.
- Flexed budget: 76,000 × KES {{num:budStdCost}} = KES 1,891,640.
- **Flexed variance: {{kes:stdRate}} (A)**: KES 1.03 more per plate.
- Volume part: 4,000 fewer plates × KES 24.89 = +99,560, which hid the overspend.

Across both plates, the static food-cost variance is {{kes:staticFoodVar}}; flexed to actual meals it's {{kes:flexFoodVar}}. The difference, {{kes:volumeInFoodCost}}, is simply because more meals were served in total. Only the flexed figure tells the kitchen manager something about her cost control.

## Common mistakes

- **Reporting static variances on variable costs**, so volume swings look like good or bad management.
- **Unclear signs**: a "−50,000" that could be good or bad.
- **Flexing fixed costs**, which don't change with volume.
- **Explaining everything**, so the important variance is lost.
- **Not saying whether a variance is timing or permanent.**

## In interviews

*"Costs came in under budget. Is that good?"* Ask about volume first. Then explain the flexed budget: compare actual cost with what the budget would have allowed for the actual volume. Interviewers use this question to see whether you think about drivers or just subtract.

## Do it

Download the starter workbook. On a new sheet, compute the static and flexed variances for both plates' variable costs, using the **Data** sheet. Check your flexed variance against {{kes:flexFoodVar}}.

## Key terms

- **Variance**: actual minus plan (or plan minus actual), labelled by its effect on profit.
- **Favourable / adverse**: better / worse for profit than plan.
- **Static budget**: the budget at the originally planned volume.
- **Flexed budget**: budgeted rates applied to actual volume.
- **Materiality threshold**: the size above which a variance must be explained.
