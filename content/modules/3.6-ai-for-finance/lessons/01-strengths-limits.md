---
title: "What AI does well and badly in finance"
minutes: 35
illustration: strengths
caption: Step through the finance tasks where AI assistants help and the ones where they mislead.
---

## One sentence

AI assistants are excellent at drafting words, formulas and code from material you give them, and unreliable at facts, figures and causes they weren't given, so you use them for speed and keep the checking yourself.

## Explain it simply

Large language models (Claude, ChatGPT, Copilot, Gemini) predict likely text. That makes them:

**Strong at:**

- First drafts of commentary, memos and emails from your numbers.
- Writing and explaining formulas (XLOOKUP, DAX, SQL, pandas), which you can then test.
- Explaining concepts in plain language, at the level you ask for.
- Reviewing: "find hard-coded numbers in this formula list", "what checks am I missing?".

**Risky at:**

- **Facts and sources** they weren't given: rates, laws, prices. They may produce confident, specific and wrong answers (often called hallucinations).
- **Numbers inside prose**: copying 59,280 as 39,280, or flipping a sign.
- **Causes**: they don't know why rice cost more; they may supply a plausible reason that isn't true.

The rule that follows: **AI drafts; you verify.**

## Deep dive

**Why fluent isn't correct.** The model is optimised for text that reads well. A wrong number in a well-written paragraph is harder to spot than in a messy one. Fluency lowers your guard; don't let it.

**Testable vs untestable outputs.** Code and formulas are testable: run them on known data and compare. Prose claims need a source check. Prefer workflows where AI output can be tested automatically.

**Give it the data.** Most errors come from asking the model to recall rather than to transform. "Summarise this table" beats "what was our food cost?".

**Tools differ, the discipline doesn't.** Copilot inside Excel, a chat assistant, or a finance-specific product: the same checking applies. Vendor tools often build in a step for a human to confirm the numbers; do it properly.

**Where AI fits this course.** Every Phase 3 skill speeds up with AI: DAX measures (3.1), SQL (3.2), pandas (3.3), sensitivity tables (3.5). But you can only check what you understand. That's why the modules taught you to build things yourself first.

## Worked example

Ask an assistant: "Write an Excel formula that sums column D where column B is 'Nairobi'." It returns `=SUMIFS(D:D, B:B, "Nairobi")`. Testable: put it next to your pivot table; the numbers match. Safe to use.

Ask: "What's Kenya's 10-year bond yield today?" It may give a figure from its training data, months old, without saying so. Not safe: get it from the CBK or a dated market source.

## Common mistakes

- **Trusting fluent prose.**
- **Asking AI to recall your numbers** instead of giving them.
- **Using AI where you can't check the answer.**
- **Pasting confidential data** into tools your organisation hasn't approved (lesson 4).

## In interviews

Question 12 on your interview list: *"How do you use AI in your work, and how do you check what it produces?"* Answer with a specific workflow: "I use it to draft commentary and code. I give it the numbers, tell it to use only those, then check every number and claim against the source. I keep a log of errors it makes; the common ones are copied digits, flipped signs and invented causes."

## Do it

Pick three tasks from Phase 3. Ask an assistant to do each (a DAX measure, a SQL query, a two-line commentary). Test or check each output and note what it got right and wrong.

## Key terms

- **Large language model (LLM)**: an AI system that generates text by predicting likely next words.
- **Hallucination**: confident output that isn't supported by the input or by fact.
- **Testable output**: code or formulas you can run against known results.
- **Grounding**: giving the model the source data to work from.
- **Human in the loop**: a person checks before the output is used.
