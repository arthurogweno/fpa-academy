---
title: Accruals, prepayments and timing
minutes: 45
illustration: prepaid-rent
caption: Change the payment, the months it covers and the months used. The expense follows usage; the cash follows the payment; the gap is a balance sheet item.
---

## One sentence

Accrual accounting records income when it's earned and costs when they're used, whatever day the cash moves, and the timing gaps become assets and liabilities on the balance sheet.

## Explain it simply

Imagine you pay a year's rent for a kitchen on 1 July. Cash leaves the bank in July, all of it. But by 31 December you've only *used* six months of that rent. The other six months are still "yours": you've paid for a future you haven't consumed yet.

So the accountant splits it:

- six months go to the income statement as **rent expense**;
- six months sit on the balance sheet as a **prepayment** (an asset), and become expense next year.

The opposite happens with salaries. Staff work all of December, but you pay them on 5 January. December's salary is a cost of December even though no cash moved. The accountant records an **accrual**: expense now, and a liability ("we owe this") on the balance sheet.

The same logic applies to income. You deliver meals in December and invoice the school; the school pays in February. December has the revenue; the balance sheet has a **receivable**.

| Situation | Income statement | Balance sheet |
| --- | --- | --- |
| Paid before using (rent, insurance) | Expense when used | Prepayment (asset) |
| Used before paying (salaries, electricity) | Expense when used | Accrual (liability) |
| Delivered before cash (credit sales) | Revenue when delivered | Receivable (asset) |
| Cash before delivering (school pays term fees upfront) | Revenue when delivered | Deferred revenue (liability) |

## Deep dive

**Why accruals exist.** The point is matching: the costs of a period should sit next to the revenue of that period, so profit reflects what really happened. IFRS (used in Kenya) requires accrual accounting for financial statements; IFRS 15 sets out when revenue counts (when control passes to the customer).

**Month-end close is mostly accruals.** In FP&A and in a finance team like the one you work in, a lot of close effort goes into: accruing invoices not yet received, releasing prepayments month by month, and estimating provisions (bad debts, staff leave). Each one is a judgement, and each one moves profit between months. That's why your variance analysis must always ask *"Is this a real change, or a timing difference?"*

**Accruals reverse.** An accrual for December electricity is reversed in January when the actual invoice arrives. If the actual bill differs from the estimate, the difference lands in January. A big "variance" in January that's really a bad December estimate is a classic trap.

**Deferred revenue is common in services.** A school that pays a term's meal fees up front gives you cash before you've earned anything. Until you deliver the meals, it's a liability: you owe the meals (or the money back).

**The cash flow statement undoes accruals.** In the indirect method, an increase in prepayments is subtracted (cash went out but it isn't expense yet) and an increase in accruals is added (expense was booked but no cash went out yet).

## Worked example

Mlo Bora paid {{kes:rentPaid}} on 1 July 2027 for 12 months of rent.

- Cost per month: {{kes:rentMonthly}}.
- Months used by 31 December: 6, so **rent expense = {{kes:rentExpense}}**.
- **Prepaid rent (asset) = {{kes:prepaid}}**, released to expense from January to June 2028.
- Cash flow in 2027: the full {{kes:rentPaid}} left the bank.

Salaries: {{kes:salariesPaid}} paid for January to November, plus {{kes:salariesAccrued}} for December paid on 5 January 2028.

- **Salary expense = {{kes:salaries}}** (twelve months of work).
- **Accrued salaries (liability) = {{kes:salariesAccrued}}**.
- Cash paid in 2027: {{kes:salariesPaid}}.

Another example: an insurance premium of KES 240,000 for the calendar year, paid in January. The expense in the first quarter is **{{kes:insuranceExpenseQ1}}**, not 240,000. Putting the whole premium in January would make January look terrible and February to December look too good.

## Common mistakes

- **Expensing a prepayment all at once.** It makes one month look awful and the rest too good.
- **Forgetting to accrue a cost because the invoice hasn't arrived.** The work happened; the cost belongs in that month.
- **Treating cash received in advance as revenue.** It's deferred revenue until you deliver.
- **Not reversing accruals**, so the cost is counted twice when the real invoice is booked.
- **Explaining a variance without checking timing.** Ask what was accrued last month first.

## In interviews

Expect: *"Revenue is up but cash is down. Why might that be?"* Good answers mention receivables growing (customers paying slower), inventory building, prepayments, or capital spending. Another common one: *"What's the difference between an accrual and a provision?"* An accrual is a cost you know (the amount is fairly certain, like December salaries); a provision is an estimate of an uncertain obligation (like a legal claim). Both are liabilities.

## Do it

In the starter workbook, compute Mlo Bora's rent expense and prepaid rent, and its salary expense and accrued salaries, then enter them on the **Statements** sheet. Write one sentence for each explaining why the expense differs from the cash paid.

## Key terms

- **Accrual accounting**: recording income when earned and costs when used, not when cash moves.
- **Prepayment**: cash paid before the cost is used; an asset until it's used.
- **Accrued expense**: a cost already used but not yet paid; a liability.
- **Deferred revenue**: cash received before delivering; a liability until delivered.
- **Matching**: putting costs in the same period as the revenue they help earn.
