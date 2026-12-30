---
title: "groupby, merge and pivot"
minutes: 45
illustration: groupby
caption: Step through split-apply-combine and joining the budget.
---

## One sentence

groupby totals rows by a key, merge joins tables like SQL or XLOOKUP, and pivot_table builds cross-tabs, which together turn clean rows into a variance report.

## Explain it simply

**groupby** is split, apply, combine:

```python
actual = pays.groupby("code", as_index=False)["amount"].sum()
```

Split the 14 payments by kitchen code, sum each group, and combine into four rows.

**merge** joins two DataFrames on a key:

```python
rep = budget.merge(actual, on="code", how="left")
rep["variance"] = rep["budget"] - rep["amount"]
```

`how="left"` keeps every budgeted kitchen, even one with no spend (it gets NaN, which you fill with 0).

**pivot_table** makes a cross-tab:

```python
pays.pivot_table(index="code", columns="month", values="amount", aggfunc="sum", margins=True)
```

## Deep dive

**Choose the right join.** `left` (keep all budget lines), `inner` (matches only), `outer` (everything, for reconciliations), as in module 3.2. Use `validate="one_to_one"` or `"one_to_many"` to make pandas raise an error if keys duplicate, which prevents the doubled-totals problem.

**indicator=True** adds a `_merge` column saying "both", "left_only" or "right_only": instant reconciliation.

**Several aggregations at once:**

```python
pays.groupby("code").agg(total=("amount", "sum"), n=("amount", "size"), biggest=("amount", "max"))
```

**Ratios after aggregating.** Compute `variance / budget` on the summary, not by averaging row ratios.

**Sorting and ranking.** `rep.sort_values("variance")` puts the worst first; `rep["rank"] = rep["variance"].rank()`.

## Worked example

Actual Jan–Feb by code: KAY 55,150; MUK 48,100; KIB 23,000; RUI 37,650.

| Code | Budget | Actual | Variance |
| --- | --- | --- | --- |
| KAY | 50,000 | 55,150 | {{int:kayVar}} |
| MUK | 45,000 | 48,100 | {{int:mukVar}} |
| KIB | 25,000 | 23,000 | {{int:kibVar}} |
| RUI | 40,000 | 37,650 | {{int:ruiVar}} |

- Total: budget **{{kes:budgetTotal}}**, actual **{{kes:paidTotal}}**, variance **{{kes:totalVar}}**.
- Over budget: `(rep["variance"] < 0).sum()` → **{{int:overBudgetCount}}** kitchens.
- Kayole is **{{dec1:kayVarPct}}%** over: the line for the commentary.

## Common mistakes

- **Inner merge that drops a kitchen** with no spend.
- **Duplicate keys** in the budget table, doubling rows; use `validate`.
- **Forgetting `as_index=False`** and then struggling with the index.
- **NaN in arithmetic**: NaN − anything is NaN. Fill deliberately.

## In interviews

*"Merge two tables and find what doesn't match."* `merge(..., how="outer", indicator=True)` then filter `_merge != "both"`. Saying `validate=` shows you've been burned by duplicates before.

## Do it

Build the variance table in your notebook. Add `indicator=True` and confirm all four codes are "both". Add a month column from the receipt date and pivot Jan vs Feb.

## Key terms

- **groupby**: split rows by key, aggregate, combine.
- **merge**: join two DataFrames on keys.
- **pivot_table**: a cross-tab with aggregation.
- **validate**: makes merge check key uniqueness.
- **NaN**: pandas' missing value.
