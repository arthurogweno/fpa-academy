---
title: "Python basics for finance"
minutes: 45
illustration: time-saved
caption: Move the sliders to see how many hours a year a script gives back, and how quickly it pays back the time spent writing it.
---

## One sentence

Python is a free programming language that lets you write a monthly task once as a script and rerun it in seconds, with every step visible and checkable.

## Explain it simply

Excel is brilliant for models people read and change. It's weak for jobs that repeat the same steps on new files every month: download, clean, combine, summarise, paste. That's where Python helps.

You need five ideas to start:

- **Variables** hold values: `budget = 50000`
- **Lists** hold ordered items: `codes = ["KAY", "MUK", "KIB", "RUI"]`
- **Dictionaries** map keys to values: `budget = {"KAY": 50000, "MUK": 45000}`
- **Loops** repeat: `for code in codes: ...`
- **Functions** name a reusable step: `def variance(bud, act): return bud - act`

Where to run it, free: **Kaggle notebooks** or **Google Colab** in the browser, or install Python from python.org (or Anaconda) and use Jupyter. Start in the browser; there's nothing to set up.

## Deep dive

**A first finance snippet.**

```python
budget = {"KAY": 50000, "MUK": 45000, "KIB": 25000, "RUI": 40000}
actual = {"KAY": 55150, "MUK": 48100, "KIB": 23000, "RUI": 37650}

def variance(code):
    return budget[code] - actual[code]   # + = under budget

for code in budget:
    print(code, variance(code))
```

It prints KAY −5150, MUK −3100, KIB 2000, RUI 2350.

**Indentation is syntax.** Python uses the spaces at the start of a line to know what's inside a loop or function. Four spaces, consistently.

**Numbers.** `0.1 + 0.2` is `0.30000000000000004`, as in Excel's binary maths. Round for display (`round(x, 2)`); for exact money, work in cents or use `decimal`.

**Libraries do the heavy lifting.** `pandas` for tables, `openpyxl` for Excel files, `matplotlib` for charts. `import pandas as pd` and you have a spreadsheet engine in code. Lessons 2–4 use it.

**When to choose Python over Excel or Power Query.** Power Query is right for a refreshable cleaning step inside an Excel or Power BI file (module 1.5). Python is right when the job spans many files, needs logic Power Query can't express easily, or should run without anyone opening Excel.

## Worked example

The petty cash pack: about **{{int:minutesManual}}** minutes by hand each month. A script runs in about **{{int:minutesScript}}**.

- Saved per run: 58 minutes.
- Saved per year: 58 × 12 ÷ 60 = **{{dec1:hoursSavedYear}}** hours.
- If writing the script takes 6 hours, it pays back in about six months, then keeps paying.

Move the sliders: weekly tasks (52 runs) pay back in weeks.

## Common mistakes

- **Starting with installation problems.** Use Kaggle or Colab first.
- **Copying code you don't understand.** Type it and run it line by line.
- **Mixing tabs and spaces** in indentation.
- **Automating a process nobody has checked.** Fix the manual process first, then automate it.

## In interviews

*"Have you automated anything?"* Give one concrete example: the task, minutes before and after, and how you checked the output. "I wrote a pandas script that cut the petty cash reconciliation from an hour to two minutes, with asserts that stop it if totals don't tie" beats "I know Python".

## Do it

Open a Kaggle or Colab notebook. Type the snippet above and run it. Then add a line that prints only the kitchens over budget.

## Key terms

- **Script**: a file of Python code that runs top to bottom.
- **Notebook**: a document mixing code cells and their output (Jupyter, Kaggle, Colab).
- **Variable, list, dictionary**: named value, ordered items, key-to-value map.
- **Function**: a named, reusable step (`def`).
- **Library**: a package of ready-made code (`pandas`, `openpyxl`).
