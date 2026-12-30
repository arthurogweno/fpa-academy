---
title: "JOINs"
minutes: 45
illustration: joins
caption: Step through how INNER and LEFT joins treat an account with no postings.
---

## One sentence

A JOIN combines two tables on a matching key, and the type of join decides what happens to rows that don't match.

## Explain it simply

The ledger stores account **numbers**. The names and types live in `accounts`. To report "Income" and "Cost" you join them:

```sql
SELECT g.month, g.kitchen, a.name, a.type, g.amount
FROM gl_entries AS g
JOIN accounts AS a ON a.account = g.account;
```

It's XLOOKUP, but for every row at once and without dragging formulas.

- **INNER JOIN** (plain JOIN): keep rows that match on both sides.
- **LEFT JOIN**: keep every row from the left table, with NULLs where the right has no match.

## Deep dive

**Finding what's missing.** LEFT JOIN plus `IS NULL` finds orphans:

```sql
SELECT a.account, a.name
FROM accounts AS a
LEFT JOIN gl_entries AS g ON g.account = a.account
WHERE g.account IS NULL;
```

That returns accounts with no postings. Flip it (ledger LEFT JOIN accounts) to find postings to accounts that don't exist in the chart, a real control check.

**Row explosion.** If the right table has duplicates on the key, each left row multiplies. Two "5100" rows in `accounts` would double food. Always check counts before and after a join: `SELECT COUNT(*)` should match what you expect.

**Join on the right keys.** Kitchen names typed differently ("Mukuru " with a space) won't match. Join on codes, not names, wherever you can.

**Other joins.** RIGHT JOIN is LEFT JOIN backwards; FULL OUTER keeps both sides' unmatched rows (useful for reconciling two systems). CROSS JOIN pairs every row with every row: rarely what you want.

## Worked example

- INNER JOIN of `gl_entries` ({{int:rows}} rows) to `accounts` (6 rows) returns {{int:rows}} rows: every posting has a valid account.
- LEFT JOIN from `accounts` returns 21 rows: the 20 postings plus 6300 Training with NULL amount.
- With `WHERE g.account IS NULL`: **{{int:unusedAccounts}}** row, Training. The question for the budget owner: is training really zero, or is it being coded somewhere else?
- Joined and grouped by type for January: income **{{kes:janIncome}}**, costs **{{kes:janCosts}}**.

## Common mistakes

- **INNER JOIN when you need to see gaps**, so missing items silently vanish.
- **Duplicate keys** in a lookup table, which multiply amounts.
- **Joining on names** instead of codes.
- **Filtering the right table in WHERE** after a LEFT JOIN, which turns it back into an INNER JOIN. Put that condition in the ON clause instead.

## In interviews

*"Revenue doubled after you joined to the customer table. Why?"* Duplicate keys in the customer table. Show how you'd prove it: `SELECT customer_id, COUNT(*) FROM customers GROUP BY customer_id HAVING COUNT(*) > 1`.

## Do it

Write the LEFT JOIN that finds unused accounts, and its reverse that finds postings with no account. Record both counts. Type the unused-accounts count into the Answers sheet.

## Key terms

- **JOIN … ON**: combines tables where the key matches.
- **INNER JOIN**: matches only.
- **LEFT JOIN**: all left rows, NULLs where no match.
- **Orphan**: a row with no matching row on the other side.
- **Row explosion**: duplicates on a join key multiplying rows.
