---
title: "Sensitivities and stress tests"
minutes: 40
illustration: tornado
caption: Step through a one-at-a-time sensitivity and see it sorted as a tornado.
---

## One sentence

A sensitivity moves one driver at a time to find which ones matter most; a stress test pushes several drivers to a severe but plausible extreme to see whether you survive.

## Explain it simply

**Sensitivity:** change one thing, hold everything else at base, measure the effect. Do it for each driver and sort the results: the chart looks like a tornado, widest at the top.

Chakula Bora, each driver ±10%, effect on closing reserves:

- Food and gas: **±{{dec:sensVar}}m**
- Donor income: **±{{dec:sensDonor}}m**
- Parent fees: **±{{dec:sensFees}}m**
- Fixed costs: **±{{dec:sensFixed}}m**

**Stress test:** combine bad things that could plausibly happen together, at a severity that hurts. The bear case plus a 20% donor cut leaves reserves at **{{dec:bearPlusCut}}m**, far below the 6m minimum.

## Deep dive

**Sensitivity tells you where to look.** The top of the tornado deserves the most forecasting effort, the most frequent monitoring, and any hedging you can do (fixed-price supply contracts, multi-year grants).

**±10% isn't always fair.** Some drivers swing more than others. Food prices can move 20%; rent is fixed by a lease. Better: flex each driver by a realistic range (from history), not the same percentage.

**Two-way tables** show interaction: donor change down the side, food inflation across the top, closing reserves in the cells. Excel's Data Table does it in seconds (module 1.1).

**Stress tests should hurt.** If every stress test passes comfortably, it's not severe enough. Regulators ask banks for "severe but plausible"; use the same standard.

**Always show the constraint.** Report the result against what matters: the reserve minimum, a covenant, or cash runway. "Reserves 0.44m" means little; "5.56m below the board minimum" means a decision.

## Worked example

- Tornado order: food and gas (3.7m), donor (3.6m), fees (2.4m), fixed (2.0m).
- Bear case: **{{dec:closeBear}}m** (headroom 1.64m).
- Stress (bear + donor −20%): **{{dec:bearPlusCut}}m**, a breach of 5.56m.
- Implication: two risks (food prices and the donor) dominate. Monitoring and mitigation should focus there.

## Common mistakes

- **Same percentage for every driver** regardless of how much it really moves.
- **Stress tests that are too mild.**
- **Sensitivities with no ranking**, so readers can't see what matters.
- **Reporting the number without the limit** it's measured against.

## In interviews

*"What's the difference between a sensitivity and a scenario?"* "A sensitivity changes one driver to measure its effect. A scenario changes several together to tell a coherent story. A stress test is a severe scenario designed to find out whether we'd survive."

## Do it

Add a sensitivity table (each driver ±10%) to the workbook and sort it. Add a two-way table of donor change (0 to −30%) against food inflation (0 to +15%). Shade the cells below the 6m minimum.

## Key terms

- **Sensitivity analysis**: one driver at a time.
- **Tornado chart**: sensitivities sorted biggest first.
- **Two-way table**: two drivers flexed together.
- **Stress test**: a severe but plausible combination of shocks.
- **Breach**: falling through a limit such as a reserve minimum or covenant.
