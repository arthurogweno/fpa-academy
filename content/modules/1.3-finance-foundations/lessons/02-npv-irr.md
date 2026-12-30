---
title: NPV and IRR
minutes: 50
illustration: npv-irr
caption: Change the discount rate, how much cash the kitchen produces and what it costs. Each bar is one year's cash in today's money; the total is the NPV. IRR is where the total hits zero.
---

## One sentence

Net present value (NPV) adds up a project's cash flows in today's money after subtracting the investment; if it's positive, the project earns more than its cost of capital and creates value.

## Explain it simply

Mlo Bora wants to build a new kitchen. It costs KES 26 million today (equipment plus stock and receivables to get started) and should bring in cash for five years.

To decide, you can't just add the cash up. A shilling in year 5 is worth less than a shilling today (lesson 1). So you:

1. Discount each year's cash flow back to today, using the return investors expect (the **discount rate**).
2. Add them up.
3. Subtract what you pay today.

What's left is the **NPV**. Positive: the kitchen earns more than investors require, so it adds value. Negative: they'd be better off with their money elsewhere.

The **internal rate of return (IRR)** asks the question the other way round: *what return does this kitchen earn?* It's the discount rate that makes NPV exactly zero. If IRR is above the required return, the project passes.

## Deep dive

**The NPV rule.** Accept projects with NPV > 0. NPV is in shillings, so it tells you *how much* value is created, and NPVs add up across projects.

**Excel.** `=NPV(rate, values)` assumes the first value arrives at the **end of year 1**. So the year-0 outlay goes outside: `=-26000000 + NPV(13.66%, C6:G6)`. Putting year 0 inside NPV() discounts it by a year and is one of the most common modelling errors in the world. `=IRR(B6:G6)` includes year 0. For irregular dates, use `XNPV` and `XIRR`.

**IRR's traps.**

- **Scale.** A tiny project can have a huge IRR and add little value. Prefer NPV when choosing between projects.
- **Timing.** Two projects with the same IRR can have very different NPVs if cash arrives at different times.
- **Multiple IRRs.** If cash flows change sign more than once (e.g. a big decommissioning cost at the end), there can be more than one IRR, or none.
- **Reinvestment.** IRR implicitly assumes interim cash is reinvested at the IRR itself, which is often unrealistic. Modified IRR (`MIRR`) fixes that.

**Payback period** counts years until the cash flows repay the outlay. It ignores the time value of money and everything after payback, but boards like it because it speaks to risk and liquidity. Show it *alongside* NPV, never instead of it.

**Profitability index (PI)** = PV of future cash flows ÷ outlay. Useful when capital is rationed: rank projects by value per shilling invested.

## Worked example

The Ruiru kitchen's cash flows (KES): year 0 {{kes:outlay}} out; years 1 to 5: {{kes:cf1}}, {{kes:cf2}}, {{kes:cf3}}, {{kes:cf4}}, {{kes:cf5}} (year 5 includes KES 2m salvage and KES 1m working capital coming back).

At Mlo Bora's cost of capital of **{{pct2:wacc}}** (lesson 4):

- Year 1 in today's money: 6,000,000 ÷ 1.1366 = {{kes:pv1}}, and so on for each year.
- **NPV = {{kes:npv}}**: positive, so build.
- **IRR = {{pct:irr}}**, above {{pct2:wacc}}, so the two measures agree.
- Payback: {{dec1:payback}} years. Profitability index: {{dec:pi}}.

Notice that adding the raw cash flows gives {{kes:sumFlows}}, more than five times the NPV. That's what ignoring the time value of money does.

How sensitive is the answer to the discount rate? At 10% NPV is {{kes:npvAt10}}; at 20% it's {{kes:npvAt20}}. The rate where it crosses zero is the IRR.

## Common mistakes

- **Putting the year-0 cash flow inside Excel's NPV()**, which discounts it by a year.
- **Choosing the project with the highest IRR** rather than the highest NPV when they compete.
- **Including sunk costs** (money already spent, such as last year's feasibility study).
- **Including financing cash flows** (loan draws and interest) in project cash flows; the discount rate already reflects financing.
- **Forgetting working capital and salvage.**

## In interviews

*"NPV or IRR: which do you trust more, and why?"* NPV, because it measures value in shillings and has no scale, timing or multiple-IRR problems; IRR is a useful headline that people understand. Then the practical twist: *"How would you present this to a non-finance board?"* NPV for the decision, IRR and payback as easy-to-grasp support, and a sensitivity showing what has to go wrong for the answer to flip.

## Do it

In the starter workbook, lay out the six years of cash flows, then compute NPV with `=B6+NPV(WACC, C6:G6)` and IRR with `=IRR(B6:G6)`. Check NPV equals {{kes:npv}}. Then deliberately put B6 inside NPV() and note how much the answer moves.

## Key terms

- **NPV**: the present value of future cash flows minus the investment today.
- **IRR**: the discount rate at which NPV equals zero.
- **Payback period**: years until cumulative cash flows repay the outlay.
- **Profitability index**: present value of future cash flows ÷ initial outlay.
- **Sunk cost**: money already spent that doesn't change with the decision; ignore it.
