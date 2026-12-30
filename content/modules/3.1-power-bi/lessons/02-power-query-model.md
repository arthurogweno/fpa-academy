---
title: "Power Query, relationships and the model"
minutes: 45
illustration: relationships
caption: Follow data from source to model, then see how a filter flows along a one-to-many relationship.
---

## One sentence

Power Query cleans each source with recorded steps, and relationships join the cleaned tables so that filters flow from dimensions to facts.

## Explain it simply

Building a Power BI model has three stages:

1. **Get data**: Excel, CSV, a SQL database, a SharePoint folder.
2. **Transform in Power Query**: the same editor you used in module 1.5. Remove junk rows, set types, unpivot months, trim text. Every step is recorded and reruns on refresh.
3. **Model**: load the clean tables and draw relationships between them.

A **relationship** says "this column in table A matches that column in table B". In a star, it's almost always **one-to-many**: one kitchen in DimKitchen, many rows in FactActual.

**Filters flow downhill**, from the one side to the many side. Select Nairobi on DimKitchen, and FactActual keeps only rows whose KitchenKey belongs to a Nairobi kitchen: 9 of 12.

## Deep dive

**Do the cleaning upstream.** Rule of thumb: clean as far upstream as you can (in the source, then Power Query), and calculate as far downstream as you need (in measures). Never fix a number by hand inside a visual.

**Data types matter.** A KitchenKey stored as text in one table and as a whole number in the other won't relate. Amounts stored as text won't sum. Set types in Power Query as an explicit step.

**Cardinality and direction.**

- One-to-many, single direction: the default for a star. Use it.
- One-to-one: usually means two tables should be merged.
- Many-to-many and bi-directional filters: allowed, but they let filters travel in surprising ways and produce totals that look plausible and are wrong. Use only when you can explain why.

**Measures vs calculated columns.** A calculated column is computed row by row at refresh and stored (useful for a category you slice by). A measure is computed at query time in the current filter context (lesson 3). Totals, variances and ratios should be measures.

**Refresh.** In the free Power BI Desktop you refresh by hand. In the service, scheduled refresh needs a gateway for on-premises files. For learning, Desktop is enough.

## Worked example

Load the four starter sheets. In Power Query:

- FactActual: set Date to date type, KitchenKey to whole number, Food spend to decimal.
- DimKitchen: trim Kitchen and County names.

In the model view, drag DimKitchen[KitchenKey] onto FactActual[KitchenKey], FactBudget[KitchenKey] and FactLastYear[KitchenKey]. Power BI proposes one-to-many, single direction. Accept.

Test it: a table visual with DimKitchen[County] and a SUM of food spend shows Nairobi **{{int:nairobiQ1}}** and Kiambu **{{int:kiambuQ1}}**, adding to **{{int:actQ1}}**. If you see a "(Blank)" row, a key didn't match.

## Common mistakes

- **Cleaning data in Excel by hand** before loading, so the next month needs the same manual work.
- **Wrong data types** on keys, so relationships fail.
- **Bi-directional filters** turned on "to make it work".
- **Calculated columns for totals**, which bloat the file and ignore slicers' intent.

## In interviews

*"A visual shows a (Blank) row. What do you check?"* Keys in the fact that have no match in the dimension: different data types, trailing spaces, or a new kitchen not yet added. Fix upstream in Power Query, then add a check that counts unmatched keys.

## Do it

Build the model from the starter workbook: Power Query types, a date table (`CALENDAR(DATE(2027,1,1), DATE(2028,12,31))`, marked as the date table), and one-to-many relationships. Confirm Nairobi + Kiambu = the total with no (Blank) row.

## Key terms

- **Power Query**: the recorded-step data cleaning tool inside Power BI and Excel.
- **Relationship**: a link between matching columns in two tables.
- **Cardinality**: one-to-many, one-to-one or many-to-many.
- **Filter direction**: which way filters travel across a relationship.
- **Calculated column**: a stored, row-by-row calculation.
