---
title: Risk, return and the CAPM
minutes: 50
illustration: capm
caption: Set the risk-free rate, the beta and the equity risk premium. The cost of equity is the safe return plus a reward for the risk investors can't diversify away.
---

## One sentence

Investors demand a higher return for taking more risk, and the capital asset pricing model (CAPM) prices that risk as the risk-free rate plus beta times the equity risk premium.

## Explain it simply

You can lend to the Government of Kenya for a year at about 9% (the 364-day Treasury bill). That's as close to "safe" as it gets in shillings. Why would anyone put money into a catering company instead? Only if they *expect* to earn more, to be paid for the risk that things go wrong.

So the return investors require has two parts:

1. **The safe return** (risk-free rate): what you'd get anyway.
2. **A reward for risk** (risk premium): extra for the chance of losing.

But not all risk counts. If you own shares in thirty different businesses, one bad harvest or one lost contract hits one company and is balanced by others. That **diversifiable** risk can be removed for free, so the market doesn't pay you for it. What's left is **market risk**: the economy slows, interest rates rise, everyone suffers together. **Beta** measures how much a company moves with the market:

- beta 1: moves with the market;
- beta above 1: swings more (airlines, banks);
- beta below 1: steadier (utilities, food staples).

## Deep dive

**Expected return and risk.** With outcomes and probabilities, expected return = Σ probability × return. Risk is usually measured by standard deviation: how widely outcomes spread around the expectation. Example: a 60% chance of +20% and a 40% chance of −5% gives an expected return of **{{dec1:expReturnPct}}%** and a standard deviation of about **{{dec1:sdReturnPct}}%**.

**The CAPM.** Cost of equity = r_f + β × (market return − r_f). The bracket is the **equity risk premium (ERP)**: the extra return investors expect from the stock market over the risk-free rate.

**Inputs in practice (Kenya).**

- *Risk-free rate*: a Kenya government security in shillings, matched to the horizon of the cash flows. For a short teaching case we use the 364-day bill (**{{dec1:rfPct}}%**, rounded from the CBK auction results dated 21 December 2026). Long-term project valuations usually use a longer government bond yield.
- *Beta*: estimated by regressing a share's returns on the market's (for example the NSE All Share Index), or borrowed from comparable listed companies when your company isn't listed.
- *Equity risk premium*: no one observes it directly. Practitioners use historical averages, implied premiums or published country estimates (Aswath Damodaran publishes a widely used free dataset each January). In this module we **assume 7%** for teaching; always state your ERP and its source.

**What CAPM is good and bad at.** It's simple, widely used and gives a defensible number for a board paper. But beta is unstable, the ERP is a judgement, and small or private companies carry risks CAPM ignores. Many analysts add a size or company-specific premium, and they say so explicitly.

**Why FP&A cares.** The cost of equity feeds WACC (lesson 4), which becomes the hurdle rate for every capex case you'll write. If you can't defend the rate, you can't defend the NPV.

## Worked example

Mlo Bora is private, so we borrow a beta of **1.1** from listed food and catering companies.

Cost of equity = {{dec1:rfPct}}% + 1.1 × 7% = **{{dec1:kePct}}%**.

If you used a beta of 0.8 instead (a steadier business), cost of equity would be **{{dec1:keBeta08Pct}}%**. That two-point gap can flip a marginal project's NPV, which is why the beta choice needs a sentence of justification in your memo.

## Common mistakes

- **Using a US Treasury yield as the risk-free rate for shilling cash flows.** Match the currency.
- **Thinking all risk is rewarded.** Only market (non-diversifiable) risk earns a premium under CAPM.
- **Treating beta as fixed.** It changes over time and depends on the period and index used.
- **Hiding the ERP assumption.** State it and its source.
- **Using the cost of equity to discount a whole project funded partly by debt.** That's WACC's job.

## In interviews

*"How would you estimate the cost of equity for a private Kenyan company?"* Walk through CAPM: shilling risk-free rate from CBK, beta from comparable listed companies (adjusted for their debt), an ERP with a stated source, and a possible size or specific-risk premium, explained. Then say how sensitive the answer is.

## Do it

In the starter workbook's **Your work** sheet, compute the cost of equity in B7 from the **Inputs** sheet. Then build a small table of cost of equity for betas 0.6 to 1.6 in steps of 0.2.

## Key terms

- **Risk-free rate**: the return on a government security in the same currency; the safe return.
- **Beta**: how much a company's returns move with the market.
- **Equity risk premium**: the extra return expected from equities over the risk-free rate.
- **CAPM**: cost of equity = risk-free rate + beta × equity risk premium.
- **Diversifiable risk**: company-specific risk that disappears in a spread portfolio and earns no premium.
