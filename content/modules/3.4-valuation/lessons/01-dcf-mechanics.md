---
title: "DCF mechanics: free cash flow and discounting"
minutes: 50
illustration: dcf
caption: Move the discount rate and terminal growth. Watch enterprise value, equity value and the terminal value's share move.
---

## One sentence

A discounted cash flow (DCF) values a business as the present value of the free cash flow it will generate, discounted at the return investors require for its risk.

## Explain it simply

A business is worth the cash it will hand back to the people who funded it, adjusted for time and risk. Three steps:

1. **Forecast free cash flow to the firm (FCFF)** for each year: cash from operations after tax, after the investment needed to keep growing, before any payments to lenders or owners.
2. **Discount** each year's FCFF to today: divide by (1 + r) for each year.
3. **Add a terminal value** for the years after the forecast (lesson 2).

The total is **enterprise value** (EV): the value of the whole business to lenders and owners together. Lesson 5 turns it into equity value.

## Deep dive

**The FCFF formula.**

FCFF = EBIT × (1 − tax rate) + depreciation − capex − increase in operating working capital

- **EBIT × (1 − t)** is NOPAT: operating profit after tax as if there were no debt. Interest is left out because the discount rate already pays lenders.
- **Depreciation** goes back in because it isn't cash.
- **Capex** comes out because it is.
- **Working capital**: receivables + inventory + prepaid − payables − accruals. Leave out cash and debt; they're financing.

**Use the three-statement model.** FCFF should come straight from your module 2.4 model, so the valuation inherits its checks. A DCF built on a model that doesn't balance is worth nothing.

**Mid-year or end-year.** We discount each year's cash flow as if it arrives at year-end. Cash really arrives through the year, so many analysts use a mid-year convention (t − 0.5), which raises value slightly. Say which you used.

**Real or nominal, consistently.** Mlo Bora's forecast includes price increases, so it's nominal; discount at a nominal rate.

## Worked example

Mlo Bora Foods (the fictional company you modelled in module 2.4), valued at 1 January 2028, discount rate **{{dec1:rPct}}%**:

- 2028: EBIT 1,770,000 → NOPAT **{{kes:nopat28}}**; + depreciation 900,000; − capex 1,500,000; − working capital increase **{{kes:dNwc28}}** → FCFF **{{kes:fcff28}}**.
- 2029 FCFF **{{kes:fcff29}}** … 2032 **{{kes:fcff32}}**.
- PV of 2028: 421,945 × {{dec:disc1}} = **{{kes:pv28}}**.
- PV of all five years: **{{kes:pvFcff}}**.
- Plus PV of terminal value **{{kes:pvTv}}** (lesson 2) = EV **{{kes:ev}}**.

Move the discount rate in the illustration: every point changes EV by more than a million shillings.

## Common mistakes

- **Using net income or EBITDA as cash flow.** Net income is after interest; EBITDA ignores tax, capex and working capital.
- **Subtracting interest in FCFF** and then discounting at a rate that also includes debt: double counting.
- **Including cash in working capital.**
- **A DCF disconnected from the model**, with hand-typed cash flows.
- **One number instead of a range.**

## In interviews

*"Walk me through a DCF."* The standard answer, in this order: forecast FCFF (define it), choose a discount rate (WACC), discount the forecast, add a terminal value, sum to EV, bridge to equity, and sensitise. Then say which input matters most: almost always the terminal value and the discount rate.

## Do it

On the starter workbook's **Valuation** sheet, build FCFF for 2028–2032 from the **Forecast** sheet, discount each year, and sum. You'll add the terminal value in lesson 2.

## Key terms

- **FCFF**: free cash flow to the firm, before payments to lenders and owners.
- **NOPAT**: EBIT × (1 − tax rate).
- **Discount factor**: 1 ÷ (1 + r)^t.
- **Enterprise value**: the value of the operating business to all capital providers.
- **Present value**: a future amount expressed in today's money.
