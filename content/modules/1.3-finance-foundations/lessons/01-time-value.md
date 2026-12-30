---
title: Time value of money
minutes: 50
illustration: tvm
caption: Move the amount, the rate and the years. Watch money grow forwards (compounding) and shrink backwards (discounting), with the same formula.
---

## One sentence

A shilling today is worth more than a shilling later, because today's shilling can earn a return; compounding moves money forward in time and discounting brings it back.

## Explain it simply

Suppose someone offers you KES 100,000 today or KES 100,000 in a year. Take it today. You could put it in a 364-day Treasury bill and have about KES 109,000 in a year, because the government pays about 9% (the rate at the Central Bank of Kenya's auction results dated 21 December 2026 was 8.9987%).

That 9% is the **price of waiting**. Turn it around: KES 109,000 promised in a year is worth only KES 100,000 today. Moving money **forward** is called **compounding**. Moving it **back** is called **discounting**. Every finance decision you'll ever model — a loan, a lease, a new kitchen, a company valuation — uses this one idea.

The two formulas are mirror images:

- Future value: **FV = PV × (1 + r)ⁿ**
- Present value: **PV = FV ÷ (1 + r)ⁿ**

The number **1 ÷ (1 + r)ⁿ** is called the **discount factor**: what one shilling received in year *n* is worth today.

## Deep dive

**Compounding means earning on your earnings.** At 9%, KES 100,000 becomes 109,000 after a year, then 118,810 (9% on 109,000), and **{{kes:fv5yr}}** after five years. The extra beyond simple interest is interest on interest.

**The rule of 72.** Divide 72 by the rate (in %) to estimate the years to double: at 9%, about **{{num:rule72}} years** (exactly {{num:doubleExact}}). Useful for sense-checking in meetings.

**Annuities: the same payment every period.** Loan repayments, leases and pensions are annuities. Excel's `PMT(rate, nper, pv)` gives the payment. A KES 2,000,000 loan at 12% over 5 years costs **{{kes:loanPmt}}** a year (Excel shows it as negative: cash out). Over five years you pay {{kes:loanTotalPaid}} in total.

**Perpetuities: the same payment forever.** PV = payment ÷ r. KES 900,000 a year forever at 12% is worth **{{kes:perpetuity}}** today. It sounds odd, but terminal values in company valuations (module 3.4) use exactly this idea, with growth added.

**Compounding frequency matters.** "12% a year, compounded monthly" means 1% a month, which grows to **{{pct:monthlyEffective}}** over a year: the **effective annual rate**. Always check whether a rate is nominal or effective, especially with Kenyan digital loans quoted per month.

**Excel's functions** follow a cash-flow sign convention: money you receive is positive, money you pay is negative. `FV(9%, 5, 0, -100000)` returns +153,862. Get the signs wrong and the answer flips sign; that's a classic interview trap.

## Worked example

You're comparing two ways a school could settle a KES 1,000,000 meal bill:

1. Pay KES 1,000,000 in three years.
2. Pay KES 700,000 today.

At a 12% discount rate, the three-year payment is worth 1,000,000 × 1 ÷ 1.12³ = 1,000,000 × {{dec:df3yr12}} = **{{kes:pv3yr12}}** today. Option 2 gives Mlo Bora KES 700,000 today, which is slightly *less* than {{kes:pv3yr12}}. So the deferred payment is worth more to Mlo Bora, *if* the school is certain to pay and 12% is the right rate. If there's a real chance the school won't pay in three years, the cash today looks better. That judgement about risk is lesson 3.

## Common mistakes

- **Adding cash flows from different years** as if they were the same money.
- **Mixing periods**: a monthly cash flow discounted at an annual rate.
- **Ignoring Excel's sign convention**, so PV or PMT comes out with the wrong sign.
- **Confusing nominal and effective rates.** 1% a month is not 12% a year; it's about 12.7%.
- **Using a rate that doesn't match the risk** of the cash flows.

## In interviews

Short mental-maths questions are common: *"Roughly what's KES 1 million in five years worth today at 10%?"* (About 620,000, because 1.1⁵ ≈ 1.61.) Or: *"Would you rather have 100 today or 110 next year?"* The right answer is "it depends on my opportunity cost and the risk": if I can earn more than 10% safely, take the 100.

## Do it

In Excel, build a one-page TVM sheet: FV of KES 100,000 at 9% for 1 to 10 years (one formula copied down), the discount factor for each year, the payment on a KES 2,000,000 loan at 12% over 5 years with `PMT`, and the effective annual rate of 1% a month. Check them against this lesson.

## Key terms

- **Time value of money**: money today is worth more than the same amount later, because it can earn a return.
- **Compounding**: moving money forward in time; earning interest on interest.
- **Discounting**: moving money back in time to find its present value.
- **Discount factor**: 1 ÷ (1 + r)ⁿ; the value today of one shilling in year n.
- **Annuity**: a fixed payment each period for a set number of periods.
- **Effective annual rate**: the true yearly rate once compounding within the year is included.
