---
title: Forecasting the income statement
minutes: 50
illustration: is-drivers
caption: Change revenue growth, the cost-of-goods percentage and the salary percentage. Watch 2028 EBITDA and net income respond.
---

## One sentence

Forecast each income-statement line from the driver that really moves it (growth, a percentage of revenue, a fixed amount, or a schedule) and keep depreciation and interest linked to their schedules so the statements stay connected.

## Explain it simply

Line by line, ask one question: **what makes this number move?**

- **Revenue**: last year × (1 + growth), or better, volume × price (module 2.2).
- **Cost of goods sold**: mostly food, so a percentage of revenue (or meals × cost per meal).
- **Salaries**: often a percentage of revenue at a high level, or headcount × pay in a detailed model.
- **Rent**: a fixed amount that rises with the lease.
- **Depreciation**: from the PP&E schedule (lesson 3).
- **Interest**: from the debt schedule (lesson 3).
- **Tax**: profit before tax × tax rate.

Each line uses a driver from the inputs sheet. Nothing is typed into the formulas.

## Deep dive

**Top-down or bottom-up revenue?** A growth rate is quick but hides why revenue grows. For a model you'll defend, build revenue from drivers: schools × pupils × meals per day × days × price. You can still show the implied growth rate as a sense check.

**Percentage-of-revenue is a simplification.** It assumes costs move in proportion to sales. Food does; rent and head-office salaries don't. Treat fixed costs as amounts and variable costs as percentages, so margins improve with scale (operating leverage) the way they do in reality.

**Sense-check margins.** After forecasting, compute gross margin, EBITDA margin and net margin by year. Do they move in ways you can explain? Is the EBITDA margin within the range of comparable businesses? Unexplained jumps usually mean a broken link.

**Tax in practice.** Kenya's corporate rate is 30% for resident companies. Real tax charges differ from PBT × rate because of non-deductible costs, capital allowances and losses brought forward. For a first model, a flat effective rate is fine; note it as a simplification.

**Don't forget below-the-line items** if they exist: interest income on cash, foreign exchange gains or losses, one-off items. Show them separately so the operating trend stays clear.

## Worked example

Mlo Bora, 2028:

- Revenue: 12,000,000 × 1.25 = **{{kes:revenue28}}**.
- Cost of goods sold (55%): {{kes:cogs28}}. Gross profit {{kes:gross28}}.
- Salaries (20%) {{kes:salaries28}}; rent {{kes:rent28}}; other (3%) {{kes:other28}}.
- **EBITDA {{kes:ebitda28}}** ({{pct:ebitdaMargin28}} margin).
- Depreciation (from the PP&E schedule) {{kes:dep28}}: KES 600,000 on the 2027 equipment plus KES 300,000 on 2028's KES 1.5m capex.
- EBIT {{kes:ebit28}}; interest (12% on the opening loan of KES 2m) {{kes:interest28}}; profit before tax {{kes:pbt28}}.
- Tax (30%) {{kes:taxExp28}}; **net income {{kes:ni28}}**.

Net income is slightly *lower* than 2027's KES 1,162,000 despite 25% revenue growth, because depreciation rises with the new capex and rent goes up. That's a real insight the model gives you: growth needs investment, and investment hits profit before it pays back.

If cost of goods sold were 57% instead of 55% (a two-point margin squeeze), 2028 net income would fall to {{kes:ni28hi}}.

## Common mistakes

- **Every cost as a percentage of revenue**, so there's no operating leverage.
- **Depreciation typed in** instead of linked to the PP&E schedule.
- **Interest typed in** instead of linked to the debt schedule.
- **Tax on negative profit**, creating a tax refund the business won't get. Use MAX(0, PBT) × rate unless losses can be used.
- **No margin sense-checks.**

## In interviews

*"How would you forecast revenue for this business?"* Offer both: a quick growth-rate view and a driver-based view (volume × price), and say which you'd use for which purpose. Then: *"What happens to margins as it grows?"* Talk about fixed versus variable costs and operating leverage.

## Do it

On the **Model** sheet, build the income statement for 2028–2032 from **Inputs**. Leave depreciation and interest as links to schedules you'll build next. Check 2028 net income against {{kes:ni28}}.

## Key terms

- **Percentage-of-revenue forecasting**: costs forecast as a share of revenue.
- **Operating leverage**: margins rise with volume because some costs are fixed.
- **EBITDA margin**: EBITDA ÷ revenue.
- **Effective tax rate**: tax charge ÷ profit before tax.
- **Sense check**: testing outputs (margins, growth) for reasonableness.
