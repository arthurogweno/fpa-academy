---
title: "The discount rate"
minutes: 40
illustration: rate
caption: Step through building the discount rate from the risk-free rate, beta and the equity risk premium.
---

## One sentence

The discount rate is the return investors need for the risk of these cash flows, built from a local risk-free rate plus a premium for risk, and weighted for debt where the business has it.

## Explain it simply

Why should a shilling in 2032 be worth less than one today? Because you could invest today's shilling safely, and because the 2032 shilling might not arrive.

The rate has two parts:

- **Risk-free rate**: what the Government of Kenya pays in shillings over a similar horizon. For a long valuation, use a long bond yield. Kenya's 10-year yield moved between about 11% and 12.5% during 2026. We use **12%**, rounded, as a teaching figure.
- **Risk premium**: extra return for the risk of owning a business. With CAPM: beta × equity risk premium (ERP). Beta 1.0, ERP 7%.

Cost of equity = 12% + 1.0 × 7% = **{{dec1:rPct}}%**.

## Deep dive

**WACC when there's debt.** For a company with lasting debt, discount FCFF at the weighted average cost of capital:

WACC = E/(D+E) × cost of equity + D/(D+E) × cost of debt × (1 − t)

Use target (long-run) weights at market values, not today's book values. Mlo Bora repays its loan during the forecast, so its long-run structure is all equity; the cost of equity is its WACC.

**Match currency and inflation.** Shilling cash flows → shilling rates. Dollar cash flows → dollar rates. Never mix a dollar risk-free rate with shilling forecasts.

**Beta for a private company.** No share price, so borrow betas from listed comparables, remove their debt effect (unlever), then apply your target debt (relever). Small private firms sometimes get an extra premium; if you add one, say why and how much.

**Sources and dates.** Write the date and source next to every input: "10-year yield ≈ 12%, rounded from 2026 levels (CBK yield curve; Trading Economics)". Rates move; your valuation should say when it was true.

**Sensitivity.** Show EV at ±2 points. The discount rate is a judgement, and the reader needs to see how much it matters.

## Worked example

- rf 12% + 1.0 × 7% = **{{dec1:rPct}}%**.
- EV at 19%: **{{kes:ev}}**.
- At 17%: **{{kes:evR17}}**. At 21%: **{{kes:evR21}}**.

A 2-point swing moves value by about 15% down or 20% up. The memo should state the range and what would move you within it (for example, if bond yields fall further, the low end becomes less likely).

## Common mistakes

- **A dollar or US rate** for shilling cash flows.
- **Book-value weights** in WACC.
- **Using the cost of debt for equity cash flows**, or the reverse.
- **No source or date** on the risk-free rate.
- **Spurious precision**: 19.137% suggests certainty nobody has.

## In interviews

*"How would you get a discount rate for a private Kenyan company?"* Shilling 10-year government yield (source, date); beta from listed comparables, unlevered and relevered; an ERP with a stated source; any size premium justified; WACC at target weights if it carries debt. Then: "and I'd show the valuation at ±2 points."

## Do it

On the **Inputs** sheet, add a source and date for the risk-free rate from the latest CBK weekly bulletin or yield curve. Rebuild the discount rate from inputs, and check your sensitivity table.

## Key terms

- **Risk-free rate**: the yield on local-currency government debt.
- **Equity risk premium (ERP)**: extra return investors want for equities over bonds.
- **Beta**: how risky a business is relative to the market.
- **CAPM**: rf + beta × ERP.
- **WACC**: the weighted cost of equity and after-tax debt.
