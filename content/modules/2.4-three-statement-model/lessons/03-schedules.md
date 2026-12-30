---
title: Balance-sheet schedules (corkscrews)
minutes: 60
illustration: ppe-corkscrew
caption: Change 2028 capex and the useful life. The corkscrew walks from opening PP&E, adds capex, takes off depreciation and lands on closing PP&E.
---

## One sentence

Each balance-sheet line is forecast in its own schedule, either as a corkscrew (opening + additions − reductions = closing) or from a days or percentage driver, and those schedules feed both the balance sheet and the cash flow.

## Explain it simply

A corkscrew is the rule you met in modules 1.2 and 1.4: **closing = opening + in − out**, and next year's opening is this year's closing.

- **PP&E**: opening + capex − depreciation = closing.
- **Debt**: opening + new borrowing − repayments = closing.
- **Retained earnings**: opening + net income − dividends = closing.

Working-capital lines are simpler. They come from days:

- receivables = revenue × DSO ÷ 365;
- inventory = cost of goods sold × DIO ÷ 365;
- payables = cost of goods sold × DPO ÷ 365.

When a balance goes **up**, it uses cash if it's an asset (receivables) or provides cash if it's a liability (payables). Those changes are exactly the working-capital lines in the cash flow statement.

## Deep dive

**PP&E by vintage.** Each year's capex depreciates over its own life. Track depreciation in a small triangle: one row per capex year, one column per forecast year. Mlo Bora's 2027 equipment depreciates KES 600,000 a year until 2031; 2028's KES 1.5m adds KES 300,000 a year from 2028 to 2032; each later KES 1m adds KES 200,000.

**Working capital from days.** Days drivers link balances to activity, so they grow with the business. If the business plans to collect faster, change DSO, and the cash benefit flows through automatically (module 1.2's KES 0.5m example).

**Other balances.** Prepayments and accruals: link to the cost they relate to (prepaid rent = half a year's rent if rent is paid every six months in advance; accrued salaries = one month of salaries). Tax payable: this year's tax if it's paid next year.

**Debt schedule.** Opening, drawdowns, repayments, closing; interest on the opening balance (or average, with care: lesson 4). For a real loan, follow the agreement's repayment profile and check covenants (e.g. debt ÷ EBITDA below a limit).

**Equity schedule.** Share capital plus retained earnings; dividends usually based on a payout policy. Paying dividends from the *prior* year's profit avoids another circular reference and matches how many companies actually declare them.

**Every schedule has two outputs.** The closing balance goes to the balance sheet; the movement goes to the cash flow (capex to investing, repayments and dividends to financing, working-capital changes to operating).

## Worked example

Mlo Bora, 2028:

- **PP&E**: opening 2,400,000 + capex 1,500,000 − depreciation {{kes:dep28}} = **{{kes:ppe28}}**. By 2032, cost reaches {{kes:ppeCost32}} and net book value {{kes:ppe32}}.
- **Receivables**: {{kes:revenue28}} × 45 ÷ 365 = **{{kes:ar28}}**; up from 1,500,000, so the cash flow shows {{kes:dAR28}}.
- **Inventory**: {{kes:cogs28}} × 22 ÷ 365 = {{kes:inv28}} (change {{kes:dInv28}}).
- **Payables**: {{kes:cogs28}} × 44 ÷ 365 = {{kes:ap28}} (change +{{int:dAP28}}).
- **Tax payable**: 2028's tax {{kes:taxPay28}}, down from 498,000, so a cash outflow of {{kes:dTax28}}.
- **Loan**: 2,000,000 − 400,000 = **{{kes:loan28}}**; fully repaid by 2032.
- **Retained earnings**: 1,162,000 + {{kes:ni28}} − dividend {{kes:div28}} = **{{kes:re28}}**.

## Common mistakes

- **Depreciating all capex from day one at one rate**, ignoring vintages and when assets are fully depreciated.
- **Working-capital balances typed in** instead of driven by days.
- **Wrong sign** for working-capital changes in the cash flow.
- **Forgetting to roll opening = prior closing**, so balances jump.
- **A debt balance going negative** because repayments continue after the loan is repaid (use MAX or MIN).

## In interviews

*"Walk me through a PP&E schedule"* or *"How do you forecast working capital?"* Describe the corkscrew and days methods, then the two outputs of every schedule (balance and cash movement). Mention depreciation by vintage: it shows you've built real models.

## Do it

Build the PP&E (with a depreciation triangle), working capital, debt and equity schedules for 2028–2032 on the **Model** sheet. Link depreciation and interest back to the income statement. Check 2028 closing PP&E is {{kes:ppe28}} and receivables {{kes:ar28}}.

## Key terms

- **Corkscrew**: opening + additions − reductions = closing, linked year to year.
- **Depreciation triangle**: depreciation tracked by capex year (vintage).
- **Days-based working capital**: balances driven by DSO, DIO and DPO.
- **Debt schedule**: opening, drawdowns, repayments, closing, and interest.
- **Payout ratio**: dividends as a share of net income.
