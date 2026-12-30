---
title: Model structure that others can trust
minutes: 40
illustration: model-flow
caption: Step through the parts of a well-built model and how information flows through it, one way only.
---

## One sentence

A trustworthy model keeps inputs, calculations, outputs and checks in separate, clearly labelled places, with information flowing in one direction, so anyone can follow it, change an assumption and trust the answer.

## Explain it simply

Think of a kitchen. Raw ingredients arrive in the store (inputs). Cooks prepare them in the kitchen (calculations). Plates go out through the serving hatch (outputs). And someone tastes each pot before it leaves (checks). You'd never let suppliers walk into the cooking area, or cooks change the delivery note. Every part has its place.

A spreadsheet model works the same way:

- **Inputs**: every assumption, entered once, labelled, with its unit and source.
- **Calculations**: formulas only. They read inputs and each other.
- **Outputs**: the summary the reader needs, built from the calculations.
- **Checks**: tests that the numbers hang together.

When these are mixed — a price typed inside a formula, a total typed over on the summary page — nobody can tell what's an assumption and what's a result, and errors hide.

## Deep dive

**Why this matters.** Studies of real-world spreadsheets keep finding that most large models contain errors. FP&A models drive budgets, capex and board decisions, so structure isn't neatness; it's control. The ICAEW's free **Financial Modelling Code** and the **FAST Standard** (Flexible, Appropriate, Structured, Transparent) both start here.

**Principles that most standards share:**

1. **Separate inputs from calculations.** An input appears once and is referenced everywhere else. Change it in one place, and the whole model updates.
2. **One direction of flow.** Inputs → calculations → outputs, generally left to right and top to bottom. Backward links make models hard to follow and cause circular references.
3. **One timeline.** Every calculation sheet uses the same columns for the same periods. Column H is June everywhere.
4. **Labels and units on every row.** "Revenue (KES)" not "Rev". A units column stops kg being added to litres.
5. **Consistent formulas across a row** (lesson 2).
6. **Checks rolled up to one master flag** visible on the outputs (lesson 3).
7. **A cover page and a change log** (lesson 4).

**Formatting conventions** make the structure visible: input cells in one style (often blue font or a light fill), formulas in black, links to other sheets in green, checks in a distinct style. Pick one convention for your team and keep it. You met this in module 1.1.

**Appropriate, not maximal.** A two-hour estimate for a manager doesn't need the scaffolding of a five-year valuation. The "A" in FAST is a reminder to match the effort to the decision.

## Worked example

You receive the Kayole kitchen's 2027 budget (six months). It's one sheet with numbers typed into formulas: meals are `=20*4200`, revenue is `=C2*25`, overheads are typed in each month.

To restructure it:

- **Inputs sheet**: meals per day (4,200), price per meal (KES 25), food cost per meal (KES 20), overheads per month (KES 350,000), and school days by month (20, 20, 22, 6, 21, 22). That's **{{int:inputsCount}} input cells**, each with a unit and source.
- **Calculations**: meals = days × meals per day. January: **{{int:mealsJan}}** meals. Revenue {{kes:revenueJan}}, contribution {{kes:contributionJan}}, surplus after overheads **{{kes:surplusJan}}**.
- **Outputs**: six-month surplus **{{kes:totalSurplus}}**, plus the insight that April (mostly holiday) loses {{kes:surplusApr}} because overheads continue while meals stop.
- **Checks**: total = sum of months; nothing negative where it shouldn't be.

Restructured, the model answers questions the messy one couldn't: *"What if the price rises by KES 1?"* Change one input; six-month surplus becomes {{kes:priceUp1Surplus}}.

## Common mistakes

- **Typing numbers inside formulas** (`=C2*25`). The assumption is invisible and goes stale.
- **Inputs scattered** across calculation sheets.
- **Different timelines on different sheets**, so column H means June on one and July on another.
- **Overwriting a formula** on the summary page "just this once".
- **No units**, so shillings and thousands of shillings get added together.

## In interviews

Model tests are often judged as much on structure as on the answer. Say what you're doing: "I'll put assumptions on an inputs tab, keep one timeline, colour-code inputs and add a check row." Interviewers also ask: *"You inherit a colleague's model. What do you look at first?"* The structure: where are the inputs, does information flow one way, are there checks, and is there a change log?

## Do it

Open the starter workbook. The **Messy model** sheet is the budget as received. Don't fix it yet; list on paper every place an assumption is hidden inside a formula or typed over. Then fill in the **Inputs** sheet's sources column and start the **Your rebuild** sheet with labels and units.

## Key terms

- **Input**: an assumption entered once, labelled, with a unit and a source.
- **Calculation**: a formula that reads inputs or other calculations; never a typed number.
- **Output**: a result presented for the reader, built from calculations.
- **Flow of logic**: the direction information moves through a model; ideally one way.
- **FAST Standard**: a free modelling standard: Flexible, Appropriate, Structured, Transparent.
