---
title: "pandas: read and clean"
minutes: 45
illustration: clean
caption: Step through reading two messy exports and cleaning them into payment rows.
---

## One sentence

pandas reads files into DataFrames (tables with named columns) and cleans them with short, chainable commands that rerun on next month's file.

## Explain it simply

A **DataFrame** is a sheet in code: rows, named columns, one type per column. A **Series** is one column.

The same messy exports from module 1.5: stray spaces in codes, amounts as text with commas, a blank row, and fee rows.

```python
import pandas as pd
frames = [pd.read_excel(path, sheet_name=s, dtype=str) for s in ["jan_export", "feb_export"]]
raw = pd.concat(frames, ignore_index=True)          # 18 rows

df = raw.dropna(subset=["Receipt No."]).copy()      # 17
df["code"] = df["Kitchen"].str.strip().str.upper()
df["amount"] = df["Paid Out"].str.replace(",", "").astype(float)
pays = df[df["Details"] != "Transaction cost"]     # 14
```

Every line is one Power Query step, written as text.

## Deep dive

**Look before you clean.** `df.head()`, `df.info()` (columns, types, non-null counts), `df["Kitchen"].unique()` (spot " KAY" vs "KAY"), `df.describe()`.

**Read as text, then convert.** `dtype=str` stops pandas guessing types badly (codes like "007" losing zeros). Convert on purpose: `.astype(float)`, `pd.to_datetime(df["Completion Time"], dayfirst=True)`. Kenyan exports use day-first dates; say so, or 04/01 becomes 1 April.

**Filtering** uses a true/false mask: `df[df["amount"] > 10000]`, combined with `&` and `|` in brackets: `df[(df.code == "KAY") & (df.amount > 10000)]`.

**`.copy()`** after filtering avoids the "SettingWithCopyWarning": you're editing a real table, not a view of another.

**Method chaining** keeps steps together:

```python
pays = (raw.dropna(subset=["Receipt No."])
           .assign(code=lambda d: d["Kitchen"].str.strip().str.upper(),
                   amount=lambda d: d["Paid Out"].str.replace(",", "").astype(float))
           .query("Details != 'Transaction cost'"))
```

**Check row counts at each step.** 18 → 17 → 14. If next month gives 18 → 9, something changed in the export.

## Worked example

- Raw rows: **{{int:rawRows}}** (January and February 2027 exports stacked).
- After dropping the blank row: **{{int:cleanRows}}**.
- Payments only (fees removed): **{{int:payRows}}**.
- `pays["amount"].sum()` → **{{kes:paidTotal}}**, the same figure Power Query gave in module 1.5.

Two different tools, the same answer: that's a strong check that both are right.

## Common mistakes

- **Letting pandas guess types**, so codes or dates go wrong.
- **Month-first dates** on Kenyan exports.
- **Forgetting `.str`** before string methods on a column.
- **Chained assignment** (`df[df.x > 0]["y"] = 1`), which may not change anything. Use `.loc`.
- **Not checking row counts** after each step.

## In interviews

*"How would you clean a messy export in Python?"* Inspect (info, unique), read as text, fix types on purpose, filter, and check counts at each step. Mention dayfirst for local dates: it shows you've done it for real.

## Do it

In your notebook, load the starter workbook and reproduce 18 → 17 → 14 rows and the KES 163,900 total. Print `df["code"].unique()` before and after stripping.

## Key terms

- **DataFrame**: a table in pandas.
- **Series**: one column of a DataFrame.
- **dtype**: a column's data type.
- **Mask**: a true/false Series used to filter rows.
- **Method chaining**: steps joined with dots in one expression.
