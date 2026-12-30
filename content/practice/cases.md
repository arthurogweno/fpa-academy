<!-- case 1 -->
# Build next year's budget and find the biggest risk
workbook: case1
minutes: 90

## Brief
You're the FP&A analyst for Lishe Bora, a cluster of two school-feeding kitchens. The **Inputs** sheet gives the 2028 actual P&L drivers and six drivers for 2029. Build the 2029 budget on the **Budget** sheet, compare it with 2028, and say in three lines where the biggest risk is and what you'd do about it.

## Model answer
**Budget (KES).** Meals {{int:c1_meals29}} (+5%). Income {{kes:c1_inc29}} (fee 16 + grant 15 = KES 31 a meal). Food {{kes:c1_foodCost29}} (KES {{num:c1_food29}} a meal after 8% inflation). Gas {{kes:c1_gasCost29}}. Salaries {{kes:c1_sal29}}. Overheads KES 1,200,000. **Surplus {{kes:c1_surplus29}}** ({{dec1:c1_margin29}}% margin), against {{kes:c1_surplus28}} in 2028. Cost per meal rises to KES {{num:c1_cpm29}}.

**Why the surplus falls.** Food inflation adds more than the fee increase and extra meals bring in.

**Biggest risk.** A 10% move against each driver changes the surplus by: food price {{kes:c1_sensFood}}; parent fees {{kes:c1_sensFee}}; donor grant {{kes:c1_sensGrant}}; meals {{kes:c1_sensMeals}}; gas {{kes:c1_sensGas}}; a 3-point higher pay award {{kes:c1_sensPay}}. **Food price is the biggest risk:** an overrun of {{dec1:c1_foodBreakeven}}% on food would wipe out the whole surplus.

**Three lines for the manager.** "The 2029 budget shows a KES 4.5m surplus, down from KES 5.5m, because food inflation outpaces the fee increase. The biggest risk is food prices: a further 12% rise would eliminate the surplus. I recommend fixed-price contracts for rice and beans for the first two terms, a monthly food-price trigger, and a menu-costing review if prices run 5% over budget."

## Rubric
* Budget built from drivers with formulas; 2028 and 2029 surpluses right ("All checks" TRUE)
* Explains why the surplus changes
* Sensitivity for all six drivers, ranked
* Names food price as the biggest risk, with the break-even overrun
* Three-line recommendation with actions and a trigger

<!-- case 2 -->
# Explain a 12% cost overrun from a messy dataset
workbook: case2
minutes: 90

## Brief
Kayole's March food and gas spend came in at KES 1,120,000 against a KES 1,000,000 budget: 12% over. The **Purchases export** is messy: mixed category names, amounts typed as text, a blank row, a TOTAL row, and at least one problem payment. Clean it (Power Query, pandas or formulas), explain the overrun by cause, and recommend three actions.

## Model answer
**Clean first.** Remove the blank row and the TOTAL row ({{int:c2_dataRows}} payment rows remain). Map "rice", "RICE", "rice " to Rice; "Veg", "VEG", "veg", "Vegetables" to Vegetables; "Cooking oil" and "Oil" to Oil; "LPG gas" and "Gas" to Gas. Convert "KES 125,000" and " 42500 " to numbers. The reported total is {{kes:c2_reported}}.

**The duplicate.** Invoice INV-121 (KES 35,000, rice) was paid twice, on 23 and 26 March: **{{kes:c2_duplicate}}** of the overrun is a duplicate payment, not consumption. Clean total: **{{kes:c2_cleanTotal}}**, a true overrun of {{kes:c2_trueOverrun}} ({{dec1:c2_trueOverrunPct}}%).

**By cause (clean, vs budget).** Rice +{{int:c2_riceVar}} ({{dec1:c2_riceOverPct}}% over); vegetables +{{int:c2_vegVar}}, all of it from two cash purchases at Mama Mboga ({{kes:c2_emergencyVeg}}) when the planned delivery wasn't enough; oil +{{int:c2_oilVar}}; gas +{{int:c2_gasVar}}; beans {{int:c2_beansVar}} after a credit note.

**Three actions.**
1. Recover the KES 35,000 duplicate from Nafaka Traders and turn on duplicate-invoice blocking in Sage (finance, this week).
2. Re-tender or fix the price of rice for next term (procurement, by month-end); rice is the largest true overrun.
3. Plan vegetables weekly from the menu and enrolment so emergency cash purchases stop (kitchen lead, from next week).

## Rubric
* Cleaning steps stated; category mapping and text-to-number conversion
* Duplicate found and excluded (KES 35,000); clean total KES 1,085,000
* Overrun split by cause, summing to the total
* Separates a control failure (duplicate) from real overspend
* Three actions with owners and dates

<!-- case 3 -->
# Should we open 10 new kitchens?
workbook: m43
minutes: 90

## Brief
Use the inputs from module 4.3 (or your own assumptions, stated): KES 8m capex per kitchen, 4,000 meals a day, 190 school days, KES 5 contribution a meal, KES 1.8m fixed costs, ramp-up 60% then 85%, 10 years, a 14% hurdle. Give NPV, IRR, payback and a recommendation in a one-page memo.

## Model answer
**Numbers.** Per kitchen: cash flows KES 480,000, KES 1.43m, then KES 2.0m a year. NPV {{kes:m43_npvKitchen}} per kitchen; **{{kes:m43_npvAll}}** for ten; IRR {{dec1:m43_irrPct}}%; payback {{dec1:m43_paybackYears}} years.

**But the margin is thin.** NPV is zero at KES {{num:m43_beContrib}} a meal, only {{dec1:m43_contribHeadroomPct}}% below plan. Fees −10% and food +3% take contribution to KES {{num:m43_downContrib}} and ten-kitchen NPV to {{kes:m43_npvDownAll}}.

**Recommendation.** Open three pilot kitchens now (KES 24m at risk), and the other seven after 12 months only if the pilots earn at least KES 5.00 a meal with uptake on plan. Negotiate KES 1 more a meal from the donor: at KES 6, NPV is {{kes:m43_npv6}} per kitchen.

## Rubric
* NPV, IRR and payback right
* Break-even and a credible downside
* A phased recommendation with a numeric gate
* An action that changes the key driver
* Page-1 memo: recommendation first, ask stated

<!-- case 4 -->
# The shilling depreciates 15%
workbook: case4
minutes: 90

## Brief
A Nairobi company earns KES 1bn a year, spends KES 900m, and pays USD 2m of its costs in dollars at KES 130 per USD. The shilling falls 15%. Size the impact on profit and cash, and give your plan.

## Model answer
**Impact.** The rate moves to {{num:m44_newRate}}. Dollar costs rise by **{{kes:m44_extraCost}}** a year. Operating margin falls from {{dec1:m44_marginBefore}}% to {{dec1:m44_marginAfter}}%, a {{dec1:m44_marginHitPts}}-point hit. Cash is hit first: committed dollar payments cost more shillings immediately.

**Plan.**
1. Forward-buy or hedge dollars for committed costs: covering half cuts the hit to {{kes:m44_extraCostHedged}} (treasury, this month).
2. Switch inputs to local suppliers where quality allows (procurement, next quarter).
3. Pass through price increases where contracts allow (commercial, next price review).
4. Delay capex with imported content (CFO, immediately).
5. Re-forecast cash weekly and report progress against the KES 39m gap monthly (FP&A).

## Rubric
* New rate, extra cost and margin right
* Cash timing noted, not just profit
* At least four levers, sized where possible
* Owners and timing
* Answer first, in under a page
