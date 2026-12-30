---
title: Model architecture and the timeline
minutes: 50
illustration: model-architecture
caption: Step through how a three-statement model is wired, from inputs to the final balance check.
---

## One sentence

A three-statement model forecasts the income statement, balance sheet and cash flow together from one set of drivers and an opening balance sheet, wired so that cash closes the balance sheet in every period.

## Explain it simply

In module 1.2 you built Mlo Bora's three statements for one year from ten transactions. A forecast model does the same thing for five future years, but from **drivers** instead of transactions:

- revenue grows by a percentage;
- costs are a share of revenue (or fixed amounts);
- receivables, stock and payables follow **days** (DSO, DIO, DPO);
- equipment follows **capex** and **depreciation**;
- the loan follows **repayments**; equity follows **profit and dividends**.

Every balance-sheet line except **cash** comes from its own small calculation. Cash comes from the cash flow statement. If everything is wired correctly, the balance sheet balances in every year, automatically. That's the test.

## Deep dive

**The layout** (one sheet per block, or one long sheet with clear sections):

1. **Inputs**: drivers by year, plus the opening balance sheet.
2. **Income statement**.
3. **Schedules**: PP&E, working capital, debt, equity (and tax if needed).
4. **Balance sheet**.
5. **Cash flow statement** (indirect method).
6. **Checks** and a summary/output page.

**One timeline across every sheet** (module 1.4): the same column is the same year everywhere. Put the opening balance (the last actual) in the first column, forecasts to the right. Flag each column as actual or forecast.

**Annual, quarterly or monthly?** Pick the shortest period the decisions need. A strategic plan can be annual; a funding or covenant model may need monthly. Start annual to learn the mechanics.

**Order of build.** Income statement (except depreciation and interest) → schedules (which feed depreciation and interest back) → balance sheet (except cash) → cash flow → cash to balance sheet → checks. Building in this order means you never wait on a number you haven't made yet.

**Circularity.** If interest depends on the *average* debt or cash balance, and the cash balance depends on interest, the model becomes circular. The simplest fix, used here, is to charge interest on the **opening** balance. Lesson 4 covers the alternatives.

**Keep it FAST.** Inputs in one place, one formula per row, no hard-codes, flows and balances as corkscrews, and a master check (module 1.4). A three-statement model breaks quickly when those rules are ignored.

## Worked example

Mlo Bora Foods: five-year forecast, 2028 to 2032, starting from the 31 December 2027 balance sheet you built in module 1.2 (cash KES 5,060,000; total assets KES 9,660,000).

Key drivers: revenue growth of 25%, 20%, 15%, 10% and 8%; cost of goods sold 55% of revenue; salaries 20%; other costs 3%; rent rising 5% a year; capex KES 1.5 million in 2028 then KES 1 million a year; DSO 45, DIO 22, DPO 44 days; tax 30%; loan repaid at KES 400,000 a year; dividends of 25% of the prior year's profit.

Result: revenue grows from KES 12.0m to **{{kes:revenue32}}** (a {{pct:revCagr}} compound annual growth rate), and the balance sheet balances in every year (any difference is far below one shilling: floating-point noise).

## Common mistakes

- **Starting without an opening balance sheet**, so the first forecast year can't balance.
- **Different timelines on different sheets.**
- **Typing cash in** instead of deriving it from the cash flow.
- **Building the balance sheet before the schedules**, then patching it.
- **Accidental circularity** from interest on average balances, with iterative calculation switched on and forgotten.

## In interviews

*"How would you build a three-statement model from scratch?"* Give the order: inputs and opening balance sheet, income statement, schedules, balance sheet, cash flow, cash back to the balance sheet, checks. Mention how you'd avoid or handle circularity. Many modelling tests are exactly this, under time.

## Do it

Download the starter workbook. Read the **Inputs** sheet, then sketch your sheet layout on paper: which block goes where, and the order you'll build in. This module's proof of mastery is to build the whole model in 6 hours or less, so plan before you type.

## Key terms

- **Three-statement model**: an integrated forecast of the income statement, balance sheet and cash flow.
- **Opening balance sheet**: the last actual balance sheet the forecast starts from.
- **Schedule**: a supporting calculation for one balance-sheet item (PP&E, debt, working capital).
- **Balancing item**: the line that closes the model; usually cash.
- **Circular reference**: a formula that depends, directly or indirectly, on its own result.
