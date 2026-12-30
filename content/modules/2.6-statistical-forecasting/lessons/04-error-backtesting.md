---
title: Forecast error and back-testing
minutes: 45
illustration: backtest
caption: Set the growth applied to last year's months and watch the average error (MAPE) and bias on the six held-out months.
---

## One sentence

Back-testing hides the most recent data, forecasts it using only what came before, and measures the error with MAPE and bias, so you choose methods by how they actually perform, not by how sophisticated they look.

## Explain it simply

The only fair test of a forecast is against data it hasn't seen.

1. **Hold out** the last part of the history (say six months).
2. **Fit** each method on the earlier data only.
3. **Forecast** the held-out months.
4. **Measure** the errors.
5. **Pick** the method that does best, then refit it on all the data for the real forecast.

Two measures do most of the work:

- **MAPE** (mean absolute percentage error): the average of |actual − forecast| ÷ actual. "On average we're 4% off."
- **Bias**: the average of (forecast − actual). Positive means you over-forecast; negative means you under-forecast.

This module's proof of mastery: *back-test on the last 12 months and report the error (MAPE).*

## Deep dive

**MAPE's quirks.** It's easy to explain, but it explodes when actuals are small (a 10,000-meal miss in December, when actuals are 63,000, is a 16% error; the same miss in June is 3%). It also treats over- and under-forecasting asymmetrically. Alternatives: **MAE** (mean absolute error, in units), **WAPE** (sum of absolute errors ÷ sum of actuals), and RMSE (penalises big misses more).

**Bias matters as much as size.** A forecast that's 5% too high every month is worse in practice than one that's 7% off in random directions, because plans built on it are always wrong the same way. Track bias over time (module 2.5's weekly roll).

**Rolling-origin back-tests.** Instead of one hold-out period, step forward month by month: forecast month 13 from months 1–12, month 14 from 1–13, and so on. That uses more data and gives a fairer picture.

**Compare against baselines.** Report each method's MAPE alongside naive and seasonal naive (lesson 1). A model that doesn't beat seasonal naive doesn't earn its complexity.

**Report error with the forecast.** "January 2028: 357,000 meals (back-tested MAPE about 2%)" is far more useful than a bare number. Leaders can then decide how much buffer to hold.

## Worked example

Hold out July–December 2027; forecast from data up to June 2027:

| Method | MAPE | Bias ('000 meals a month) |
| --- | --- | --- |
| Naive (June value every month) | {{dec1:mapeNaive}}% | +{{dec1:biasNaive}} |
| Seasonal naive (same month 2026) | {{dec1:mapeSnaive}}% | {{dec1:biasSnaive}} |
| Seasonal naive × growth ({{dec1:h1GrowthPct}}%) | **{{dec1:mapeSnaiveG}}%** | +{{dec1:biasSnaiveG}} |

Naive is hopeless on seasonal data (it forecasts June's level for August and December). Seasonal naive captures the holidays but under-forecasts every month because it ignores growth (negative bias). Adding growth cuts the error to about 2% with almost no bias: the winner. MAE for the winner is about {{num:maeSnaiveG}} thousand meals a month.

A quick MAPE example to practise: actuals 100, 80, 120; forecasts 90, 88, 114. Errors 10%, 10%, 5%; MAPE = **{{dec1:mapeExample}}%**.

## Common mistakes

- **Measuring error on the data used to fit the model** (in-sample), which flatters it.
- **Reporting MAPE without bias.**
- **Using MAPE when actuals can be near zero.**
- **Not comparing with a baseline.**
- **Choosing the method with the best story** rather than the best back-test.

## In interviews

*"How do you know your forecast is any good?"* Back-testing on held-out data, MAPE (or WAPE) and bias, comparison with a naive baseline, and tracking accuracy over time. Then an example in this shape: "On our meals forecast, seasonal naive with growth back-tested at a 2% MAPE; if ETS scores worse, we use the simpler method."

## Do it

On the starter workbook's **Back-test** sheet, compute MAPE for the three methods on July–December 2027 and enter them. **All checks** turns TRUE when the slope and the winning method's MAPE are right. Then do the plan's exercise: download Kenya's monthly CPI from KNBS, back-test a forecast on the last 12 months and report the MAPE.

## Key terms

- **Back-testing**: testing a forecasting method on past data it wasn't fitted to.
- **Hold-out period**: the recent data hidden during fitting and used for testing.
- **MAPE**: mean absolute percentage error.
- **Bias**: average forecast minus actual; the direction of the error.
- **WAPE**: sum of absolute errors ÷ sum of actuals; more stable than MAPE for small values.
