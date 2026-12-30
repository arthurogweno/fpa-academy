---
title: Price and volume bridges
minutes: 45
illustration: pv-bridge
caption: Move the actual meals, contribution per meal and fixed costs. The waterfall walks from budget surplus to actual surplus, one cause at a time.
---

## One sentence

A price-volume bridge splits the change from budget to actual into a volume effect (how many) and a rate effect (how much each earned or cost), and shows it as a waterfall that starts at the budget and ends exactly at the actual.

## Explain it simply

Every line that is *quantity × rate* can change for two reasons:

- **Volume**: we did more or fewer units.
- **Rate**: each unit earned or cost more or less.

The standard split:

- **Volume effect** = (actual quantity − budget quantity) × **budget** rate.
- **Rate effect** = (actual rate − budget rate) × **actual** quantity.

Add them and you get the whole variance, with nothing left over. Draw them as a waterfall: budget bar, a step up or down for volume, a step for rate, a step for fixed costs, then the actual bar. Managers understand a waterfall in seconds.

## Deep dive

**Why budget rate for volume and actual quantity for rate?** It's a convention that makes the two effects add up exactly. (Using actual rate for volume and budget quantity for rate also adds up; the split between the two changes slightly. Pick one convention and use it consistently.)

**Revenue, cost and contribution.**

- For **revenue**, the rate is the price: price effect and volume effect.
- For **variable cost**, the rate is the cost per unit: often split again into input price and usage (lesson 3).
- For **profit or surplus**, use **contribution per unit** (price − variable cost) as the rate. Then fixed costs are a separate step.

**Multiple products need a mix step.** If you use one average rate for many products, the "rate" effect silently includes changes in the product mix. Lesson 3 separates them.

**Choose the bridge order deliberately.** Volume, then mix, then rate, then fixed is the common order. Different orders give slightly different numbers when effects interact. State your order and keep it the same every month.

**The bridge must close.** Budget + all effects = actual, to the shilling. Build that as a check (module 1.4). A bridge with an "other" bar bigger than the effects you named is a bridge you haven't finished.

## Worked example

Kayole, February 2028, whole kitchen (both plates treated as one product):

- Budget: 88,000 meals × KES {{num:budAvgContr}} average contribution − KES 392,000 fixed = **{{kes:budSurplus}}**.
- Actual: 90,000 meals; actual average contribution KES 4.83; fixed KES 410,000; surplus **{{kes:actSurplus}}**.
- **Volume**: (90,000 − 88,000) × 5.92 = **{{kes:volume}}** (F).
- **Rate** (average contribution): 90,000 × (4.83 − 5.92) ≈ −97,556 (A). This includes the mix shift, which lesson 3 pulls out.
- **Fixed costs**: 392,000 − 410,000 = **{{kes:fixedVar}}** (A).
- Check: 128,800 + 11,836 − 97,556 − 18,000 = 25,080. It closes.

The story in one sentence: *"More meals helped slightly, but each meal earned KES 1.09 less, which wiped out most of the surplus."*

## Common mistakes

- **Using actual rate for volume and actual quantity for rate**, which double-counts the joint effect.
- **A single average rate for many products**, hiding mix.
- **A bridge that doesn't close**, or an unexplained "other" bar.
- **Changing the bridge order from month to month.**
- **Too many bars**: group the small ones.

## In interviews

A classic live test: *"Revenue went from 10m to 12m. Volume rose 10%. Split the change into price and volume."* Volume effect = 10m × 10% = 1m; price effect = the rest, 1m. Then draw the waterfall and explain which effect management controls. Talk through the formula: budget rate × volume change; actual volume × rate change.

## Do it

On the starter workbook's **Bridge** sheet, fill in budget surplus, volume, mix, rate, fixed and actual surplus (lesson 3 adds the mix split). Build a waterfall chart from the bars. The checks turn TRUE when the bridge closes and the volume effect is right.

## Key terms

- **Volume effect**: (actual qty − budget qty) × budget rate.
- **Rate (price) effect**: (actual rate − budget rate) × actual qty.
- **Contribution per unit**: price minus variable cost per unit.
- **Waterfall (bridge) chart**: a chart that walks from one total to another through its causes.
- **Closing check**: budget + effects = actual, exactly.
