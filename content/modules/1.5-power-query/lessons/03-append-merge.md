---
title: Append and merge
minutes: 45
illustration: append-merge
caption: Step through stacking January and February (append), then adding the kitchen name and county from a lookup table (merge).
---

## One sentence

Append stacks tables that share the same columns into one longer table, and merge joins two tables side by side on a shared key, the Power Query versions of copy-paste-below and XLOOKUP.

## Explain it simply

- **Append = more rows.** January's payments and February's payments have the same columns. Append puts February underneath January: one table for the year so far.
- **Merge = more columns.** The payments table has a kitchen code (KAY). A separate Kitchens table maps codes to names and counties. Merge matches on the code and brings the name and county across.

If you know XLOOKUP from module 1.1, merge is the same idea, done once in the query instead of in thousands of cells.

## Deep dive

**Append rules.** Columns are matched by **name**, not position. "Paid Out" and "Paid out" are different columns, so you'd get two half-empty columns. Standardise headers before appending (rename steps, or a Table.TransformColumnNames step).

**Append many files: From Folder.** Put every monthly export into one folder and use **Get Data → From Folder → Combine & Transform**. Power Query builds a sample-file query, applies your cleaning steps to every file and appends them. Add next month's file to the folder, refresh, done. This is the heart of lesson 4's refreshable pipeline.

**Merge (join) kinds.**

- **Left outer** (the default): keep every row of the first table, add matches from the second. Use it for lookups.
- **Inner**: only rows that match in both.
- **Full outer**: everything from both.
- **Left anti**: rows in the first table with **no** match in the second. This is a reconciliation tool: "which payments have a kitchen code missing from our master list?" or "which bank lines have no Sage entry?"
- **Right anti**: the reverse.

**Keys must match exactly.** Trim and upper-case both sides first, and make sure types match (text "094" won't match number 94). After a merge, expand only the columns you need.

**Duplicates multiply rows.** If the lookup table has two rows for KAY, every KAY payment appears twice after a left-outer merge, and totals double. Remove duplicates on the key in the lookup table, and check row counts before and after.

**Reconcile, always.** Row count after append = sum of inputs. Row count after a left-outer merge = row count before (if the key is unique). Total amount unchanged.

## Worked example

January clean: {{int:janCleanRows}} rows. February clean: 8 rows. **Append: {{int:appendedRows}} rows.** Filter out fees: **{{int:appendedPayments}} payments** worth **{{kes:paidTotal}}**, with fees of {{kes:feesTotal}} reported separately.

**Merge** with the Kitchens table on Code (left outer), expand Kitchen and County:

| Kitchen | Paid (KES) |
| --- | --- |
| Kayole | {{int:kayTotal}} |
| Mukuru | {{int:mukTotal}} |
| Kibera | {{int:kibTotal}} |
| Ruiru | {{int:ruiTotal}} |

By county: Nairobi **{{kes:nairobiTotal}}**, Kiambu **{{kes:kiambuTotal}}**. The four kitchens add to {{kes:paidTotal}}, the same as before the merge, so no rows were lost or duplicated.

A **left anti** merge against the Kitchens table returns zero rows, proving every payment's code is in the master list. If someone types "KYL" next month, that row will appear in the anti-join and you'll catch it before it falls out of a report.

## Common mistakes

- **Appending tables whose headers differ slightly**, creating extra columns of nulls.
- **Merging on untrimmed or differently typed keys**, so matches fail silently and come back null.
- **Duplicate keys in the lookup table**, doubling rows and totals.
- **Not checking row counts** before and after.
- **Expanding every column** from the merged table and cluttering the output.

## In interviews

*"What's the difference between append and merge?"* Rows versus columns, with an example. Then the follow-up that separates candidates: *"How would you find bank transactions with no matching ledger entry?"* A left anti merge on a reference or amount-and-date key, with a note on cleaning the keys first.

## Do it

In the starter workbook, append your cleaned January and February queries, merge with the **Kitchens** table, and load the result as a Table named Payments. Then run a left anti merge to prove every code is in the master list. Enter the results on the **Checks** sheet.

## Key terms

- **Append**: stacking tables with the same columns into one longer table.
- **Merge**: joining two tables on a shared key column.
- **Left outer join**: keeps every row of the first table and adds matches from the second.
- **Left anti join**: returns rows in the first table with no match in the second.
- **Key**: the column used to match rows (e.g. kitchen code).
