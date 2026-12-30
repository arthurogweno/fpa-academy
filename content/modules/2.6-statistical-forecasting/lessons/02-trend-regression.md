---
title: Trend and linear regression
minutes: 50
illustration: trend-line
caption: Choose a month and adjust the slope. The fitted line extends the price trend into the future.
---

## One sentence

Linear regression fits the straight line that best describes how a value changes over time (or with another driver), and its slope, intercept and R² tell you the trend, where it starts and how well it fits.

## Explain it simply

The kitchens' food-price index for 2027 (January = 100) went: 100.0, 100.9, 101.1, 102.4, 102.6, 103.9, 104.0, 104.8, 105.9, 106.1, 107.3, 107.6.

It's rising steadily. A straight line through those points lets you forecast the next months.

Excel does it in three functions:

- `=SLOPE(index, month)`: how much the index rises per month.
- `=INTERCEPT(index, month)`: where the line starts (month 0).
- `=FORECAST.LINEAR(13, index, month)`: the line's value at month 13 (January 2028).

And `=RSQ(index, month)` gives **R²**: the share of the variation the line explains, from 0 (none) to 1 (all).

## Deep dive

**What the line is.** Ordinary least squares picks the line that minimises the sum of squared vertical distances between the points and the line. Forecast = intercept + slope × month.

**Regression on drivers, not just time.** The same tools relate any two variables: meals vs enrolment; gas cost vs meals; sales vs advertising. A driver regression explains *why*, not just *when*, and fits the driver-based thinking of module 2.2. `LINEST` handles several drivers at once.

**Read R² carefully.** A high R² on a time trend often just means "it went up steadily". It doesn't prove the trend will continue, or that one thing causes another. Always ask: is there a reason for this trend, and will that reason persist?

**Extrapolation risk.** A line fitted to 12 months says nothing reliable about 5 years out. Keep regression forecasts to short horizons, and combine them with judgement (contracts, KNBS inflation outlooks).

**Seasonal data breaks straight lines.** Fitting a line through the raw meals series would be pulled around by the holiday months. Either deseasonalise first (lesson 3) or use a method that handles seasonality.

**Check the residuals.** Actual minus fitted, by month. If they show a pattern (all positive in term, negative in holidays), the model is missing something.

## Worked example

Regressing the 2027 price index on month number (1–12):

- **Slope = {{num:slope}}** index points a month.
- **Intercept = {{num:intercept}}**.
- **R² = {{num:r2}}**: the straight line explains about 99% of the variation.
- Forecast for month 13 (January 2028): {{num:intercept}} + {{num:slope}} × 13 = **{{num:priceM13}}**. Month 15 (March 2028): **{{num:priceM15}}**.
- Trend growth: {{num:slope}} × 12 months ÷ the year's average index ≈ **{{dec1:annualPriceTrendPct}}%** a year.

Sense check: KNBS food and non-alcoholic beverage inflation was 10.8% year on year in November 2026. An 8% trend in the kitchens' own basket is plausible; if the regression had said 25%, you'd investigate before using it.

## Common mistakes

- **Treating R² as proof** that the trend will continue.
- **Extrapolating far beyond the data.**
- **Fitting a straight line to seasonal data.**
- **Confusing correlation with causation** in driver regressions.
- **Ignoring residual patterns.**

## In interviews

*"How would you test whether marketing spend drives sales?"* Regression of sales on spend (and other drivers), read the slope and R², check residuals, and caution that correlation isn't causation: an experiment or a natural comparison is stronger evidence. Mention `LINEST` or Excel's Analysis ToolPak.

## Do it

On the starter workbook's **Price index** sheet, compute SLOPE, INTERCEPT, RSQ and FORECAST.LINEAR for months 13–15. Enter the slope on the **Back-test** sheet. Then chart the index with a linear trendline and check that Excel's trendline equation matches your SLOPE and INTERCEPT.

## Key terms

- **Linear regression**: fitting the best straight line through data.
- **Slope**: the change in the forecast per unit of the driver (here, per month).
- **Intercept**: the line's value when the driver is zero.
- **R²**: the share of variation explained by the line (0 to 1).
- **Residual**: actual minus fitted value.
