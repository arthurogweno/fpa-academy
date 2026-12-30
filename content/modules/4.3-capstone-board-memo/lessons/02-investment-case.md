---
title: "The investment case: NPV, IRR and payback"
minutes: 50
illustration: kitchen
caption: Move contribution per meal, fixed costs, capex and the hurdle rate to see NPV per kitchen and for all ten.
---

## One sentence

NPV says whether the investment adds value at the hurdle rate, IRR says what return it earns, and payback says how long the money is at risk; a board wants all three, with the assumptions behind them.

## Explain it simply

Per kitchen, from lesson 1's drivers:

| Year | Cash flow | PV at 14% |
| --- | --- | --- |
| 1 | {{kes:cf1}} | KES 421,053 |
| 2 | {{kes:cf2}} | KES 1,100,339 |
| 3–10 | {{kes:cf3}} a year | KES 7,138,910 in total |

- PV of ten years: KES 8,660,301. Less capex KES 8,000,000 = **NPV {{kes:npvKitchen}}** per kitchen.
- Ten kitchens: **{{kes:npvAll}}**.
- **IRR {{dec1:irrPct}}%**, against a 14% hurdle.
- **Payback {{dec1:paybackYears}} years**: cumulative cash reaches KES 8m early in year 6.

Verdict on the base case: yes, but by a thin margin.

## Deep dive

**NPV is the decision rule.** Positive NPV at the right rate means value is created. IRR helps explain, but can mislead with unusual cash flows or when comparing projects of different sizes.

**Payback is a risk measure, not a value measure.** It ignores cash after payback and the time value of money. Boards like it because it shows how long capital is exposed; NGOs with donor cycles care about it too.

**Terminal value or not?** We assume kitchens run ten years and stop, with no residual value. That's cautious; say so. Adding a residual value would raise NPV.

**Sensitivities.** Move the sliders:

- Contribution KES 4: NPV **{{kes:npv4}}** per kitchen. KES 6: **{{kes:npv6}}**.
- Hurdle 12%: **{{kes:npvR12}}**. Hurdle 16%: **{{kes:npvR16}}**.

Contribution per meal is the driver that matters. That tells you where to spend diligence: fee collection, grant terms, food prices.

**Impact per shilling.** KES 80m buys 7.6m meals a year at full capacity. Compare with alternatives the board could fund.

## Worked example

In Excel: discount factors `=1/(1+$r)^year`; NPV `=SUMPRODUCT(cashflows, factors) − capex`; IRR `=IRR({−8000000, 480000, 1430000, 2000000, …})`; payback from the cumulative cash row (`=year before + shortfall ÷ next year's cash flow`): 5 + (8,000,000 − 7,910,000) ÷ 2,000,000 = **{{dec1:paybackYears}}**.

## Common mistakes

- **IRR alone**, without NPV.
- **Payback presented as value.**
- **No ramp-up**: assuming full capacity in year 1 overstates value.
- **Hard-coded cash flows** instead of drivers.
- **Mixing nominal cash flows with a real rate** (module 1.3).

## In interviews

Give all three in one breath: "NPV KES 0.66m a kitchen at 14%, IRR 15.8%, payback 5 years. Positive but thin; contribution per meal is the swing factor." Then go to risks.

## Do it

Build the **Appraisal** sheet in the starter workbook with formulas. Check NPV and payback turn the checks TRUE. Add IRR and a sensitivity table for contribution (KES 4–6) against the hurdle rate (12–16%).

## Key terms

- **NPV**: present value of cash flows minus the investment.
- **IRR**: the discount rate at which NPV is zero.
- **Payback**: years until cumulative cash repays the investment.
- **Ramp-up**: the period before full capacity.
- **Residual value**: what assets are worth at the end of the horizon.
