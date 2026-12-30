---
title: Dates, text and clean data
minutes: 40
illustration: eomonth-calendar
caption: Pick an invoice date and payment terms. The calendar shows the month end, the due date and how many days overdue it is on the report date.
---

## One sentence

Finance runs on month-ends and clean labels, so you need to calculate dates exactly and clean text before you trust any total.

## Explain it simply

Excel stores a date as a **number**: the count of days since the start of 1900. 17 January 2027 is day **{{int:invoiceSerial}}**. That's why you can subtract two dates to get the days between them, or add 30 to get a due date. The date you *see* is just formatting on top of that number.

Three date functions do most finance work:

- `EOMONTH(date, months)`: the last day of a month. `EOMONTH(date, 0)` is this month's end; `EOMONTH(date, -1)` is last month's end.
- `EDATE(date, months)`: the same day a number of months later (useful for loan schedules and contract renewals).
- `DATE(year, month, day)`: builds a date from parts, so you never type dates as text.

Text needs cleaning because people type things differently: "Kayole", "kayole " and "KAYOLE" are three different labels to Excel. `TRIM` removes extra spaces, `PROPER`/`UPPER` fix capitals, and `TEXT(date, "mmm-yy")` turns a date into a label like "Jan-27".

## Deep dive

**Month-end is the heartbeat of FP&A.** Closes, accruals, forecasts and reports are all keyed to month-ends. Build every time header with EOMONTH, never by typing dates: `=EOMONTH(Start, SEQUENCE(1,12,0))` (lesson 4) gives twelve perfect month-ends.

**Payment terms.** "Net 30" means 30 days after the invoice date: `=InvDate+30`. "30 days end of month" means 30 days after the end of the invoice month: `=EOMONTH(InvDate,0)+30`. These give different due dates and different cash-flow timing, which matters for the 13-week cash forecast in module 2.5.

**EDATE handles short months.** `EDATE(31 Jan, 1)` returns 28 Feb, not 3 March. Adding 30 days instead would drift.

**Ageing.** Days overdue at a report date: `=MAX(0, ReportDate - DueDate)`. Then bucket with `XLOOKUP(days, {0,31,61,91}, {"0–30","31–60","61–90","90+"}, , -1)`: a lookup with next-smaller match (lesson 2).

**Dates stored as text are a silent killer.** A date imported as text left-aligns, won't sum or sort correctly, and fails in SUMIFS date criteria. `ISNUMBER(cell)` tells you instantly. Fix with Power Query (module 1.5) or `DATEVALUE`.

**Clean once, at the source.** Put cleaning (TRIM, consistent case, valid codes) in a helper column or in Power Query, and use **Data Validation** drop-down lists so new entries can only be valid kitchens and categories. Prevention beats cleaning.

## Worked example

A supplier invoice for Kibera kitchen is dated **17 January 2027**. The report date is **28 February 2027**.

1. Month end of the invoice month: `=EOMONTH(DATE(2027,1,17),0)` = 31 Jan 2027 (serial {{int:eomJanSerial}}).
2. Due date on **net 30** terms: `=DATE(2027,1,17)+30` = **16 Feb 2027** (serial {{int:dueNet30Serial}}).
3. Due date on **30 days end of month** terms: `=EOMONTH(DATE(2027,1,17),0)+30` = **2 Mar 2027** (serial {{int:dueEomPlus30Serial}}).
4. On net 30, days overdue at 28 Feb: `=MAX(0, DATE(2027,2,28) - (DATE(2027,1,17)+30))` = **{{int:daysOverdueAtReport}} days**, so it goes in the 0–30 ageing bucket.
5. On 30-days-EOM terms, the same invoice isn't due yet at 28 Feb. Same invoice, different terms, different cash timing.
6. `=EDATE(DATE(2027,1,31),1)` returns 28 Feb 2027 (serial {{int:edate3Serial}}): February 2027 has {{int:daysInFeb2027}} days.

## Common mistakes

- **Typing dates as text** ("17/01/2027" in a text-formatted cell). Sums, sorts and SUMIFS all fail.
- **Day/month confusion.** Kenyan dates are day-first; some exports are month-first. 03/04 can be 3 April or 4 March. Use unambiguous formats like 17-Jan-2027.
- **Using +30 for "next month".** It drifts. Use EDATE or EOMONTH.
- **Not trimming imported labels**, so "Kayole " drops out of every SUMIFS.
- **Hard-coding TODAY() in a report.** The report changes every day. Use a report-date input cell.

## In interviews

"How do you build the date headers in a monthly forecast?" Answer: *one start-date input, then EOMONTH with SEQUENCE (or EOMONTH of the previous header, plus 1 month) across the row, so changing the start date shifts the whole timeline.* For accounting candidates, interviewers also like hearing you check for dates stored as text with ISNUMBER before building anything.

## Do it

Starter workbook, task 6: the month-end date of 17 Jan 2027 with EOMONTH. Then add an ageing table: three invoices (17 Jan, 2 Feb, 20 Feb), net 30 terms, report date 28 Feb, with days overdue and an ageing bucket for each.

## Key terms

- **Date serial**: the number Excel stores for a date (days since 1900).
- **EOMONTH**: returns the last day of a month, offset by a number of months.
- **EDATE**: moves a date by whole months, handling short months.
- **Ageing bucket**: a range of days overdue (0–30, 31–60 …) used in receivables reports.
- **Data Validation**: rules that limit what can be typed in a cell, such as a drop-down list.
