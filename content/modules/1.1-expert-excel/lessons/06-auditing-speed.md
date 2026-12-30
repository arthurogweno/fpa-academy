---
title: Checks, auditing and speed
minutes: 40
illustration: checks-panel
caption: A model's checks panel. Introduce an error and watch which check breaks and by how much; fix it and the model balances again.
---

## One sentence

Elite analysts are fast because they build checks that catch errors instantly and use the keyboard instead of the mouse.

## Explain it simply

When you reconcile petty cash, you don't just trust the total. You check that opening balance + money in − money out = closing balance. If it doesn't, you know something's wrong *before* anyone else sees it.

Good models do the same thing automatically. A **check** is a cell that compares two numbers that must agree and shows TRUE or 0 when they do:

- Does the report total equal the ledger total?
- Do the category totals add back to the grand total?
- Does the balance sheet balance?

All the checks feed one **master check** at the top of the model. When it's green, the model balances. When it's red, you know to look before you send anything.

Speed comes from the keyboard. `Ctrl + Arrow` jumps to the edge of data, `Ctrl + Shift + Arrow` selects to the edge, `F2` edits a cell, `F4` locks references, `Ctrl + [` jumps to the cells a formula uses. An analyst who never touches the mouse in a live test stands out immediately.

## Deep dive

**Design checks as differences, not TRUE/FALSE.** `=ReportTotal - LedgerTotal` shows *how much* is missing (e.g. −1,800), which often tells you *what* is missing. Then the master check is `=SUMPRODUCT(ABS(CheckRange))<0.01`. Rounding tolerances matter: compare to 0.01, not to exactly zero.

**Audit tools.** Trace Precedents and Trace Dependents (Formulas tab) draw arrows. `Ctrl + [` jumps to precedents; `Ctrl + ]` to dependents. **Evaluate Formula** steps through a calculation. **F9** inside the formula bar evaluates the selected part (press Esc afterwards, or you'll hard-code the result). `Ctrl + `` ` `` (grave accent) shows every formula on the sheet.

**Consistency scan.** Select a row of a forecast and look for a change in the formula partway along. That's the most common model error. `Go To Special → Row differences` finds cells whose formula differs from the rest of the row.

**The 1,800 rule of thumb.** A difference divisible by 9 often means two digits were swapped when typing (21,300 typed as 23,100 gives a difference of {{int:typoDifference}}, and 1,800 ÷ 9 = 200). Half the difference showing up as an amount in the ledger usually means something was posted with the wrong sign. These tricks come from bookkeeping and work just as well in models.

**Speed habits.** Learn about 20 shortcuts well rather than 200 badly. Use Tables and structured references so formulas need fewer edits. Use the Name Box to jump to named inputs. Build the same structure every time, so you never have to think about layout.

## Worked example

Your kitchen report shows category totals: Food {{kes:foodTotal}}, Gas {{kes:gasTotal}}, Transport {{kes:transportTotal}}, Repairs {{kes:repairsTotal}}.

1. Check 1: category totals minus ledger total. {{kes:foodTotal}} + {{kes:gasTotal}} + {{kes:transportTotal}} + {{kes:repairsTotal}} − {{kes:ledgerTotal}} = **{{int:categorySumCheck}}**, so this check passes.
2. Now suppose Kibera's 5 January food payment of 21,300 was typed as 23,100. The ledger total rises by 1,800, but the original category report you were sent still uses 21,300. The check shows **−1,800**.
3. 1,800 ÷ 9 = 200, a whole number, so suspect swapped digits. Search the ledger for an amount containing the digits 1, 2, 3 in a different order. 23,100 and 21,300 jump out.
4. Fix the typo. The check returns to 0 and the master check turns green.

## Common mistakes

- **No checks at all**, so the first person to find an error is your manager.
- **Checks that compare to exactly zero** and fail on rounding (0.0000001).
- **Checks hidden on a far-away sheet** that nobody looks at. Show the master check at the top of every output sheet.
- **Pressing F9 in the formula bar and then Enter**, which replaces the formula with a hard-coded value.
- **Mouse-driven work.** It's slow, and it's error-prone in big ranges.

## In interviews

"How do you make sure your model is right before you send it?" Strong answer: *I build checks as I go: totals tie back to source, sub-totals add to totals, the balance sheet balances, cash ties to the cash flow. They all roll up to one master check shown on every output sheet. Before sending, I scan each row for formula consistency, look at the largest movements, and have someone else review the inputs.* Then mention a time a check caught a real error. In your petty-cash work, you'll have one.

## Do it

Starter workbook, the **Checks** block on Your work: complete tasks 1–5 until every check is TRUE and the "All checks" cell says TRUE. Then time yourself: rebuild tasks 1–6 from scratch, mouse-free, and log your time. The module's proof of mastery asks for a 1,000-row reconciliation in 30 minutes, so start building the speed now.

## Key terms

- **Check**: a cell that compares two numbers that must agree.
- **Master check**: one cell that rolls up every check in a model.
- **Trace Precedents**: shows the cells a formula uses.
- **Transposition error**: two digits swapped when typing; the difference is divisible by 9.
- **Formula consistency**: the same formula used along a whole row.
