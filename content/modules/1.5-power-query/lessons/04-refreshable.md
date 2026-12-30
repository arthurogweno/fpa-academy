---
title: Refreshable pipelines and parameters
minutes: 50
illustration: refresh-time
caption: Set how long the export takes by hand, how long a refresh takes, how often you do it and how long the query takes to build. The build usually pays back within a few months.
---

## One sentence

A refreshable pipeline is a set of queries that turns next month's raw files into finished, checked tables with one click, using a folder source, parameters for anything that changes, and checks that prove nothing went wrong.

## Explain it simply

The goal of this module is simple: **next month, you shouldn't have to think.** You drop the new export into a folder, open the workbook, press **Data → Refresh All**, glance at the checks, and the report is done.

To get there:

1. **Point at a folder, not a file.** New months are just new files in the folder.
2. **Use parameters for things that change**, like the folder path or the reporting month, so nobody edits the M code.
3. **Stage your queries**: raw → clean → combined → report. Each does one job.
4. **Add checks**: row counts, totals and "unmatched codes" counts that show at a glance whether the refresh worked.

## Deep dive

**Parameters.** Home → Manage Parameters → New. Create `FolderPath` and use it in the Source step instead of a typed path. When the file moves to a colleague's laptop or SharePoint, change the parameter, not the query. A `ReportMonth` parameter can filter the combined table to one month.

**Query staging.** A tidy pipeline has layers, each a separate query:

- **Raw**: connects to the folder (connection only).
- **Clean**: one function applied to each file (Power Query builds this as the "Transform Sample File" when you combine from a folder).
- **Combined**: the appended, merged, typed table.
- **Outputs**: summaries, exceptions (anti-joins), checks.

Name queries clearly (`stg_Lotus_Raw`, `fct_Payments`, `chk_UnmatchedCodes`). Group them in folders in the Queries pane.

**Make it robust to tomorrow's file.**

- Filter by rules, not positions.
- Unpivot *other* columns.
- Remove columns you don't need by keeping the ones you do (**Choose Columns**), so a new extra column in the export doesn't break later steps.
- Expect new codes: the anti-join check will flag them.

**Refresh settings.** Data → Queries & Connections → Properties: "Refresh data when opening the file" and "Refresh every n minutes" for live sources. Background refresh can be turned off so formulas don't calculate on half-loaded data.

**Know the limits.** Power Query in Excel refreshes on your machine; it isn't a scheduled server. For scheduled refreshes you'd move to Power BI Service or another tool. For hundreds of thousands of rows, load to the Data Model rather than a sheet.

**Document it.** A one-paragraph "How to refresh" on the cover sheet (module 1.4): where to put the file, what to click, which checks must be green.

## Worked example

Your current monthly petty-cash cleaning takes about **{{int:manualMinutes}} minutes** by hand. With the pipeline it takes **{{int:pqMinutes}} minutes** (drop the file, refresh, check). Over a year of 12 exports, that saves **{{int:hoursSavedYear}} hours**, more than two working days, from one report. If the query takes 4 hours to build, it pays back in the third month.

The checks block after refresh should read: payments {{int:appendedPayments}}, total paid {{kes:paidTotal}}, fees {{kes:feesTotal}}, distinct codes 4, unmatched codes 0. If any of those is off, you know before the report goes anywhere.

That's this module's proof of mastery: *the next month's file refreshes with one click, without editing.*

## Common mistakes

- **Hard-coded file paths** in the Source step, so the query breaks on another machine.
- **One giant query** doing everything, impossible to debug.
- **Steps that depend on column positions or a fixed number of rows.**
- **No checks after refresh**, so a silent failure goes into the report.
- **Forgetting to tell anyone how to refresh it** when you're on leave.

## In interviews

*"Tell me about a process you automated."* Use the STAR shape and numbers: the situation (90 minutes a month, error-prone), the task, what you built (folder source, parameters, staged queries, checks), and the result (5 minutes a month, 17 hours a year, fewer errors). That story, from your own Lotus exports, is worth more than any certificate.

## Do it

Move the two exports into a folder as separate files (CSV or Excel). Rebuild your pipeline with **From Folder**, a `FolderPath` parameter, staged and named queries, and a checks query. Then add a third month's file (copy February and change a few rows) and confirm the refresh needs no editing. Finally, apply it to your real monthly Lotus export.

## Key terms

- **Refreshable pipeline**: queries that turn new raw files into finished tables with one refresh.
- **Parameter**: a named value (like a folder path) used in queries so they can change without editing code.
- **From Folder**: a source that combines every file in a folder using the same steps.
- **Staging query**: an intermediate query, usually connection-only, feeding later queries.
- **Connection only**: a query that isn't loaded to a sheet but can be used by other queries.
