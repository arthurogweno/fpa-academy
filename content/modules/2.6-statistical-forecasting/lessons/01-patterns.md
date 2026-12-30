---
title: Time-series patterns and simple baselines
minutes: 40
illustration: patterns
caption: Step through the four patterns inside a monthly series (level, trend, seasonality and noise) using two years of a cluster's meals.
---

## One sentence

Statistical forecasting starts by seeing the patterns in past data (level, trend, seasonality and noise) and by setting simple baseline forecasts that any more sophisticated method must beat.

## Explain it simply

Look at two years of meals served by a kitchen cluster, month by month (thousands):

- **2026**: 278, 279, 284, 90, 298, 302, 301, 83, 299, 314, 221, 58.
- **2027**: 313, 327, 317, 104, 336, 343, 344, 91, 344, 349, 254, 63.

Four things are going on:

1. **Level**: a normal month is around 300,000 meals.
2. **Trend**: 2027 is higher than 2026: new schools joined.
3. **Seasonality**: April, August and December collapse. They're school holidays.
4. **Noise**: small random wobbles you can't predict.

A forecast should project the first three and ignore the fourth.

Before anything clever, set **baselines**:

- **Naive**: next month = this month.
- **Seasonal naive**: next August = last August.
- **Moving average**: next month = average of the last three.

If your fancy model can't beat these, it isn't adding anything.

## Deep dive

**Plot first.** A line chart of the series shows trend, seasonality and outliers instantly. Most forecasting mistakes come from not looking at the data.

**Why baselines matter.** They're quick, transparent and often surprisingly good. They also expose patterns: if seasonal naive beats naive easily, the data is seasonal.

**Moving averages smooth noise but lag.** A three-month moving average for March 2027 is (313 + 327 + 317) ÷ 3 = **{{num:ma3Mar27}}**. For April it's {{num:ma3Apr27}}: but actual April was only **{{int:apr27}}**. Moving averages can't anticipate a holiday; they're for series without strong seasonality.

**Growth rates.** Year-on-year (YoY) growth compares the same period a year apart, which removes seasonality: 2027 meals were **{{dec1:yoyGrowthPct}}%** above 2026 (total {{int:total27}} vs {{int:total26}} thousand). Month-on-month growth is dominated by seasonality in a series like this.

**Real data example: Kenya's CPI.** KNBS reported the overall CPI at 147.08 in November 2025 and 158.30 in November 2026, so year-on-year inflation was **{{dec1:cpiYoyNov26}}%**, matching the 7.6% headline. Month on month (157.60 in October 2026 to 158.30), it rose **{{num:cpiMomNov26}}%**. The YoY figure is what's quoted because it strips out seasonal food-price swings.

**Outliers and breaks.** A strike, a closure or a new contract creates a one-off spike or a permanent shift. Mark them; don't let one strange month drive the forecast.

## Worked example

Forecasting August 2027 from data up to June 2027:

- **Naive**: June's value, 343: wildly wrong (actual was {{int:aug27}}).
- **Seasonal naive**: August 2026, 83: closer, but too low because of growth.
- **Seasonal naive with growth**: 83 × (1 + 13.7%) ≈ {{num:fcAug27SnaiveG}}: within a few thousand of actual.

The lesson in one sentence: the right baseline depends on the patterns in the data, and in school feeding, seasonality is the biggest one.

## Common mistakes

- **Not plotting the data first.**
- **Using naive or moving averages on seasonal data.**
- **Quoting month-on-month growth** for a seasonal series.
- **Letting one outlier** (a strike month) distort the forecast.
- **No baseline**, so nobody knows whether a model is any good.

## In interviews

*"How would you forecast next year's monthly revenue?"* Start with "plot the history and look for trend and seasonality", set a seasonal-naive baseline, then describe a method that captures trend and seasonality, and say how you'd measure accuracy. Mentioning a baseline shows maturity.

## Do it

Download the starter workbook. On the **Meals** sheet, chart the 24 months. Then compute the three baselines for July–December 2027 using only data up to June 2027. Keep them for lesson 4.

## Key terms

- **Time series**: data recorded at regular intervals (monthly meals, CPI).
- **Trend**: the long-run direction of a series.
- **Seasonality**: a pattern that repeats every year (or week, or day).
- **Baseline forecast**: a simple method (naive, seasonal naive) that others must beat.
- **Year-on-year growth**: change versus the same period a year earlier.
