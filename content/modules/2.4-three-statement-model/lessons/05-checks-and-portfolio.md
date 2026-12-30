---
title: Integrity checks, scenarios and your Safaricom model
minutes: 60
illustration: integrity
caption: Step through the four integrity checks every three-statement model should carry, rolled into one master check.
---

## One sentence

A finished three-statement model proves itself with integrity checks in every period, lets users test key assumptions safely, and, built on a real company like Safaricom, becomes the first piece in your FP&A portfolio.

## Explain it simply

A model that balances once might be luck. A model that balances in **every** year, with checks that would shout if anything broke, can be trusted.

The four checks:

1. **Balance sheet balances** every year.
2. **Cash ties**: cash-flow closing cash = balance-sheet cash.
3. **Retained earnings roll forward**: opening + net income − dividends = closing.
4. **Reasonableness flags**: no negative cash, stock or loan; margins in sensible ranges.

Roll them into one **master check** at the top of the output sheet (module 1.4).

Then make the model useful: a small **scenario switch** (base, low, high) on the key drivers so users can ask "what if?" without touching formulas. Module 3.5 goes deeper; here, a simple switch is enough.

## Deep dive

**Test the model by breaking it.** Change revenue growth to 0% or 100%, set capex to zero, set DSO to 120 days. Outputs should move in the direction and size you'd expect, and checks should stay at zero. If cash goes very negative, that's information (the business would need funding), not an error, but your flag should show it.

**Scenario switch.** Put base, low and high values for two or three key drivers side by side on the inputs sheet, and a selector cell (1, 2, 3) with `CHOOSE` or `INDEX` picking the live value. Every formula uses the live value only.

**Outputs that matter.** A one-page summary: revenue, EBITDA and margin, net income, free cash flow, closing cash and net debt by year, plus the master check and the scenario in use. Charts for revenue and cash.

**Building a real-company model (your portfolio project 1).** For Safaricom:

1. Take three years of actuals from the annual reports (module 1.2, lesson 5): income statement, balance sheet, cash flow.
2. Restate them into your model's layout (group lines sensibly; note what you grouped).
3. Choose drivers: segment revenue growth (M-PESA, mobile data, voice), margins, capex as a share of revenue, working-capital days, dividend payout.
4. Forecast five years; balance every year; add checks and a scenario switch.
5. Write a one-page summary of what the model says and the three assumptions that matter most.

The plan's proof of mastery: **the model balances in every period, with integrity checks, built in 6 hours or less.** Time yourself on Mlo Bora first, then on Safaricom.

## Worked example

Mlo Bora's checks, 2028–2032:

- Balance difference in every year: zero (below one shilling; floating-point noise only).
- Cash ties every year; retained earnings roll forward every year.
- No negative balances: the loan is repaid by 2032, leaving net cash of {{kes:cash32}} (net debt {{kes:netDebt32}}).

Scenario test: if cost of goods sold rises to 57% of revenue in every year, 2028 net income falls to {{kes:ni28hi}} and 2032 cash to {{kes:cash32hi}}, a {{kes:cashImpactHi}} difference. The checks stay at zero: the model bends without breaking.

## Common mistakes

- **Checks only on the first year.**
- **Scenario values typed into formulas** instead of a switch on the inputs sheet.
- **A summary page that doesn't show the master check.**
- **Copying a real company's statements without restating them consistently**, so actuals and forecasts don't line up.
- **No written summary**: a model without a conclusion isn't a portfolio piece.

## In interviews

Bring your Safaricom model (with no confidential data, since it's public information). Be ready to: show the master check, change a driver live, and explain the three assumptions that matter most. *"What does your model say about Safaricom's cash generation?"* is a far better interview than *"Tell me about yourself."*

## Do it

Finish the Mlo Bora model in the starter workbook so **All checks** is TRUE (2028 net income {{kes:ni28}}, 2032 cash {{kes:cash32}}, balanced every year). Add a scenario switch for cost of goods sold. Then start your Safaricom model in a new file, and log your build time in your journal.

## Key terms

- **Integrity check**: a test that the model's statements agree with each other.
- **Master check**: one cell summarising all checks.
- **Scenario switch**: a selector that picks which set of driver values the model uses.
- **Restating**: rearranging reported statements into your model's consistent layout.
- **Net debt**: debt minus cash (negative means net cash).
