---
title: Seasonality and FORECAST.ETS
minutes: 50
illustration: seasonality
caption: Step through building seasonal indices by hand, then see what Excel's FORECAST.ETS does for you.
---

## One sentence

Seasonal indices measure how much bigger or smaller each month typically is than average, and forecasts multiply next year's average by those indices; Excel's FORECAST.ETS does this automatically with exponential smoothing.

## Explain it simply

In school feeding, August is always tiny and June is always big. To forecast, you need to know **how** tiny and **how** big.

1. For each year, divide each month by that year's monthly average. August 2027: 91 ÷ 265 ≈ 0.34.
2. Average those ratios across years. That's the month's **seasonal index**.
3. Forecast next year's average month (with growth).
4. Multiply by each month's index.

The result is a forecast that knows about holidays.

## Deep dive

**Classical decomposition.** Value = level × trend × seasonal × noise (multiplicative), or level + trend + seasonal + noise (additive). Multiplicative suits school meals: holidays cut meals by a *proportion*, and the gap grows as the programme grows.

**Deseasonalising.** Dividing each month by its index gives a "seasonally adjusted" series, which shows the underlying trend. You can then fit a regression (lesson 2) to the adjusted series and re-apply the indices.

**FORECAST.ETS.** Excel's exponential triple smoothing (the AAA version of ETS) updates level, trend and seasonality as each new data point arrives, giving more weight to recent data. Syntax: `=FORECAST.ETS(target_date, values, timeline, [seasonality], [data_completion], [aggregation])`. Leave seasonality blank to let Excel detect it, or set 12 for monthly data with a yearly pattern. `FORECAST.ETS.CONFINT` gives the confidence interval; `FORECAST.ETS.SEASONALITY` returns the season length Excel detected.

**Forecast Sheet.** Data → Forecast Sheet builds an ETS forecast and chart with confidence bounds in a few clicks. Good for a first look; check the seasonality it chose.

**Requirements and pitfalls.** ETS needs a regular timeline (consistent intervals) and at least two full seasons to learn a yearly pattern well. It can't know about events that aren't in the history (a new contract next month); add those with judgement or drivers. And it can produce forecasts that look precise but aren't: always back-test (lesson 4).

**Calendar effects.** School terms move a little each year, and Easter moves. If a term starts a week earlier, monthly indices shift. For high-stakes forecasts, forecast school days (a driver) and meals per day, rather than raw months.

## Worked example

Seasonal indices from 2026 and 2027 (ratio to each year's monthly average, then averaged):

- January **{{num:idxJan}}**, April **{{num:idxApr}}**, August **{{num:idxAug}}**, December **{{num:idxDec}}**.

Next year's average month: 2027's {{num:avgMonth27}} thousand × (1 + {{dec1:yoyGrowthPct}}% growth).

- **January 2028 forecast ≈ {{num:fcJan28}}** thousand meals.
- **April 2028 forecast ≈ {{num:fcApr28}}** thousand meals.

Run `FORECAST.ETS` on the same 24 months for 2028 and compare. If the two disagree a lot, find out why before choosing (often ETS weights the most recent months more heavily).

## Common mistakes

- **Additive seasonality** on a series where the seasonal swing grows with the level.
- **Fewer than two full seasons** of data for ETS.
- **Irregular timelines** (missing months), which ETS needs completed.
- **Trusting Forecast Sheet's output** without checking the detected seasonality.
- **Ignoring calendar shifts** in term dates.

## In interviews

*"Our sales are seasonal. How would you forecast them?"* Seasonal indices or ETS, with a back-test against a seasonal-naive baseline, and a note on calendar effects and known future events. Showing both the manual method and the Excel function signals that you understand the tool, not just the button.

## Do it

On the **Meals** sheet, compute seasonal indices from the two years, forecast 2028 by month, and compare with `FORECAST.ETS` (seasonality 12). Note the three months where they differ most and why.

## Key terms

- **Seasonal index**: a month's typical size relative to the average month.
- **Deseasonalised series**: values divided by their seasonal index.
- **Multiplicative seasonality**: seasonal swings proportional to the level.
- **Exponential smoothing**: forecasting that weights recent data more heavily.
- **FORECAST.ETS**: Excel's exponential triple smoothing function for trend and seasonality.
