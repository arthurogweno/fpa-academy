---
title: Cleaning and shaping data
minutes: 50
illustration: clean-steps
caption: Step through the standard fixes for the problems every export has, from stray spaces and text amounts to day/month dates.
---

## One sentence

Most cleaning is a handful of standard transformations (trim, change type with the right locale, split, replace, filter, fill, unpivot) applied as rules rather than by hand, so they work on any month's file.

## Explain it simply

Exports from banking, mobile-money and accounting systems are made for screens, not for analysis. They contain:

- spaces you can't see (" KAY" isn't "KAY"),
- numbers stored as text ("18,450.00"),
- dates in a format your computer misreads,
- totals, blank lines and repeated headers in the middle of the data,
- **cross-tab** layouts (months across the top) when you need one row per record.

Power Query has a button for each. The trick is to apply them as **rules** ("remove rows where Receipt No. is blank") instead of one-off edits ("delete row 6"), so next month's file, with its blank row in a different place, is cleaned correctly too.

## Deep dive

**Text fixes** (Transform → Format): Trim (removes leading and trailing spaces), Clean (removes non-printing characters), Uppercase/Lowercase/Capitalise. **Replace Values** for known misspellings ("Kibera " → "Kibera"). For codes, trim and upper-case before any merge or lookup.

**Types and locale.** When an amount or date comes in as text, use **Change Type → Using Locale** and choose English (Kenya). A date like 04/01/2027 is 4 January in Kenya but 1 April in US settings. Set the locale and Power Query reads it correctly on every refresh.

**Split Column** by delimiter or number of characters: separate "Payment to Mama Njeri Grocers" into a type and a payee, or split a date-time into date and time.

**Filter rows by rule**: remove blanks, repeated header rows ("Receipt No." appearing again), and subtotal lines. Filtering by a condition is robust; removing rows by position isn't.

**Fill Down**: copies a value into the blank cells below it, for reports where the kitchen name appears only on the first row of each block.

**Unpivot**: turns a cross-tab (kitchens down, months across) into a long table with one row per kitchen-month. Select the label column and choose **Unpivot Other Columns**, so new months added later are unpivoted automatically. Long tables are what PivotTables, SUMIFS and Power BI want.

**Group By**: summarise within Power Query (total by kitchen and month) when you only need the summary.

**Profile before you trust.** View → Column quality, Column distribution and Column profile show errors, empties and distinct values. If the Kitchen column shows 10 distinct values when you have 4 kitchens, you've found a cleaning job.

## Worked example

Across January and February, the raw Kitchen column has **{{int:distinctCodesRaw}}** different spellings: " KAY", "KAY", "KIB ", "KIB", "kib", "rui", " RUI", "RUI", "MUK", "MUK ". After **Trim** and **Uppercase**, there are **{{int:distinctCodesClean}}**: KAY, KIB, MUK, RUI. Without that step, a SUMIFS for "KAY" would miss the " KAY" payment of 18,450.

The budget arrives as a cross-tab: 4 kitchens down, 3 months across. **Unpivot Other Columns** (keeping Kitchen) gives **{{int:unpivotRows}}** rows of Kitchen, Month, Budget, ready to compare with actuals.

## Common mistakes

- **Removing rows by position** rather than by rule.
- **Changing types before cleaning text**, so " 18,450.00 " errors instead of converting.
- **Forgetting the locale**, so day and month swap silently for the first 12 days of each month.
- **Unpivoting selected columns** instead of "other columns", so next month's new column is ignored.
- **Cleaning in the source file** instead of in the query.

## In interviews

*"You get a monthly export with inconsistent names, text amounts and a cross-tab layout. Walk me through cleaning it."* Name the steps in order: promote headers, filter junk rows by rule, trim and upper-case keys, change types with the right locale, unpivot, then reconcile the total to the source. Mention profiling the columns first.

## Do it

In your query from lesson 1, use **View → Column distribution** to confirm the Kitchen column has 4 distinct values. Then load the **Budget (cross-tab)** sheet into Power Query and unpivot it to {{int:unpivotRows}} rows with columns Kitchen, Month, Budget.

## Key terms

- **Trim**: removes leading and trailing spaces from text.
- **Locale**: the regional format used to read dates and numbers (English (Kenya): day/month/year).
- **Unpivot**: turns columns into rows, e.g. months across → one row per month.
- **Fill Down**: copies a value into blank cells below it.
- **Column profiling**: Power Query's view of errors, empties and distinct values per column.
