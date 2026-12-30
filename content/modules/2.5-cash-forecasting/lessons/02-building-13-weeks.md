---
title: Building the 13-week forecast
minutes: 55
illustration: thirteen-week
caption: Move the opening cash, the week the donor pays, the week the boiler is bought and the weekly fees. The bars show each week's closing cash; the lowest bar is your risk.
---

## One sentence

Build the 13-week forecast as a grid of receipt and payment lines by week, roll closing cash into the next week's opening, compare every week with the minimum buffer, and find the low point.

## Explain it simply

The layout is simple:

| | Week 1 | Week 2 | … | Week 13 |
| --- | --- | --- | --- | --- |
| Receipts (each line) | | | | |
| Payments (each line) | | | | |
| Net cash flow | | | | |
| Opening cash | | | | |
| Closing cash | | | | |
| Buffer and headroom | | | | |

Closing cash = opening + receipts − payments. Next week's opening = this week's closing (a corkscrew again). Then: lowest closing cash = `MIN` of the row, and the week it happens = `MATCH(MIN(...), ...)`.

## Deep dive

**Build each line from a driver and a timing rule.**

- Parent fees: KES 900,000 per school week, nothing in the holiday week.
- Food: KES 1.3m per school week, **paid one week in arrears**, so week 1 pays nothing (the December holiday) and week 13 pays week 12's food.
- Salaries: on payday weeks only (here weeks 4, 8 and 13).
- Rent: the first week of each month.
- Donor tranches: on the date in the grant agreement, adjusted for what the donor has actually said.
- One-offs: capex, loan repayments, tax.

**Separate committed from uncommitted.** Mark which payments are contractual (salaries, rent, loans) and which can move (capex, discretionary purchases). In a gap, only the second group gives you room.

**Headroom.** Closing cash − buffer. Format it red when negative. That's the line leaders look at.

**Keep it in shillings, not thousands, until the end.** Rounding early causes small mismatches with bank balances; present in thousands or millions on the summary.

**Check against the bank.** The opening balance must equal the actual bank balance (all accounts, including M-Pesa and petty-cash floats if material) on the forecast start date.

## Worked example

Chakula Bora Trust, weeks 1–13 from 3 January 2028:

- Week 1: opening {{kes:openingCash}}; fees in, gas and rent out, no food payment yet: closes at **{{kes:week1Close}}**.
- A normal school week burns **{{kes:weeklyBurnSchool}}**: fees 900,000 in; food 1,300,000 and gas 150,000 out.
- Week 4 (first payday): net flow {{kes:week4Net}}, closing **{{kes:week4Close}}**.
- Week 6: the KES 1.8m boiler.
- Week 8 (second payday): closing **{{kes:week8Close}}**, the low point, {{kes:gapToBuffer}} under the buffer.
- Week 9: Donor A's KES 12m arrives: closing {{kes:week9Close}}.
- Week 13: closing {{kes:closing13}}.

Only **{{int:weeksBelowBuffer}}** week is below the buffer, but it's a payday week. That's the week the forecast exists to protect.

## Common mistakes

- **Opening cash that doesn't match the bank.**
- **Food paid in the week it's used** when suppliers are paid later.
- **Payday in the wrong week** because of month-end timing.
- **No buffer line**, so a thin week looks fine.
- **Hard-coded donor dates** that nobody updates when the donor's plans change.

## In interviews

A live task is common: *"Here are opening cash, payroll dates, supplier terms and expected receipts. Build a 13-week forecast and tell me the low point."* Build the grid, roll the balances, find MIN and its week, compare with a buffer, and say what you'd do about it.

## Do it

On the starter workbook's **13-week forecast** sheet, fill in net cash flow, opening and closing cash for every week, and headroom over the buffer. **All checks** turns TRUE when week 13 closes at {{kes:closing13}} and the lowest balance is {{kes:minCash}}. Add a cell that shows the week of the low point with `MATCH`.

## Key terms

- **Net cash flow**: receipts − payments in a period.
- **Corkscrew (cash)**: next week's opening = this week's closing.
- **Headroom**: closing cash minus the minimum buffer.
- **Committed payment**: one the organisation can't easily move (salaries, rent, loans).
- **Arrears**: paid after the period in which the cost was incurred.
