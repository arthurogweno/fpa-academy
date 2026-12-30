---
title: "Capital budgeting: the new-kitchen decision"
minutes: 60
illustration: capex-process
caption: Step through the seven parts of a capital budgeting case, using Mlo Bora's Ruiru kitchen.
---

## One sentence

Capital budgeting turns a big spending idea into a decision by forecasting only the cash flows it changes, discounting them at a rate that reflects their risk, and testing what has to go wrong before the answer flips.

## Explain it simply

A board asks one question about any new kitchen, truck or system: *"If we spend this money, will we be better off than if we don't?"*

To answer it you compare two futures: **with** the project and **without** it. Only the differences count. That's **incremental** cash flow. Then you:

1. Put those differences in today's money (discount at the hurdle rate).
2. Check the total is positive (NPV).
3. Ask "what if we're wrong?" (sensitivities).
4. Write it up so a non-finance person can decide.

## Deep dive

**What goes in the cash flows.**

- *Include*: the capex; extra revenue and costs; the working capital needed (and its release at the end); salvage value; tax on the extra profit; **cannibalisation** (lost sales elsewhere) and **opportunity costs** (a building you already own could be rented out instead).
- *Exclude*: **sunk costs** (last year's feasibility study); **allocated overheads** that don't change (head office rent); **financing flows** (interest and loan repayments), because the discount rate already prices the funding. Counting interest in the cash flows *and* in WACC double-counts it.

**Nominal or real, but consistently.** If cash flows include inflation (Kenya's inflation was 7.6% in November 2026, per published CBK key rates), discount at a nominal rate. If they're in today's prices, use a real rate. Mixing them is a classic error.

**Sensitivity analysis.** Change one input at a time (volume, price per meal, food cost, capex, discount rate) and see how NPV moves. The most useful version is a **break-even**: how far can operating cash flows fall before NPV hits zero? For the Ruiru kitchen it's about **{{pct:breakevenCfScale}}** of plan, i.e. a fall of roughly 12%. That gives the board a concrete risk to judge.

**Scenarios** change several inputs together (e.g. "lose two school contracts and food inflation hits 12%"). You'll build these properly in module 3.5.

**Real options.** Some projects buy flexibility: a kitchen sized to expand later, or the option to abandon. Standard NPV understates these. Mention them qualitatively when they matter.

**Post-audit.** A year after the decision, compare actual cash flows with the case. This is how organisations learn to forecast better, and it's one of the best habits an FP&A team can bring.

## Worked example

The Ruiru kitchen case for Mlo Bora's board:

| | Year 0 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Cash flow (KES m) | −26.0 | 6.0 | 8.0 | 9.0 | 9.0 | 12.0 |

- Hurdle rate (WACC): {{pct2:wacc}}.
- **NPV {{kes:npv}}**, IRR {{pct:irr}}, payback {{dec1:payback}} years, profitability index {{dec:pi}}.
- If operating cash flows come in 10% below plan, NPV falls to {{kes:npvCf10Down}}: still positive, but thin.
- Break-even: operating cash flows at about {{pct:breakevenCfScale}} of plan.

The recommendation, in two sentences: *"Build the Ruiru kitchen: it adds about KES 3.3m of value at our 13.7% cost of capital and pays back in just over three years. The main risk is volume: if we deliver 12% fewer meals than planned, the project only breaks even, so we should secure at least three school contracts before committing."*

## Common mistakes

- **Including sunk costs** or allocated overheads that don't change.
- **Deducting interest in the cash flows** and then discounting at WACC (double-counting financing).
- **Forgetting working capital** going in at the start and coming back at the end.
- **Mixing nominal cash flows with a real discount rate** (or the reverse).
- **Presenting one number** without the sensitivity that tells the board what has to go right.

## In interviews

A case is common: *"We're considering a KES 25m kitchen. How would you evaluate it?"* Structure your answer like the seven steps: strategic fit, incremental cash flows (name what you'd include and exclude), the hurdle rate, NPV and IRR, sensitivities and break-even, risks and options, and a recommendation with a condition attached. Saying "I'd post-audit it after a year" marks you out.

## Do it

Finish the starter workbook: net cash flows for years 0 to 5, cost of equity, WACC and NPV. All checks should be TRUE. Then add a one-way sensitivity table for NPV against operating cash flows at 80% to 120% of plan, and write the two-sentence recommendation in your journal.

## Key terms

- **Capital budgeting**: deciding which long-term investments to make.
- **Incremental cash flow**: the difference in cash flows between doing and not doing the project.
- **Cannibalisation**: sales a new project takes from existing ones.
- **Break-even analysis**: the value of an input at which NPV equals zero.
- **Post-audit**: comparing a project's actual results with its approval case.
