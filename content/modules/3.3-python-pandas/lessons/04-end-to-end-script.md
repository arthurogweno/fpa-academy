---
title: "An end-to-end report script"
minutes: 50
illustration: pipeline
caption: Step through the five stages of a report script and where the time goes.
---

## One sentence

A good report script reads, cleans, summarises, checks and writes, in that order, and stops loudly if a check fails rather than producing a wrong report.

## Explain it simply

Put lessons 2 and 3 into one file and you have a tool. Here is the whole script; it is tested on this module's starter workbook.

```python
import sys
import pandas as pd

path = sys.argv[1]

# 1. Read
frames = [pd.read_excel(path, sheet_name=s, dtype=str) for s in ["jan_export", "feb_export"]]
raw = pd.concat(frames, ignore_index=True)

# 2. Clean
df = raw.dropna(subset=["Receipt No."]).copy()
df["code"] = df["Kitchen"].str.strip().str.upper()
df["amount"] = df["Paid Out"].str.replace(",", "").astype(float)
pays = df[df["Details"] != "Transaction cost"]

# 3. Summarise
actual = pays.groupby("code", as_index=False)["amount"].sum()
budget = pd.read_excel(path, sheet_name="budget").rename(columns={"Code": "code", "Budget Jan–Feb": "budget"})
rep = budget.merge(actual, on="code", how="left").fillna({"amount": 0})
rep["variance"] = rep["budget"] - rep["amount"]
rep = rep.sort_values("variance")

# 4. Check
assert len(rep) == 4, "a kitchen is missing"

# 5. Write
with pd.ExcelWriter("petty_cash_variance.xlsx") as xw:
    rep.to_excel(xw, sheet_name="Variance", index=False)
    pays.to_excel(xw, sheet_name="Payments", index=False)
```

Run it with `python petty_cash_report.py starter.xlsx`. Next month, point it at the new file.

## Deep dive

**Checks are the point.** Add more than one:

- Row counts within an expected range.
- `abs(pays["amount"].sum() - control_total) < 1`, where the control total comes from the export's own footer or the bank statement.
- No unmapped codes: `assert pays["code"].isin(budget["code"]).all()`.

A script without checks just makes mistakes faster.

**Inputs at the top.** File paths, sheet names and the month go in variables (or arguments) at the top, not buried in the code.

**Formatting the output.** `openpyxl` can set number formats, column widths and bold headers after writing. Keep formatting separate from the logic.

**Version control and sharing.** Save scripts in a folder with a short README (what it does, how to run it, what it checks). Use Git when you can. Never put passwords or API keys in a script.

**Governance.** A script that feeds reported numbers is part of your controls. Someone else should be able to run it and get the same answer. Record who owns it.

## Worked example

On the starter workbook the script gives: rows 18 → clean 17 → payments 14; variance table KAY −5,150, MUK −3,100, KIB +2,000, RUI +2,350; total paid **{{kes:paidTotal}}**; total variance **{{kes:totalVar}}**; **{{int:overBudgetCount}}** kitchens over.

Time: **{{int:minutesManual}}** minutes by hand, **{{int:minutesScript}}** by script. **{{dec1:hoursSavedYear}}** hours a year back, before counting the errors it prevents.

## Common mistakes

- **No checks**, so a changed export produces a confident wrong report.
- **Hard-coded paths** deep in the code.
- **One giant cell** in a notebook that nobody can debug.
- **Secrets in code.**
- **No owner** for a script that feeds the monthly pack.

## In interviews

Describe the five stages and the checks. Then the result: minutes saved, errors caught. If you can, show the code on GitHub (with fake data).

## Do it

Type the script yourself in a notebook or file and run it on the starter workbook. Add a control-total check and an unmapped-code check. Fill in the Answers sheet. Then pick one real monthly task, automate it, and record minutes before and after.

## Key terms

- **Pipeline**: read → clean → summarise → check → write.
- **assert**: stops the script if a condition is false.
- **Control total**: an independent total the output must match.
- **ExcelWriter**: writes several DataFrames to one Excel file.
- **README**: a short file explaining what a script does and how to run it.
