---
title: Get data and applied steps
minutes: 45
illustration: pq-pipeline
caption: Step through a Power Query pipeline on January's petty-cash export. Each step is recorded, so next month's file is cleaned by one click.
---

## One sentence

Power Query connects to a data source, records every cleaning step you take as a repeatable recipe, and replays the recipe on new data when you click Refresh.

## Explain it simply

Every month you download the petty-cash export, delete the blank rows, fix the amounts that came in as text, tidy the kitchen codes, remove the fee lines, and paste the result into your workbook. It takes an hour and a half, and the steps are the same every month.

Power Query (in Excel: **Data → Get Data**, or **From Table/Range**) watches you do those steps once and writes them down as a list called **Applied Steps**. Next month you point it at the new file and press **Refresh**. It repeats every step, in order, in seconds.

Three ideas to hold on to:

1. **The source is never changed.** Power Query reads the file and builds a cleaned copy.
2. **Steps run in order.** Each step works on the result of the one before.
3. **The output is a Table** (or a connection to the Data Model) that your formulas and PivotTables use.

## Deep dive

**The editor.** The Power Query Editor shows a preview of the data, a formula bar, and the **Query Settings** pane with Applied Steps. Click any step to see the data as it was at that point. That's how you debug: walk down the steps until the data looks wrong.

**Common first steps** (often added automatically):

- **Source**: the file, folder, table, database or web page.
- **Navigation**: which sheet or table inside the file.
- **Promoted Headers**: first row becomes column names.
- **Changed Type**: Power Query guesses data types. Check its guesses; it often types amounts as text or dates the wrong way round.

**Data types matter more than in Excel.** In a worksheet, a number stored as text sometimes still works. In Power Query, a column's type decides what you can do with it. Set types deliberately, ideally once, after cleaning.

**M code.** Every step is a line of Power Query's language, M. Open **Home → Advanced Editor** to see the whole recipe. You don't need to write M from scratch, but reading it helps you fix broken steps and understand what each click did.

**Where to load.** *Close & Load* sends the result to a worksheet Table. *Close & Load To…* lets you load to a PivotTable, the Data Model (for Power Pivot and larger data), or "connection only" for staging queries that feed other queries.

**Power Query is in Excel and Power BI.** The same engine and the same skills. Microsoft's free Learn paths (the plan's resource for this module) teach it through Power BI; everything transfers to Excel.

## Worked example

January's export has **{{int:janRawRows}}** data rows: amounts stored as text ("18,450.00"), kitchen codes with stray spaces (" KAY", "KIB ", "rui"), {{int:janBlankRows}} blank row, and {{int:janFeeRows}} "Transaction cost" lines.

The applied steps:

1. **Source** → the January file.
2. **Promoted Headers**.
3. **Changed Type**: Paid Out → Decimal Number; Completion Time → Date/Time (using locale English (Kenya), so 04/01/2027 is 4 January).
4. **Filtered Rows**: remove rows where Receipt No. is blank → **{{int:janCleanRows}}** rows.
5. **Trimmed Text** and **Uppercased Text** on Kitchen.
6. **Added Custom**: IsFee = [Details] = "Transaction cost".

Result: **{{int:janPayments}}** payments totalling **{{kes:janPaidTotal}}**, plus fees of **{{kes:janFeesTotal}}**. The total paid out, {{kes:janAllOut}}, ties to the export's own total, so nothing was lost.

## Common mistakes

- **Accepting Power Query's automatic "Changed Type" without checking it**, especially dates (day/month swapped) and amounts (left as text).
- **Editing the source file by hand** before loading it, so next month's refresh can't repeat the fix.
- **Deleting rows by position** ("remove top 3 rows") when the junk isn't always in the same place; filter by a rule instead.
- **Not reconciling the cleaned total to the source total.**
- **Loading many staging queries to sheets**, cluttering the file; use connection-only.

## In interviews

*"How would you automate a monthly report that someone builds by hand?"* A strong answer: Power Query to connect to the source and clean it repeatably, a Table or Data Model as the clean layer, formulas or PivotTables on top, and a check that the cleaned total equals the source total. Mention the time saved per month; it shows you think about value, not just tools.

## Do it

In the starter workbook, select the **Jan export** data and use **Data → From Table/Range**. Build the steps above, check the Applied Steps list, open the Advanced Editor and read the M code, then load the result as a Table. Confirm the payment total is {{kes:janPaidTotal}}.

## Key terms

- **Power Query**: Excel's and Power BI's tool for importing and cleaning data with repeatable steps.
- **Applied Steps**: the recorded list of transformations, run in order on every refresh.
- **Data type**: what a column holds (text, number, date); it decides what you can do with it.
- **M code**: the language each Power Query step is written in.
- **Refresh**: rerunning every step on the latest source data.
