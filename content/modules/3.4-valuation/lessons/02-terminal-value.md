---
title: "Terminal value"
minutes: 40
illustration: tv-steps
caption: Step through the terminal value, a cross-check with a multiple, and how much of the value it carries.
---

## One sentence

The terminal value stands for all cash flows after the forecast, usually as FCFF × (1 + g) ÷ (r − g), and it is often most of the value, so its inputs need the most care.

## Explain it simply

A five-year forecast ends; the business doesn't. Rather than forecast forever, assume that after 2032 cash flow grows at a steady rate **g** for ever. A growing perpetuity has a simple value:

Terminal value at end-2032 = FCFF 2032 × (1 + g) ÷ (r − g)

Then discount it back five years like any other cash flow.

A simple version: KES 1,000,000 of cash flow next year, growing 5% a year, at a 15% discount rate is worth 1,050,000 ÷ 0.10 = **{{kes:gordonSimple}}**.

## Deep dive

**g must be modest.** A company can't grow faster than the economy for ever, or it would eventually become the economy. Use a long-run nominal growth rate at or below expected inflation plus real GDP growth, and well below r.

**r − g is fragile.** As g approaches r, the value explodes. Here, a 2-point change in g moves value by 10–13%; in businesses with more of their value in the far future, far more. Always show a sensitivity table.

**Normalise the final year.** The terminal year must be steady state: capex roughly in line with depreciation plus what growth needs, working capital growing with sales, no one-offs. If year 5 includes a big contract or a capex holiday, fix it before applying the formula.

**Growth and reinvestment go together.** Growth needs investment. A business that grows 6% for ever must keep spending on kitchens and working capital. If your terminal FCFF assumes 6% growth with almost no reinvestment, value is overstated.

**Exit multiple method.** Alternatively, terminal value = a multiple × final-year EBITDA. It's quick but imports today's market mood into a forecast of the far future. Best used as a cross-check: work out the multiple your growth formula implies and ask whether it's sensible.

## Worked example

Mlo Bora, r = {{dec1:rPct}}%, g = 6%:

- FCFF 2032: **{{kes:fcff32}}**.
- Terminal value at end-2032: 2,429,002 × 1.06 ÷ 0.13 = **{{kes:tv}}**.
- Implied multiple: TV ÷ 2032 EBITDA ({{kes:ebitda32}}) = **{{dec1:impliedExitMult}}×**. Comparables trade at 4.8–7.0×, so the growth formula is cautious, not aggressive.
- PV of TV: ÷ 1.19⁵ = **{{kes:pvTv}}**, which is **{{dec1:tvShare}}%** of EV.
- At g = 4%: EV **{{kes:evG4}}**. At g = 8%: **{{kes:evG8}}**.

Two-thirds of the value sits beyond 2032. That's normal for a growing business, and it's why the memo should spend most of its words on long-run growth and the discount rate.

## Common mistakes

- **g close to r**, or above long-run economic growth.
- **Not normalising the final year.**
- **Forgetting to discount the terminal value** back to today.
- **Exit multiple with no cross-check** against the growth method.
- **Hiding the terminal value's share** of EV.

## In interviews

*"What share of your DCF is terminal value, and is that a problem?"* "About 64%. Normal for a growing company. I tested it two ways: growth method and implied multiple, and with a growth sensitivity. What would worry me is a share above 85% with an aggressive g."

## Do it

Add the terminal value and its PV to your **Valuation** sheet. Compute its share of EV and the implied EV/EBITDA multiple. Then build the two-way sensitivity table (r 17–21%, g 4–8%).

## Key terms

- **Terminal value**: the value of all cash flows after the forecast.
- **Gordon growth formula**: CF × (1 + g) ÷ (r − g).
- **Steady state**: a normal year with stable growth and reinvestment.
- **Exit multiple**: TV as a multiple of final-year EBITDA.
- **Implied multiple**: the multiple a growth-based TV works out to.
