---
title: "Prompting for finance work"
minutes: 35
illustration: prompt
caption: Step through the five parts of a finance prompt that produces a checkable draft.
---

## One sentence

A good finance prompt gives context, the data itself, a clear task, the format, and a rule to use only the given numbers, so the output is a draft you can check line by line.

## Explain it simply

Five parts:

1. **Context**: who it's for and why. "Monthly variance commentary for a kitchen operations manager."
2. **Data**: paste the numbers and known causes. Don't make the model recall them.
3. **Task**: exactly what to produce. "Three lines: what happened, why, action with owner and date."
4. **Format**: length, units, sign convention. "Under 100 words; KES with separators; adverse shown with a minus."
5. **Rules**: "Use only the numbers and causes given. If something's missing, say so."

The fifth part prevents most invented facts.

## Deep dive

**Show an example.** If you have a commentary you liked, include it: "Match this style." Examples beat adjectives.

**Ask for structure you can check.** "List each number you used and where it came from" makes verification faster. For code: "Include a test that checks the total equals 163,900."

**Iterate in small steps.** Ask for the bridge explanation first, check it, then the action line. Long one-shot prompts hide errors.

**For formulas and code**, state the layout: sheet names, columns, data types, sample rows. "Column B holds county as text; D holds amounts as numbers; rows 2–500."

**Ask it to critique.** "Review this model's formulas for hard-coded numbers and inconsistent ranges" is a strong use: it's a second pair of eyes, and you check its findings.

**Don't outsource judgement.** The model can draft "so what" lines, but whether rice price is controllable, or who owns the action, is your call.

## Worked example

Prompt:

> You're drafting variance commentary for Kayole kitchen's February report to the operations manager. Data (KES): budget surplus 128,800; actual 25,080; volume +11,836 (2,000 extra meals); mix −12,276 (more enriched plates); rate −85,280, of which rice price −59,280 and rice over-portioning −34,200; beans price +15,200; fixed −18,000 (overtime during a gas outage). Write three lines: what happened, why (ranked by size), and the action with owner and date. Under 100 words. Use only these numbers and causes; if something is missing, say so.

A good response follows the bridge, ranks rice first, and asks who owns the portioning action if you didn't say. Then you check it (lesson 3).

## Common mistakes

- **No data in the prompt**, so the model guesses.
- **Vague tasks** ("analyse this").
- **No format or sign convention**, so adverse and favourable get muddled.
- **One giant prompt** for a whole pack.
- **Accepting the first draft** without checking.

## In interviews

If asked how you prompt, describe the five parts and the "use only these numbers" rule. Mention that you include tests when asking for code. It shows a controlled process, not casual use.

## Do it

Write the five-part prompt for a real monthly commentary at work (with numbers you're allowed to share, or anonymised ones). Run it. Keep the output for lesson 3's check.

## Key terms

- **Prompt**: the instruction and material you give the model.
- **Context**: who the output is for and why.
- **Grounding data**: the numbers you paste in.
- **Constraint**: a rule such as "use only these numbers".
- **Few-shot example**: a sample of the output style you want.
