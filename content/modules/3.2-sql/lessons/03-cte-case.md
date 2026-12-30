---
title: "CTEs and CASE: a P&L in SQL"
minutes: 45
illustration: cte
caption: Step through a P&L query built from named steps.
---

## One sentence

CASE turns rules into columns, and a CTE (WITH … AS) names each step of a query so you can build a P&L the way you'd build a model: in clear, testable stages.

## Explain it simply

A P&L needs income positive and costs negative, then a total by kitchen and month. Two tools:

**CASE** is SQL's IF:

```sql
CASE WHEN a.type = 'Income' THEN g.amount ELSE -g.amount END
```

**A CTE** is a named temporary result you can query like a table:

```sql
WITH signed AS (
  SELECT g.month, g.kitchen,
         CASE WHEN a.type = 'Income' THEN g.amount ELSE -g.amount END AS amt
  FROM gl_entries g JOIN accounts a ON a.account = g.account
),
pnl AS (
  SELECT month, kitchen, SUM(amt) AS surplus
  FROM signed GROUP BY month, kitchen
)
SELECT * FROM pnl ORDER BY month, kitchen;
```

## Deep dive

**Why CTEs.** Nested subqueries read inside-out. CTEs read top to bottom, like the steps of a model: inputs, workings, outputs. You can test each one: `SELECT * FROM signed LIMIT 10`.

**CASE for mapping.** Map accounts to report lines without changing the chart of accounts:

```sql
CASE WHEN account BETWEEN 5000 AND 5999 THEN 'Direct costs'
     WHEN account BETWEEN 6000 AND 6999 THEN 'Overheads'
     ELSE 'Income' END AS line
```

Better still, keep that mapping in its own table and join to it, so finance can change it without editing SQL.

**Conditional aggregation** pivots in SQL:

```sql
SUM(CASE WHEN month = '2028-01' THEN amt END) AS jan,
SUM(CASE WHEN month = '2028-02' THEN amt END) AS feb
```

**Margins.** Compute ratios in the final step from totals, never by averaging row ratios.

## Worked example

From the `pnl` CTE:

- Kayole January: income 2,800,000 − costs 2,402,000 = **{{kes:kayoleJanSurplus}}**.
- Mukuru February: **{{kes:mukuruFebSurplus}}**.
- January total: **{{kes:janSurplus}}**; February **{{kes:febSurplus}}**; Jan–Feb **{{kes:ytdSurplus}}**.
- January surplus margin: 917,000 ÷ 6,000,000 = **{{dec1:surplusMarginJan}}%**.

Check: the SQL total must equal the trial balance for the same accounts and months. Build that query too.

## Common mistakes

- **Signs**: forgetting to flip costs, so "surplus" is income plus costs.
- **CASE without ELSE**, which returns NULL for unmapped rows; SUM then quietly ignores them.
- **Average of ratios** instead of ratio of totals.
- **Hard-coding mappings** in many queries instead of one mapping table.

## In interviews

*"Build a P&L by month from a ledger table."* Talk through the CTEs: sign, map, aggregate, pivot. Mention the trial-balance tie-out. That's the analyst's version of "the balance sheet balances".

## Do it

Write the `signed` and `pnl` CTEs. Return Kayole's January surplus and the Jan–Feb total. Type them into the Answers sheet. Add a pivot with one column per month using conditional aggregation.

## Key terms

- **CASE WHEN**: SQL's IF.
- **CTE (WITH … AS)**: a named step of a query.
- **Conditional aggregation**: SUM(CASE …) to pivot.
- **Mapping table**: a table that maps accounts to report lines.
- **Tie-out**: checking SQL totals against the trial balance.
