---
title: The assumptions book and phasing
minutes: 45
illustration: assumption-trace
caption: Trace the biggest budget line back to its assumptions and their sources. If you can't trace a line, you can't defend it.
---

## One sentence

An assumptions book is the single, documented list of every assumption the budget uses, with its value, unit, source, owner and date, so every budget line can be traced, challenged and updated from one place.

## Explain it simply

When the board asks, "Why is food KES 50.6 million?", you should be able to answer in one breath: *"13,500 meals a day, 170 school days, KES 22.03 a meal: last year's 20.40 plus 8% food inflation."* And for each of those, you should know where it came from.

The assumptions book is where those answers live. It's usually one sheet (or a short document) listing:

- **what** the assumption is,
- its **unit** and **value**,
- its **source** (enrolment list, HR pay scale, KNBS, contract),
- its **owner** (who can change it),
- the **date** it was last updated, and
- a **note on why** if it's a judgement.

This module's proof of mastery is exactly this: *all budget lines trace to a documented assumption.*

## Deep dive

**Types of assumptions.**

- **Volumes**: meals per day, school days, enrolment, number of kitchens.
- **Rates and prices**: food cost per meal, pay scales, gas per meal, rent.
- **Ratios and standards**: meals per cook, delivery frequency.
- **Macro**: inflation, exchange rates, interest rates. Use official sources (KNBS for inflation, CBK for rates) and state the date.
- **Policy**: fees, grant rules, pay-rise policy.

**Judgement assumptions need reasons.** KNBS reported food and non-alcoholic beverage inflation of 10.8% year on year in November 2026. If the budget uses 8% for 2028, write why: expected easing, a contract, a menu change. A reasoned assumption can be defended; a bare number can't.

**One place, linked everywhere.** The assumptions sheet is the model's inputs sheet (module 1.4). Every budget formula links to it. Change food inflation once and every kitchen's budget updates.

**Phasing.** A school year isn't twelve equal months. Phase food, gas and meals by **school days**; phase salaries by payroll months; phase rent evenly; phase one-off costs in the month they happen. Phasing by twelfths makes every holiday month look like an underspend and every term month an overspend, and the monthly variance report becomes noise.

**Sensitivity of key assumptions.** Note which assumptions move the budget most. In this cluster, food per meal and meals per day drive almost three-quarters of cost; a 1% change in food price is worth about KES 0.5 million. Those are the assumptions to watch monthly and to flex in scenarios (module 3.5).

## Worked example

Phasing the Eastlands food budget of {{kes:food}} by school days:

- Term 1 has 62 of the year's {{int:schoolDays}} school days: {{pct:term1Share}} of the year, so **{{kes:term1Food}}**.
- Term 3 has only 45 days: **{{kes:term3Food}}**.
- Splitting evenly by quarter would put {{kes:straightLineQuarter}} in every quarter, including the quarter that contains the long holiday, so term 1 would look badly overspent and the holiday months would look like a saving.

Funding check: parents pay KES 15 a meal, which brings in {{kes:parentIncome}}. The rest, **{{kes:donorNeed}}**, must come from donors. That number belongs in the assumptions book's funding section and in the cash plan (module 2.5).

## Common mistakes

- **Assumptions buried in formulas** (`=meals*20.4*1.08`) instead of on the assumptions sheet.
- **No source or date**, so nobody knows whether a number is current.
- **Judgement calls without a reason.**
- **Phasing by twelfths** for activity that follows the school calendar.
- **Not flagging the few assumptions that matter most.**

## In interviews

*"How do you make sure a budget is defensible?"* Describe an assumptions book with sources, owners and dates; every line linked to it; judgement assumptions explained; phasing that follows the real activity; and a short list of key sensitivities. Offer to walk through one line from total to source: that's exactly what a finance director will test.

## Do it

In the starter workbook, add a **Source / owner / date** for every assumption that doesn't have one, and add a column **Why** for the judgement calls (inflation, meals per cook). Then add a **Phasing** sheet that splits food cost into months using school days, and check that the months add back to the annual figure.

## Key terms

- **Assumptions book**: the documented list of every budget assumption with value, source, owner and date.
- **Volume assumption**: how much activity (meals, days, children).
- **Rate assumption**: the price or cost per unit of activity.
- **Phasing by activity**: splitting the budget by when the work happens (e.g. school days).
- **Key sensitivity**: an assumption whose change moves the budget most.
