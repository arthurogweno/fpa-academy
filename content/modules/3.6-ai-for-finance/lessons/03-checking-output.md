---
title: "Checking AI output"
minutes: 40
illustration: audit
caption: Step through auditing an AI-drafted commentary claim by claim.
---

## One sentence

Check AI output by splitting it into claims, verifying each number, sign and cause against the source, fixing the errors, and logging them so your prompts and checks improve.

## Explain it simply

An AI tool drafted Kayole's February commentary from the module 2.3 bridge. It contained **{{int:claims}}** claims. Checked against the workbook:

| Claim | AI said | Source | OK? |
| --- | --- | --- | --- |
| Surplus vs budget | 25k vs 129k | 25,080 vs 128,800 | Y |
| Rice price variance | −39,280 | **{{kes:ricePriceTruth}}** | N |
| Rice over-portioning | −34,200 | −34,200 | Y |
| Enriched-plate mix | "added 12,276" | **{{kes:mixTruth}}** | N |
| Fixed costs | −18,000 | −18,000 | Y |
| Volume | +2,000 meals, +11,836 | same | Y |
| Cause of overspend | "fuel price increase" | not in data; overtime from a gas outage | N |
| Beans price | +15,200 | +15,200 | Y |

**{{int:errors}}** errors in {{int:claims}} claims: **{{dec1:errorRatePct}}%**. Each would have misled the manager.

## Deep dive

**The verification checklist.**

1. **Every number** traced to a source cell. Recompute totals.
2. **Every sign**: favourable or adverse, gain or cost.
3. **Every cause**: is it in the data or a note from someone who knows? If not, remove it or ask.
4. **Units and periods**: KES or KES '000? February or year to date?
5. **Completeness**: did it drop a material item?
6. **Tone and claims**: no certainty the data doesn't support.

**Patterns to watch.**

- **Copied digits**: 59,280 → 39,280 (here a gap of **{{kes:ricePriceGap}}**).
- **Flipped signs**: "added" for a cost. The story swings by twice the amount: **{{kes:mixSwing}}**.
- **Invented causes**: plausible reasons with no basis.
- **Stale facts**: rates or rules from training data.

**Make checks mechanical where you can.** For code, run tests. For commentary, ask the model to output a table of the numbers it used, then compare that table to the source with a formula (like the exercise's check column).

**The AI error log** is your proof of mastery. Columns: date, tool and task, what it got wrong, how you caught it, the rule to prevent it ("always paste the bridge with signs"; "add 'use only given causes'"). After a month you'll see your own error patterns and fix your prompts.

## Worked example

Corrected commentary:

*"February surplus KES 25k vs KES 129k budget (KES 104k adverse). Rice cost KES 93k more (price KES 59k, over-portioning KES 34k); more enriched plates cost KES 12k; gas-outage overtime KES 18k; 2,000 extra meals added KES 12k and cheaper beans KES 15k. Action: kitchen manager to re-train servers on 75 g scoops by 10 March; procurement to confirm March rice contract."*

## Common mistakes

- **Spot-checking one or two numbers** and trusting the rest.
- **Checking numbers but not signs or causes.**
- **Fixing the draft but not the prompt**, so the error repeats.
- **No log**, so you can't show how you control AI use.

## In interviews

"I split AI output into claims and verify each against the source. Last month I caught a flipped sign that would have presented a cost as a gain." A specific caught error is more convincing than any statement about being careful.

## Do it

Complete the **AI draft audit** sheet. Rewrite the commentary. Start your **AI error log** with the three errors and a prevention rule for each.

## Key terms

- **Claim**: one checkable statement (a number, sign or cause).
- **Verification checklist**: numbers, signs, causes, units, completeness, tone.
- **Error rate**: errors ÷ claims checked.
- **AI error log**: a record of AI mistakes caught and how to prevent them.
- **Mechanical check**: a formula or test that compares output to source automatically.
