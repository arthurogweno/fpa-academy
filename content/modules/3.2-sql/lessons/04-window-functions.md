---
title: "Window functions"
minutes: 45
illustration: window
caption: Step through LAG and a running total, which keep every row while looking across rows.
---

## One sentence

Window functions compute across related rows (previous month, running total, rank) without collapsing them, using OVER (PARTITION BY … ORDER BY …).

## Explain it simply

GROUP BY squashes rows into totals. Sometimes you want to keep each row and add context: "what was last month?", "what's the running total?", "where does this kitchen rank?"

```sql
SELECT kitchen, month, amount,
       amount - LAG(amount) OVER (PARTITION BY kitchen ORDER BY month) AS mom
FROM gl_entries
WHERE account = 5100;
```

- **PARTITION BY kitchen**: treat each kitchen separately.
- **ORDER BY month**: the order within each kitchen.
- **LAG(amount)**: the previous row's amount in that order.

## Deep dive

**The common ones.**

- `LAG` / `LEAD`: previous / next row's value. Month-on-month and "next period" logic.
- `SUM(...) OVER (ORDER BY ...)`: running total (year to date).
- `ROW_NUMBER()`, `RANK()`: rank kitchens by spend; pick the latest row per key.
- `AVG(...) OVER (... ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`: a three-month moving average.

**Frames.** For running totals, the default frame with ORDER BY is "from the start up to this row" (RANGE). If two rows share the same order value, RANGE includes both; use `ROWS` for a strict row-by-row total.

**Latest row per key** is a classic:

```sql
WITH r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY kitchen ORDER BY month DESC) AS rn
           FROM gl_entries WHERE account = 5100)
SELECT * FROM r WHERE rn = 1;
```

**Where windows run.** After WHERE and GROUP BY, before ORDER BY. To filter on a window result, wrap it in a CTE (as above).

## Worked example

Food (account 5100):

- Mukuru: January 2,050,000; February **{{kes:foodFebMukuru}}**. LAG change: **+{{int:foodMoMMukuru}}**.
- Kayole: change **+{{int:foodMoMKayole}}**.
- January rows show NULL change: there's no prior month in the data.
- Running total ordered by month and kitchen ends at **{{kes:foodTotal}}**.

So what: Mukuru's food rose almost twice as much as Kayole's on similar income growth (+150,000 each). That's the next question for the bridge (module 2.3).

## Common mistakes

- **Forgetting PARTITION BY**, so LAG reaches into another kitchen's rows.
- **Ordering by a text month** like 'Jan', 'Feb' (alphabetical: Feb before Jan). Use ISO dates or YYYY-MM.
- **Filtering on a window column in WHERE**: wrap it in a CTE.
- **RANGE vs ROWS** surprises with ties.

## In interviews

*"Show each kitchen's spend and its change versus last month."* Say LAG with PARTITION BY kitchen ORDER BY month. Bonus: mention that the first month is NULL and how you'd present it (blank, not zero).

## Do it

Write the LAG query for food and type Mukuru's change into the Answers sheet. Then add a running total and a RANK of kitchens by February food spend.

## Key terms

- **Window function**: a calculation across related rows that keeps every row.
- **OVER (PARTITION BY … ORDER BY …)**: defines the window.
- **LAG / LEAD**: previous / next row's value.
- **ROW_NUMBER / RANK**: position within a partition.
- **Frame (ROWS / RANGE)**: which rows the window includes.
