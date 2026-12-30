---
title: What drivers are, and why they beat line items
minutes: 45
illustration: driver-tree
caption: Move the meals per day, rice price and portion, beans price and the subsidy. Cost per meal and the monthly surplus respond the way the real kitchen would.
---

## One sentence

A driver is an operational quantity or rate that causes a financial result (meals served, grams per portion, price per kg), and driver-based planning builds the numbers from those causes instead of typing in the totals.

## Explain it simply

There are two ways to budget food for a kitchen.

- **Line-item**: "Food: KES 2.2 million." Where did that come from? Last year plus a bit.
- **Driver-based**: "88,000 meals × (75 g of rice at KES 150/kg + 40 g of beans at KES 170/kg + oil + vegetables)." Every part is something a kitchen manager recognises and can act on.

When rice goes up 10%, the driver-based model tells you the effect at once: about KES 99,000 a month for this kitchen. The line-item model can't tell you anything, because it doesn't know rice exists.

Drivers turn finance numbers into **operations language**. That makes them easier to understand, easier to challenge and much faster to update.

## Deep dive

**Good drivers are:**

- **Causal**: they actually cause the cost or revenue (meals cause food cost; head-office rent doesn't).
- **Measurable**: someone already counts them (enrolment, deliveries, kg bought).
- **Controllable or at least visible**: a manager can influence or see them early.
- **Few**: a handful of drivers usually explains most of the result. A model with 200 drivers is a line-item model in disguise.

**Volume drivers and rate drivers.** Most lines are *volume × rate*: meals × cost per meal; cooks × pay; deliveries × cost per trip. Separating them is what makes variance analysis possible later: was it more meals (volume) or dearer food (rate)? (Module 2.3.)

**Fixed, variable and step costs.** Food is variable (moves with meals). Rent is fixed. Cooks are a *step* cost: fixed until meals rise past a threshold, then you hire another (one per 400 meals in module 2.1). Model each the way it really behaves.

**Leading indicators.** Some drivers tell you about the future: enrolment lists before term, signed school contracts, supplier price quotes, KNBS food inflation. Tracking them lets the forecast move before the costs do.

**Where line items are fine.** Small, stable, contractual costs (audit fee, insurance) don't need drivers. Use drivers where the money is and where things change.

## Worked example

Kayole kitchen, January 2028: **{{int:meals}}** meals (4,400 a day × 20 days).

Recipe per meal:

- Rice 75 g × KES 150/kg = KES {{num:riceCost}}
- Beans 40 g × KES 170/kg = KES {{num:beansCost}}
- Oil 8 ml × KES 330/litre = KES {{num:oilCost}}
- Vegetables 30 g × KES 80/kg = KES {{num:vegCost}}

Ingredients **KES {{num:ingredientsPerMeal}}** a meal, plus gas KES 1.80 = **KES {{num:varPerMeal}}** variable cost per meal. Fixed costs (11 cooks and overheads) are {{kes:fixed}}.

Total cost {{kes:cost}}, or **KES {{num:costPerMeal}} a meal**. Income at KES {{int:incomePerMeal}} a meal (fee plus subsidy) is {{kes:income}}, so the surplus is **{{kes:surplus}}**.

Rice is {{pct:riceShareOfIngredients}} of the ingredient cost, so rice price and rice portion are the two leaves to watch most closely.

## Common mistakes

- **Picking drivers nobody measures**, so the model can't be updated.
- **Too many drivers**, so the model is slow and nobody understands it.
- **Treating step costs as variable**, so the model hires 0.3 of a cook.
- **Mixing units**: grams with kilograms, ml with litres.
- **Driver-based revenue but line-item costs**, so the margin can't respond to volume.

## In interviews

*"What's driver-based planning, and why use it?"* Define it with one example (meals × recipe × price), give the benefits (faster updates, operational ownership, clear variance analysis), and the risk (too many drivers). Then mention leading indicators: they're what make a forecast useful.

## Do it

Download the starter workbook. On **Model**, build the January P&L for Kayole using only the **Drivers** sheet: SUMPRODUCT for the recipe, fixed costs, income and surplus. The checks turn TRUE when the surplus ({{kes:surplus}}) and cost per meal are right.

## Key terms

- **Driver**: an operational quantity or rate that causes a financial result.
- **Volume driver**: how much activity (meals, deliveries).
- **Rate driver**: the price or usage per unit (KES per kg, grams per meal).
- **Step cost**: fixed until activity crosses a threshold, then jumps.
- **Leading indicator**: a driver that signals future results early.
