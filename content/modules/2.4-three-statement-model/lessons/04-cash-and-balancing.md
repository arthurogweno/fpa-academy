---
title: The cash flow, balancing and circularity
minutes: 55
illustration: cash-close
caption: Step through Mlo Bora's 2028 cash flow from net income to closing cash, and see the balance sheet balance.
---

## One sentence

The cash flow statement is built from the income statement and the changes in every balance-sheet line; its closing cash goes onto the balance sheet, and if everything is linked correctly, the balance sheet balances without any plug.

## Explain it simply

Once every balance-sheet line except cash is built, the cash flow statement does the rest:

- **Operating**: net income + depreciation ± the change in each working-capital line.
- **Investing**: − capex.
- **Financing**: + new borrowing − repayments − dividends + new shares.

Net cash flow + opening cash = **closing cash**. Put that number on the balance sheet. Assets now equal liabilities plus equity, because every change on the balance sheet has passed through the cash flow.

If it doesn't balance, *don't* plug the difference. Find the broken link.

## Deep dive

**Why it balances.** Every balance-sheet movement is either in the income statement (through retained earnings) or in the cash flow statement, or both. Cash is the only line left, and the cash flow statement computes it from all the others. If one movement is missing from the cash flow, the balance sheet is off by exactly that amount.

**Debugging an imbalance.**

1. Check the *first* year that doesn't balance; later years inherit the error.
2. Is the difference a number you recognise (a capex figure, a dividend, a change in payables)? Search for it.
3. Is it double a number? A sign error.
4. Does opening equal last year's closing on every line?
5. Check the change in retained earnings equals net income − dividends.

**Revolver (cash floor).** Real models often add a revolving credit line that draws automatically when cash would fall below a minimum, and repays when there's surplus cash. It needs care because interest on the revolver depends on the balance, which depends on interest.

**Circularity and how to handle it.**

- **Avoid it**: interest on opening balances (used here), dividends on prior-year profit.
- **Iterate**: turn on Excel's iterative calculation and compute interest on average balances. Add a "circuit breaker" switch that sets interest to zero if the model blows up, and document it.
- **Close it algebraically** for simple cases (solve for average balance).

Whichever you choose, say so on the cover sheet. A reviewer who finds an unexplained circularity will distrust the whole model.

**Free cash flow.** Cash from operations − capex. It's the cash available to repay debt and pay dividends, and the starting point for valuation in module 3.4.

## Worked example

Mlo Bora, 2028:

- Net income {{kes:ni28}} + depreciation {{kes:dep28}}.
- Working capital: receivables {{kes:dAR28}}, inventory {{kes:dInv28}}, prepaid −15,000, payables +{{int:dAP28}}, accruals +50,000, tax payable {{kes:dTax28}}.
- **Cash from operations {{kes:cfo28}}**.
- Investing {{kes:cfi28}}. Financing {{kes:cff28}} (loan repayment 400,000 and dividend {{int:div28}}).
- Net cash flow {{kes:netCash28}}; **closing cash {{kes:cash28}}**.
- Balance sheet: assets {{kes:assets28}} = liabilities {{kes:liabs28}} + equity {{kes:equity28}}.

Over five years, free cash flow adds up to {{kes:cumFcf}}, the loan is fully repaid, dividends total {{kes:cumDiv}}, and cash reaches **{{kes:cash32}}** by 2032.

Interest on the *average* 2028 loan would be {{kes:avgLoan28Interest}} instead of {{kes:interest28}}: a small difference here, which is why using opening balances is a reasonable simplification for this model.

## Common mistakes

- **Plugging cash** (or "other liabilities") to force a balance.
- **Wrong sign on working-capital changes.**
- **Leaving circularity on** without a switch or documentation.
- **Debugging from the last year** instead of the first year that breaks.
- **Missing a financing flow** (a dividend or repayment that's in the balance sheet but not the cash flow).

## In interviews

*"Your balance sheet doesn't balance. How do you find the problem?"* Give the debugging steps: first year that breaks, recognise the difference, check signs (half or double), check roll-forwards, check retained earnings. Then: *"How do you handle circular references?"* Avoid where possible, iterate with a circuit breaker where needed, and document.

## Do it

Build the cash flow statement for 2028–2032, link closing cash to the balance sheet, and confirm the balance check is zero in every year. Then break it on purpose (flip one sign) and practise finding the error using the steps above.

## Key terms

- **Indirect cash flow**: net income adjusted for non-cash items and balance-sheet changes.
- **Plug**: a forced number that hides an error; never use one.
- **Revolver**: a credit line that draws and repays automatically to keep a minimum cash balance.
- **Iterative calculation**: Excel's setting that allows circular references to converge.
- **Circuit breaker**: a switch that breaks a circular calculation if it fails.
