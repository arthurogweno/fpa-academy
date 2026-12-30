---
title: Mix, price and efficiency
minutes: 50
illustration: mix-eff
caption: Step through the mix shift between two plates, then split the rice overspend into price (procurement) and usage (the kitchen).
---

## One sentence

A mix effect captures the profit change from selling a different proportion of products, and splitting a cost-rate variance into input price and usage (efficiency) shows who can fix it: procurement or operations.

## Explain it simply

**Mix.** Kayole serves two plates. The standard plate earns KES 6.11 of contribution; the enriched early-years plate earns only KES 4.00, because eggs and milk cost more than the extra subsidy. In the budget, 9% of meals were enriched. In February, 16% were. Even with more meals in total, the kitchen earns less per meal on average, because more of its meals are the lower-earning kind. That's the **mix effect**.

**Price and usage.** The standard plate's rice cost KES 12.48 instead of KES 11.25. Two separate things happened:

- Rice cost **KES 160/kg** instead of 150: a **price** variance. Procurement's area.
- Servers used **78 g** a plate instead of 75 g: a **usage** (efficiency) variance. The kitchen's area.

Splitting them points each problem at the person who can fix it.

## Deep dive

**Mix effect formula** (contribution view): mix = Σ (actual qty of each product × its budget contribution) − (total actual qty × budget average contribution). It answers: "If every plate had earned its budgeted contribution, how much did the shift in proportions cost or gain us?"

**Rate effect after mix**: Σ actual qty × (actual contribution − budget contribution) for each product. Now volume + mix + rate + fixed adds up exactly to the total variance.

**Material price and usage** (standard costing, which you'll meet in CPA management accounting):

- Price variance = (actual price − standard price) × actual quantity used.
- Usage variance = (actual quantity used − standard quantity for actual output) × standard price.

Labour has the same pair: rate and efficiency.

**Is mix "good" or "bad"?** It depends on strategy. More enriched plates for young children may be exactly what the programme wants, even though it costs more. FP&A reports the effect; leaders judge it. Never call a mix effect "adverse" in commentary without saying whether the mix change was intended.

**Watch for interactions.** Price and usage variances can be linked: cheaper rice of lower quality might need bigger portions. Look at them together before blaming one team.

## Worked example

Kayole, February 2028.

**Mix.** Enriched share rose from {{pct:budEnrShare}} to {{pct:actEnrShare}}.

- At budget contributions, actual quantities earn 76,000 × 6.11 + 14,000 × 4.00 = KES 520,360.
- At the budget *average* (KES 5.92), 90,000 meals would earn KES 532,636.
- **Mix effect = {{kes:mix}}**.

**Rate after mix** = standard plate {{kes:stdRate}} + enriched plate {{kes:enrRate}} = **{{kes:rate}}**.

**Rice on the standard plate** (76,000 plates):

- Actual rice used: 76,000 × 78 g = {{int:riceAQ}} kg. Standard for that output: 76,000 × 75 g = {{int:riceSQ}} kg.
- **Price**: (160 − 150) × {{int:riceAQ}} = **{{kes:ricePrice}}**.
- **Usage**: ({{int:riceAQ}} − {{int:riceSQ}}) × 150 = **{{kes:riceUsage}}**.
- Beans were cheaper: (165 − 170) × 3,040 kg = **+{{int:beansPrice}}**.

Rice price ({{kes:ricePrice}}) + rice usage ({{kes:riceUsage}}) + beans (+{{int:beansPrice}}) = {{kes:stdRate}}, the whole standard-plate rate variance. Every shilling has a cause and an owner.

## Common mistakes

- **Ignoring mix** when products earn different margins.
- **Calling an intended mix shift "adverse"** without context.
- **Using actual price in the usage variance**, which double-counts.
- **Blaming procurement for a usage problem** (or the kitchen for a price problem).
- **Not checking that price + usage = total** for the input.

## In interviews

*"Gross margin fell even though every product's margin held steady. How?"* Mix: more sales of lower-margin products. Show the formula, give an example, and say you'd check whether the mix change was strategic. A second classic: *"Split this material variance into price and usage."* Write the two formulas and note who owns each.

## Do it

On the **Bridge** sheet, add the mix effect and the rate effect after mix, so the bridge closes at {{kes:actSurplus}}. Then compute the rice price and usage variances from the **Data** sheet and check they sum to {{kes:riceTotal}}.

## Key terms

- **Mix effect**: profit change from a different proportion of products at budgeted unit contributions.
- **Price variance**: (actual price − standard price) × actual quantity used.
- **Usage (efficiency) variance**: (actual quantity − standard quantity) × standard price.
- **Standard cost**: the planned cost of inputs per unit of output.
- **Joint effect**: the part of a variance caused by price and quantity changing together.
