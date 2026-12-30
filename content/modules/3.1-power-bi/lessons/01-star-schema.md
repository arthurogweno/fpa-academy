---
title: "Star schema: facts and dimensions"
minutes: 40
illustration: star
caption: Step through how a model is built from fact tables in the middle and dimension tables around them.
---

## One sentence

A star schema keeps the numbers (facts) in long, narrow tables and the words you slice them by (dimensions) in short lookup tables, so one filter on a dimension flows to every fact.

## Explain it simply

Picture your monthly management pack. Every number in it is an **amount** (food spend, budget, meals) described by **words** (which kitchen, which county, which month).

Power BI works best when you split those apart:

- **Fact tables** hold the amounts, one row per event or per period. FactActual has one row for each kitchen in each month: 4 kitchens × 3 months = {{int:factRows}} rows.
- **Dimension tables** hold the descriptions, one row per thing. DimKitchen has four rows: Kayole, Mukuru and Kibera in Nairobi, and Ruiru in Kiambu.
- Each fact row carries a **key** (KitchenKey 1–4) that points to its dimension row.

Draw it and the facts sit in the middle with the dimensions around them, like a star.

## Deep dive

**Why not one big flat table?** A flat export (kitchen name, county, month, actual, budget all on one row) works for a pivot table but breaks in Power BI as soon as you have two facts at different grains. Budget might be monthly by kitchen while actuals are daily by transaction. A star lets each fact keep its own grain and still share the same dimensions.

**Grain.** The grain is what one row of a fact means: "one kitchen, one month". Decide it first and write it down. Mixing grains in one table (some rows monthly, some quarterly) causes double counting.

**Shared (conformed) dimensions.** DimKitchen and DimDate connect to FactActual, FactBudget and FactLastYear. So a single slicer on County filters all three at once, and an actual-vs-budget visual works without any lookups.

**The date table.** Power BI's time intelligence (lesson 4) needs a separate table with one row per day, no gaps, covering every year in the facts, and marked as the date table. Build it once with `CALENDAR` or in Power Query and reuse it.

**Snowflakes.** If DimKitchen pointed to a separate DimCounty table, that would be a snowflake. It works, but flattening county into DimKitchen is simpler and faster. Keep dimensions flat unless you have a good reason.

## Worked example

Q1 2028 food spend, KES '000:

- FactActual total: **{{int:actQ1}}**. FactBudget: **{{int:budQ1}}**. FactLastYear (Q1 2027): **{{int:lyQ1}}**.
- Slice by County = Nairobi: actual **{{int:nairobiQ1}}**. Kiambu (Ruiru only): **{{int:kiambuQ1}}**.
- Both numbers come from the same measure. Only the filter from DimKitchen changes.

Had the county been typed into each fact table instead, you would need three slicers, or a merged table, and one typo ("Nairob") would silently drop rows.

## Common mistakes

- **One giant flat table** with everything in it. It's slow, it duplicates text, and two facts can't share it.
- **No date table**, relying on Power BI's automatic date hierarchy. Time intelligence then breaks or gives odd results.
- **Fact tables at mixed grains**, which double count.
- **Keys that don't match**: a fact row with KitchenKey 5 and no kitchen 5 in the dimension shows up as "(Blank)".

## In interviews

*"How would you model actuals, budget and forecast in Power BI?"* Answer with the star: three fact tables at their own grains, shared Kitchen, Account and Date dimensions, one-to-many relationships, and measures that compare them. Mentioning grain and a marked date table signals real experience.

## Do it

Open the starter workbook. Name the grain of each fact sheet, and sketch the star on paper: which tables are facts, which are dimensions, and which key links them. You build it in Power BI in lesson 2.

## Key terms

- **Fact table**: amounts at a stated grain, with keys to dimensions.
- **Dimension table**: one row per thing, with descriptive columns.
- **Grain**: what one row of a fact table means.
- **Key**: the column that links a fact row to a dimension row.
- **Star schema**: facts in the middle, dimensions around them, one relationship each.
