---
title: Building a driver tree into the P&L and cash
minutes: 50
illustration: tree-build
caption: Build a driver tree from the top: surplus splits into income and cost, which split into meals, rates and recipes, down to leaves a manager can act on.
---

## One sentence

A driver tree breaks a headline number into its causes, level by level, until every leaf is a measurable driver, and the model is then built from the leaves upward so it flows into the P&L and the cash forecast.

## Explain it simply

Draw the tree from the top down, build the model from the bottom up.

1. **Top**: the number leadership cares about (surplus, or cost per meal).
2. **Split** it with simple maths: surplus = income − cost; cost = variable + fixed; variable = meals × cost per meal.
3. **Keep splitting** until each leaf is something someone counts or controls: meals per day, school days, grams of rice, price per kg, number of cooks.
4. **Build** the spreadsheet in the reverse order: leaves on the drivers sheet, then the calculations, then the P&L.
5. **Add timing** so the same drivers produce cash: when is each item paid or received?

## Deep dive

**Use only four operations.** Each split should be +, −, × or ÷. If you need a complex formula to connect two levels, a driver is missing.

**Make the tree MECE.** The branches at each level should be mutually exclusive (no double-counting) and collectively exhaustive (nothing left out). A quick test: the leaves multiplied and added back up must equal the top number exactly. Build that as a check (module 1.4).

**From P&L to cash.** The same drivers make cash flows once you add **timing drivers**:

- parents pay fees in the month (or a share in arrears);
- donor subsidy arrives in tranches (quarterly in advance, say);
- food suppliers are paid after 30 days (DPO, module 1.2);
- salaries are paid at month-end.

So January's food is a P&L cost in January but a cash payment in February. Because both come from the same meals × recipe drivers, the P&L and cash forecast never disagree about volume.

**Linking to the three statements.** In module 2.4 you'll connect these to a full balance sheet: payables grow with unpaid food, receivables with unpaid fees, and cash closes the loop.

**Keep the tree visible.** Put a simple diagram on the model's cover sheet. It's the fastest way to explain the model to a manager, and it doubles as a map for reviewers.

## Worked example

Kayole's tree in January 2028:

- **Surplus {{kes:surplus}}** = income {{kes:income}} − cost {{kes:cost}}.
- Income = {{int:meals}} meals × KES {{int:incomePerMeal}}.
- Cost = variable ({{int:meals}} × KES {{num:varPerMeal}} = {{kes:variableCost}}) + fixed {{kes:fixed}}.
- Contribution per meal = KES {{int:incomePerMeal}} − KES {{num:varPerMeal}} = **KES {{num:contributionPerMeal}}**.
- Break-even: {{kes:fixed}} ÷ KES {{num:contributionPerMeal}} = **{{int:breakevenMeals}} meals a month**, about {{int:breakevenMealsPerDay}} a day.

Cash in January, with food and gas paid 30 days later: income {{kes:income}} in, fixed costs {{kes:janCashOut}} out, so cash rises by **{{kes:janCashSurplus}}**, far more than the surplus. February then pays January's {{kes:febFoodPayment}} food and gas bill. Same drivers, different timing: that's why a kitchen can look cash-rich in January and tight in February.

**The proof-of-mastery test.** Change three inputs: meals to 4,600 a day, rice to KES 165/kg and cook pay to KES 23,000. A well-built model updates without breaking: meals {{int:changedMeals}}, cost per meal KES {{num:changedCostPerMeal}}, surplus {{kes:changedSurplus}}.

## Common mistakes

- **Branches that overlap**, so a cost is counted twice.
- **A leaf nobody measures**, so it's a guess dressed up as a driver.
- **Separate volume assumptions for the P&L and cash**, so they drift apart.
- **No timing drivers**, so the cash forecast is just the P&L relabelled.
- **No check that the leaves rebuild the top number.**

## In interviews

*"Build me a driver tree for a school-feeding kitchen's cost per meal"* (or a coffee shop's profit, or a bank branch's revenue). Talk through the splits out loud, keep each one to simple maths, and say which leaves you'd watch most. Interviewers are testing structured thinking more than the exact answer.

## Do it

Finish the **Model** sheet so all checks are TRUE. Then add a **Cash** block that pays food and gas the following month, and run the three-input test above. Write in your journal what changed and whether anything broke.

## Key terms

- **Driver tree**: a diagram breaking a headline number into its causes, down to measurable leaves.
- **MECE**: mutually exclusive, collectively exhaustive: no overlaps, nothing missing.
- **Contribution per meal**: income per meal minus variable cost per meal.
- **Break-even volume**: fixed costs ÷ contribution per unit.
- **Timing driver**: a rule for when a cost or income turns into cash.
