---
title: Cell references and model structure
minutes: 40
illustration: ref-lock
caption: Copy one formula across a grid and watch which parts move. Tap the $ signs to lock the row, the column, or both.
---

## One sentence

A formula is only as good as what it points at, so the first skill in Excel is controlling exactly what moves and what stays fixed when you copy it.

## Explain it simply

Think of a cell reference like directions you give a friend: "the shop two doors to the left". If your friend moves down the street and follows the same directions, they end up at a *different* shop. That's a **relative** reference: Excel stores `B2` as "one column left, same row" from where the formula sits, so copying it shifts the target.

Sometimes you need a fixed address instead: "the shop at 14 Moi Avenue", wherever you stand. That's an **absolute** reference, written with dollar signs: `$B$1`. The dollar sign means "don't move this part".

A **mixed** reference fixes only one part. `$B2` keeps the column fixed but lets the row move. `B$2` does the opposite. You press **F4** while the cursor is on a reference to cycle through the four versions: `B2` → `$B$2` → `B$2` → `$B2`.

Why this matters: an FP&A model is built by writing one good formula and copying it across months and down line items. If the locks are wrong, every copied cell is quietly wrong.

## Deep dive

**One formula per row, copied across.** Professional models follow a simple rule (it's in the FAST Standard, module 1.4): each row of a forecast uses *one* formula, copied across all time periods. If you have to change the formula halfway along a row, the row is badly designed. Mixed references make this possible.

**Inputs live in one place.** Every assumption (a price, a growth rate, an FX rate) sits once, in an input cell or an assumptions sheet, and everything else points to it with an absolute reference. Change the input, and the whole model updates. Typing `145` inside a formula is called a **hard-code**: it's the most common cause of model errors, because the next person can't see it.

**Tables beat ranges.** Convert data to an Excel Table (`Ctrl + T`). Formulas then use structured references such as `Ledger[Amount]`, which grow automatically when new rows arrive. A `SUM(E2:E17)` silently misses row 18; `SUM(Ledger[Amount])` doesn't.

**Names for key inputs.** A defined name like `RicePrice` makes `=Grams/1000*RicePrice` read like a sentence. Use names for a handful of key inputs, not for everything, or the model becomes hard to trace.

**Colour convention.** Analysts colour inputs blue, formulas black and links to other sheets green. Anyone opening your model knows instantly what they're allowed to change.

## Worked example

A school kitchen serves a standard plate of rice, beans and a little oil. The prices sit in a price list. We want the ingredient cost per meal, then the daily cost for Kayole kitchen, which serves {{int:kayoleMealsPerDay}} meals a day.

| | A | B (grams or ml per meal) | C (price per kg or litre) | D (cost per meal) |
| --- | --- | --- | --- | --- |
| 2 | Rice | 75 | 145 | `=B2/1000*C2` → KES {{dec:riceCostPerMeal}} |
| 3 | Beans | 40 | 160 | `=B3/1000*C3` → KES {{dec:beansCostPerMeal}} |
| 4 | Cooking oil | 8 | 310 | `=B4/1000*C4` → KES {{dec:oilCostPerMeal}} |
| 5 | **Cost per meal** | | | `=SUM(D2:D4)` → **KES {{dec:costPerMeal}}** |

Step by step:

1. Rice: 75 g is 0.075 kg. 0.075 × KES 145 = **KES {{dec:riceCostPerMeal}}**.
2. Beans: 0.040 × KES 160 = **KES {{dec:beansCostPerMeal}}**.
3. Oil: 0.008 litres × KES 310 = **KES {{dec:oilCostPerMeal}}**.
4. Total ingredient cost per meal = **KES {{dec:costPerMeal}}**, about 19.76 shillings.
5. Meals per day sit in one input cell, `$G$1` = 4,200. Daily cost `=D5*$G$1` = **{{kes:kayoleDailyIngredients}}**.

The `$G$1` lock matters: if you copied the daily-cost formula down for other kitchens without the lock, each row would point at a different (empty) cell and show zero.

**What-if:** if rice rises 10%, change only C2 to 159.5. The cost per meal becomes **KES {{dec:riceUp10CostPerMeal}}** without touching a single formula. That's what a well-built model buys you.

## Common mistakes

- **Forgetting the lock on an input.** The first cell is right and every copied cell is wrong. Always test by copying one row and checking the last cell, not the first.
- **Hard-coding a number inside a formula** (`=B2*145`). It works today and breaks silently when the price changes.
- **Locking too much.** `$B$2` everywhere means nothing moves when you copy, so all cells show the same answer.
- **Ranges that stop short.** `SUM(E2:E17)` misses new rows. Use a Table.
- **Mixing units.** Grams times price per kg without dividing by 1,000 overstates cost 1,000 times. Write the unit in the column header.

## In interviews

Interviewers test this indirectly: "How do you build a model that's easy to update?" A strong answer: *"Every assumption lives once in an inputs area, coloured blue. Formulas refer to it with absolute or mixed references, so I write one formula per row and copy it across all periods. I use Tables so ranges grow automatically, and I never hard-code numbers in formulas."* In a live Excel test, they watch whether you press F4 instinctively and whether your copied formulas are consistent across the row.

## Do it

Open the starter workbook from the module's **Do it** section. On a new sheet, rebuild the meal-cost table above. Put meals per day in G1, then add rows for Mukuru (5,100 meals), Kibera (4,800) and Ruiru (3,900) and copy the daily-cost formula down. Every row must be correct with **one** formula copied. Finally, change the rice price and confirm every daily cost updates.

## Key terms

- **Relative reference**: a reference like `B2` that shifts when the formula is copied.
- **Absolute reference**: a reference like `$B$2` that never shifts.
- **Mixed reference**: a reference with one part locked, such as `$B2` or `B$2`.
- **Hard-code**: a number typed inside a formula instead of referenced from an input cell.
- **Structured reference**: a Table reference like `Ledger[Amount]` that grows with the data.
