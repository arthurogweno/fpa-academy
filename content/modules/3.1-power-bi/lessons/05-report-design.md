---
title: "Report design that answers a question"
minutes: 35
illustration: report
caption: Step through a one-page layout from the question to the detail.
---

## One sentence

A good report page answers one stated question, with the answer at the top-left, the trend and the breakdown in the middle, and detail only for those who want it.

## Explain it simply

Managers give a report about five seconds. In that time they should know: are we OK, and if not, where?

A layout that works:

1. **Title that states the answer**: "Q1 food spend 2.3% over budget; Mukuru and Kayole drive 71% of it."
2. **KPI cards** across the top: actual, budget, variance %, growth on last year.
3. **Trend**: actual vs budget by month.
4. **Breakdown**: variance by kitchen, sorted.
5. **Detail**: a table, or a drill-through page.

People read in a Z: top-left first, bottom-right last. Put the most important thing where the eye lands first.

## Deep dive

**One page, one question.** Microsoft's own guidance is to avoid combining subjects or opposing objectives on one page. A page that tries to answer budget, headcount and procurement answers none.

**Colour carries meaning.** Grey for normal, one accent colour (say, red) for "needs attention". If everything is coloured, nothing stands out. Keep the same colours across every page.

**Charts that fit the job.**

- Trend over time: columns or line.
- Ranking: horizontal bars, sorted, starting at zero.
- Part of whole: a stacked bar; avoid pies with more than three slices.
- Exact values: a table, used sparingly.

**Interaction.** Slicers for kitchen and month; cross-filtering on by default; tooltips for extra detail instead of extra visuals; drill-through to a kitchen page.

**Performance and trust.** Fewer visuals load faster. Add a "data as at" card and a source note. Show a reconciliation to the ledger somewhere (module 1.4's checks idea), even on a hidden page.

## Worked example

Page title: *"Q1 2028 food spend {{int:actQ1}}k vs {{int:budQ1}}k budget: {{dec1:varPctQ1}}% over, +{{dec1:yoyPct}}% on last year."*

- Cards: 21,490 · 21,000 · +2.3% · +10.3%.
- Trend: actual above the 7,000 monthly budget in January (6,970 is the exception, just under), February and March.
- Breakdown: Mukuru **{{int:mukuruVar}}**, Kayole **{{int:kayoleVar}}**, Kibera −100, Ruiru −40.
- Action line under the title: "Mukuru menu costing review with procurement by 15 April."

## Common mistakes

- **Titles that describe the chart** ("Food spend by kitchen") instead of the finding.
- **Too many visuals**, too many colours, 3-D effects.
- **Unsorted bars.**
- **No date or source**, so nobody trusts it.
- **Building for yourself**, not the reader.

## In interviews

Bring one dashboard you built (anonymised) and walk through it in two minutes: the question, the answer, one decision it changed. That beats any list of visuals you know.

## Do it

Finish the one-page dashboard from the exercise. Show it to one person without explaining it. Ask them what it says. If they can't tell you in five seconds, fix the title and the layout.

## Key terms

- **KPI card**: a single big number with its comparison.
- **Z-pattern**: the order people scan a page.
- **Drill-through**: a click-through page filtered to one item.
- **Accent colour**: the one colour used to flag what needs attention.
- **Action title**: a title that states the finding.
