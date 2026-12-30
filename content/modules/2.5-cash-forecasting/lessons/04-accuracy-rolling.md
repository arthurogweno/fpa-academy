---
title: Forecast accuracy and the weekly roll
minutes: 40
illustration: weekly-roll
caption: Step through a weekly review: compare forecast with actual, find the cause of the biggest miss, fix the driver, and roll forward a week.
---

## One sentence

A 13-week forecast earns trust by being checked against actuals every week, with the causes of misses fixed at the driver level, and by rolling forward so it always looks thirteen weeks ahead.

## Explain it simply

Every Monday:

1. **Record actuals** for last week from the bank and M-Pesa statements.
2. **Compare** with what you forecast for that week, line by line.
3. **Explain** the biggest misses: was it timing (paid a week early) or amount (a bigger bill)?
4. **Fix the driver**, not just the number (that supplier now gets paid on 7-day terms).
5. **Roll**: drop the past week, add a new week 13, and re-forecast with what you now know.

Then track accuracy over time. This module's proof of mastery: *forecast vs actual within 10% over 4 weeks.*

## Deep dive

**Measuring accuracy.** Two simple measures:

- **Cumulative error**: (actual net flow − forecast net flow) over the period ÷ forecast net flow. Good for "did we end up where we said?"
- **Weekly absolute error**: the size of each week's miss, whatever its direction. Good for "how reliable is each week?" Comparing the sum of absolute errors with total payments gives a sense of scale.

Use the measure your readers care about, and keep it the same every week (module 2.6 adds MAPE and bias).

**Timing vs amount.** Most cash misses are timing: a payment in week 2 instead of week 3. Timing errors cancel out over a few weeks; amount errors don't. Separate them, because they need different fixes.

**Bias.** If you're always too optimistic about receipts, or always miss the same supplier's timing, that's bias, and it's fixable. Look for patterns across weeks.

**The weekly pack.** One page: the 13-week chart of closing cash vs buffer, the low point and its week, last week's forecast vs actual, the main changes since last week, and decisions needed. Send it on the same day every week.

**Hand-off.** A 13-week forecast that only you can update is a risk. Document the sources for each line and the Monday routine on the cover sheet (module 1.4).

## Worked example

Chakula Bora Trust, weeks 1–4:

- Forecast net flow: {{kes:fc4Net}}. Actual: {{kes:act4Net}}.
- **Cumulative error: {{dec1:cumErrPct}}%**: within the 10% target.
- Largest weekly miss: **{{kes:maxWeekErr}}** in week 2 (actual {{kes:week2Err}} vs forecast), because a food supplier was paid a week early.
- Sum of absolute weekly errors as a share of payments: {{dec1:errVsPaymentsPct}}%.

Fix: change that supplier's payment timing from 7 to 0 days in arrears. Roll: weeks 2–14 re-forecast; Donor A's week 9 date confirmed by email; the boiler deferred to week 10 after the Finance Director's decision.

## Common mistakes

- **Never comparing with actuals**, so nobody knows whether the forecast is any good.
- **Overwriting numbers without fixing drivers**, so the same miss repeats.
- **Mixing timing and amount errors.**
- **Changing the accuracy measure** from week to week.
- **A pack that arrives late or irregularly**, so leaders stop reading it.

## In interviews

*"How do you know your cash forecast is reliable?"* Describe the weekly comparison, the measure you use, how you separate timing from amount, how you fix drivers, and a target (e.g. within 10% over four weeks). A concrete example from your treasury or petty-cash work makes it real.

## Do it

Simulate four weeks of actuals in your workbook (or use real ones from work): enter them next to the forecast, compute cumulative and weekly absolute errors, explain the biggest miss, and roll the forecast forward one week. Record your accuracy in the **Forecast log** on the Progress tab.

## Key terms

- **Forecast vs actual**: comparing what was predicted with what happened.
- **Cumulative error**: total actual minus total forecast over a period, as a % of forecast.
- **Absolute error**: the size of a miss regardless of direction.
- **Timing error**: the right amount in the wrong week.
- **Bias**: a consistent tendency to over- or under-forecast.
