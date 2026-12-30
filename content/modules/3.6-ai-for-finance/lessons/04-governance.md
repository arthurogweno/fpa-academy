---
title: "Workflows, governance and data privacy"
minutes: 35
illustration: ai-time
caption: Move the minutes to see the time AI really saves once review is included.
---

## One sentence

AI saves real time only when the review is built into the workflow, and it's safe only when you use approved tools, keep personal and confidential data out of unapproved ones, and stay accountable for every number you send.

## Explain it simply

**The honest time saving.** Drafting a kitchen's commentary by hand: **{{int:minutesManual}}** minutes. With AI: **{{int:minutesAi}}** minutes to draft and **{{int:minutesReview}}** to check. Saved: **{{int:minutesSaved}}** minutes, not 35. Over 6 kitchens a month: **{{int:hoursSavedYear}}** hours a year.

Skip the review and you "save" 35 minutes, until a flipped sign reaches the board.

**The rules of safe use:**

1. Use the tools your organisation has approved, under its AI policy.
2. Don't paste personal data (staff, beneficiaries, children, M-Pesa numbers, salaries) or confidential information into tools that aren't approved for it.
3. You're accountable for the output, not the tool.
4. Say when AI helped draft something, if your organisation asks you to.

## Deep dive

**Data protection.** Kenya's Data Protection Act, 2019 governs personal data. Pasting a payroll extract into a public chatbot may breach it and your employer's policy. Anonymise (kitchen codes, not names), aggregate (totals, not rows), or use an approved enterprise tool.

**Repeatable workflows with controls.** The plan's "Expert" level is building repeatable AI workflows with controls. A workflow looks like: a saved prompt template → AI draft → mechanical check against the source → human review → log. Write it down like any other process.

**Where AI fails** (from your log, over time): numbers inside text, signs, causes, recent facts, long documents (it may miss items in the middle), and anything it can't see.

**Model risk.** If AI-written code or formulas feed reported numbers, treat them like any model: tested, reviewed by someone else, documented, owned.

**Keep the skill.** Use AI to go faster at things you can do, not to do things you can't check. The modules taught you DAX, SQL and pandas so that you can judge what AI writes.

## Worked example

Workflow for monthly kitchen commentary:

1. Template prompt with context, format and "use only these numbers".
2. Paste the bridge from the model (module 2.3) with signs.
3. AI drafts; ask it to list the numbers it used in a table.
4. A formula compares that table to the bridge; mismatches flag.
5. You review causes and actions; add owner and date.
6. Log any errors; update the template monthly.

Time: about 25 minutes instead of 45; error rate tracked; nothing personal pasted.

## Common mistakes

- **Counting time saved without the review.**
- **Pasting personal or confidential data** into unapproved tools.
- **"The AI said so"** as a defence.
- **AI-written code in production** with no tests or owner.
- **Losing the skill** to check what AI produces.

## In interviews

*"Are you worried AI will replace FP&A analysts?"* A good answer: "It replaces drafting time, not judgement. The analysts who gain are those who can check AI output, design controlled workflows and spend the saved time on decisions."

## Do it

Write your AI workflow for one monthly task, with the controls above. Check your organisation's AI policy and note what data you may use where. Keep the AI error log for a month and record minutes saved after review.

## Key terms

- **AI policy**: an organisation's rules for which tools and data may be used.
- **Personal data**: information about an identifiable person (Kenya Data Protection Act, 2019).
- **Anonymise**: remove what identifies people.
- **Controlled workflow**: template, check, review, log.
- **Accountability**: the analyst, not the tool, owns the output.
