---
title: Cost of capital (WACC)
minutes: 45
illustration: wacc
caption: Change the funding mix, the costs and the tax rate. WACC is a weighted average, and debt's cost is cut by the tax it saves.
---

## One sentence

The weighted average cost of capital (WACC) blends what shareholders and lenders each require, weighted by how much of the business they fund, with debt's cost reduced by the tax it saves; it's the hurdle rate a project must beat.

## Explain it simply

Mlo Bora's money comes from two places:

- **Owners (equity)**: they want about 16.7% a year (lesson 3), because they're paid last and take the most risk.
- **The bank (debt)**: it charges 13%. Interest is tax-deductible, so at a 30% tax rate the real cost is only 13% × (1 − 0.3) = 9.1%.

If 60% of the money comes from owners and 40% from the bank, the average cost is:

0.6 × 16.7% + 0.4 × 9.1% = **13.66%**.

That's the WACC. Any project funded in the same mix must earn at least 13.66% to keep both groups happy. Earn more and the extra belongs to the owners: value is created.

## Deep dive

**The formula.** WACC = E/V × k_e + D/V × k_d × (1 − t), where E and D are the values of equity and debt, V = E + D.

**Use market values and target weights.** Theory says weight by market values, not book values. For a private company, use the target long-run mix the business plans to keep, and say so.

**Cost of debt is the rate you'd pay today**, not the rate on old loans. For a listed company with bonds, use the bond's yield to maturity; otherwise, the rate the bank would quote now.

**The tax shield is real only if you pay tax.** A loss-making company (or a tax-exempt NGO) gets no tax benefit, so use the pre-tax cost of debt.

**Why not just borrow everything?** Debt looks cheaper, but more debt makes both debt *and* equity riskier: lenders charge more, and shareholders demand more because they're paid after a bigger interest bill. Past a point, WACC rises again, and financial distress becomes a real cost. That's the core of capital structure theory you'll meet in the CPA Financial Management paper.

**Project risk beats company WACC.** WACC is right for projects as risky as the company's average. A riskier project (a new country, a new product) needs a higher rate; a safer one a lower rate. Using one WACC for everything leads a company to take too many risky projects and too few safe ones.

**NGOs and public bodies.** Food4Education-style organisations don't have shareholders, but capital still has an opportunity cost: donor money could fund something else. Many use a social discount rate or the government borrowing rate. The logic of discounting still holds.

## Worked example

Mlo Bora's inputs: cost of equity **{{dec1:kePct}}%**, pre-tax cost of debt 13%, tax 30%, target mix 60% equity and 40% debt.

- After-tax cost of debt = 13% × 0.7 = **{{dec1:kdPostPct}}%**.
- WACC = 0.6 × {{dec1:kePct}}% + 0.4 × {{dec1:kdPostPct}}% = **{{pct2:wacc}}**.

If Mlo Bora were funded entirely by equity, the hurdle would be {{dec1:waccAllEquityPct}}%. The Ruiru kitchen (IRR 18.3%) would still pass, but with less room to spare.

## Common mistakes

- **Using book values of equity** for weights when market values or a target mix are available.
- **Forgetting the tax shield**, or applying it when the company pays no tax.
- **Using the historical interest rate** on old loans instead of today's rate.
- **Using company WACC for a project that's much riskier** than the company.
- **Mixing currencies**: a dollar cost of capital on shilling cash flows.

## In interviews

*"Why is debt cheaper than equity, and why don't companies use all debt?"* Debt ranks first for repayment and its interest is tax-deductible; but more debt raises the risk of both debt and equity and the chance of financial distress, so beyond a point WACC rises. Bonus: mention that the tax shield only helps a company that pays tax.

## Do it

In the starter workbook, compute WACC in B8 from the **Inputs** sheet. Then build a small table showing WACC for equity weights of 40% to 100%, holding the costs fixed, and write one sentence on what it shows and what it leaves out (costs that change as debt rises).

## Key terms

- **WACC**: the weighted average of the costs of equity and after-tax debt.
- **Cost of debt**: the rate lenders would charge today.
- **Tax shield**: the tax saved because interest is deductible.
- **Target capital structure**: the long-run mix of debt and equity a company plans to keep.
- **Hurdle rate**: the minimum return a project must earn to be accepted.
