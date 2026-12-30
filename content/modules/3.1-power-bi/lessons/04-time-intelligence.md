---
title: "Time intelligence"
minutes: 40
illustration: ytd
caption: Step through year-to-date and last-year measures month by month.
---

## One sentence

Time intelligence functions such as TOTALYTD and SAMEPERIODLASTYEAR shift or extend the dates in the filter context, which only works with a complete, marked date table.

## Explain it simply

FP&A packs are full of time comparisons: month, year to date, same period last year, growth. In Excel you build them with SUMIFS and date criteria. In Power BI they're one-line measures:

- `YTD actual = TOTALYTD([Actual], DimDate[Date])`
- `Last year = CALCULATE([Actual], SAMEPERIODLASTYEAR(DimDate[Date]))`
- `YoY % = DIVIDE([Actual] - [Last year], [Last year])`

Each one takes the dates in the current context (say, February 2028) and changes them: to 1 January–29 February 2028 for YTD, or to February 2027 for last year.

## Deep dive

**The date table rules.** One row per day, no gaps, a full year at each end, a true date column, marked as the date table, and related to each fact's date column. If last year isn't in the table, SAMEPERIODLASTYEAR returns blank.

**Fiscal years.** `TOTALYTD([Actual], DimDate[Date], "30/6")` ends the year on 30 June, for organisations with a July–June year. Add FiscalYear and FiscalMonth columns to the date table for slicing.

**DATEADD and PARALLELPERIOD.** `DATEADD(DimDate[Date], -1, MONTH)` gives last month; useful for month-on-month. PARALLELPERIOD returns whole periods.

**Compare like with like.** Year-to-date this year vs full year last year is a classic error. If March isn't closed, YTD vs last year's YTD should stop at the same day. A "last closed date" measure or a slicer fixes it.

**Monthly facts.** Our facts are monthly, dated the 1st. That works as long as each fact date exists in the date table. For daily facts, the same measures work unchanged.

## Worked example

Monthly actual for all four kitchens, KES '000: January **{{int:janAct}}**, February 7,240, March **{{int:marAct}}**.

- YTD at February: 6,970 + 7,240 = **{{int:ytdFeb}}**.
- YTD at March: **{{int:actQ1}}**.
- Q1 2027 (SAMEPERIODLASTYEAR): **{{int:lyQ1}}**.
- YoY growth: 21,490 ÷ 19,480 − 1 = **{{dec1:yoyPct}}%**.

Food spend grew about 10% while the budget assumed 21,000. The commentary question: how much is price (food inflation) and how much is volume (more meals)? That's module 2.3's bridge, fed by these measures.

## Common mistakes

- **No date table**, or one that misses last year.
- **Date table not marked**, or related on a text column.
- **Comparing partial YTD to a full prior year.**
- **Calendar year functions for a fiscal-year organisation.**

## In interviews

*"Build me YTD and prior-year YTD."* Say the date table first, then `TOTALYTD`, then `CALCULATE([YTD], SAMEPERIODLASTYEAR(...))`, then mention aligning to the last closed date. Most candidates forget the last part.

## Do it

Add YTD actual, Last year and YoY % to your model. Put them in a matrix by month. February's YTD should be {{int:ytdFeb}}; Q1 YoY {{dec1:yoyPct}}%.

## Key terms

- **Date table**: a table with one row per day, marked for time intelligence.
- **TOTALYTD**: total from the start of the year to the last date in context.
- **SAMEPERIODLASTYEAR**: the same dates one year earlier.
- **DATEADD**: shifts dates by a number of days, months, quarters or years.
- **Fiscal year end**: the optional year-end argument in YTD functions.
