---
title: "SELECT, WHERE and GROUP BY"
minutes: 45
illustration: query-order
caption: Step through the order a database actually runs a query in.
---

## One sentence

SQL asks a database for rows: FROM picks the table, WHERE filters rows, GROUP BY totals them, and SELECT chooses what to show.

## Explain it simply

Ledgers, payroll and procurement systems keep data in **tables** inside a database. Excel exports are copies of those tables, often cut off, often stale. SQL lets you ask the database directly.

Our ledger extract, `gl_entries`, has {{int:rows}} rows: month, kitchen, account, amount. A query reads like a sentence:

```sql
SELECT kitchen, SUM(amount) AS food
FROM gl_entries
WHERE account = 5100
GROUP BY kitchen;
```

"From the ledger, keep food rows, group by kitchen, and show each kitchen's total."

That's SUMIFS with a pivot table, in four lines, against data of any size.

## Deep dive

**The order SQL runs in** is not the order you write it: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. This explains common errors:

- You can't use a SELECT alias in WHERE, because WHERE runs first.
- WHERE filters rows; HAVING filters groups. `WHERE SUM(amount) > …` is an error; use HAVING.

**Aggregates.** SUM, COUNT, AVG, MIN, MAX. Every column in SELECT must either be in GROUP BY or inside an aggregate.

**Filtering well.**

- `WHERE month BETWEEN '2028-01' AND '2028-02'`
- `WHERE account IN (5100, 5200)`
- `WHERE kitchen LIKE 'K%'`
- `WHERE amount IS NULL` (never `= NULL`)

**Read-only habits.** At work, you'll usually get read-only access to a reporting copy of the database. Start every new query with `LIMIT 20` to see the shape before running it on millions of rows.

## Worked example

- Rows: `SELECT COUNT(*) FROM gl_entries;` → **{{int:rows}}**.
- January income: `SELECT SUM(amount) FROM gl_entries WHERE month = '2028-01' AND account = 4000;` → **{{kes:janIncome}}**.
- January costs: same with `account <> 4000` → **{{kes:janCosts}}**.
- January surplus: 6,000,000 − 5,083,000 = **{{kes:janSurplus}}**.
- Food total: `SELECT SUM(amount) FROM gl_entries WHERE account = 5100;` → **{{kes:foodTotal}}**; `AVG(amount)` → **{{kes:avgFood}}** per kitchen-month.
- Cost rows above KES 200,000: `SELECT COUNT(*) FROM gl_entries WHERE account <> 4000 AND amount > 200000;` → **{{int:costRowsOver200k}}**.

## Common mistakes

- **Forgetting GROUP BY** for a column in SELECT next to an aggregate.
- **WHERE instead of HAVING** for a condition on a total.
- **`= NULL`** instead of `IS NULL`.
- **Running an unbounded query** on a huge table without LIMIT while exploring.
- **Text vs number**: `account = '5100'` may not match a numeric column.

## In interviews

Expect a live query: *"Total spend by kitchen for January, highest first."* Write it out loud in run order: FROM, WHERE, GROUP BY, SELECT, ORDER BY … DESC. Then say how you'd check it: compare the total to the trial balance.

## Do it

Load the starter workbook's two sheets into SQLite (DB Browser for SQLite, or Kaggle's notebook). Reproduce every number in the worked example. Then answer: which kitchen spent more on gas in February?

## Key terms

- **Table**: rows and columns stored in a database.
- **WHERE**: filters rows before grouping.
- **GROUP BY**: one output row per group.
- **HAVING**: filters groups after aggregating.
- **Aggregate**: SUM, COUNT, AVG, MIN, MAX.
