---
title: Lookups with XLOOKUP
minutes: 45
illustration: lookup-flow
caption: Pick a code. XLOOKUP scans the lookup column top to bottom, stops at the first match, and returns the value from the same row of the return column.
---

## One sentence

XLOOKUP finds a value in one column and returns what sits on the same row in another column, so you can join any two tables safely.

## Explain it simply

Imagine a school register. You know a pupil's admission number and want their class. You run your finger down the admission-number column until you find the number, then slide across the same row to the class column. That's a lookup.

`=XLOOKUP(lookup_value, lookup_array, return_array)` does exactly that:

- **lookup_value**: what you're searching for (the admission number, or an item code like `OIL`).
- **lookup_array**: the column to search (all the admission numbers).
- **return_array**: the column to bring back (the classes, or the prices).

Before XLOOKUP, people used **VLOOKUP**, which needs a column *number* ("return column 4"). If someone inserts a column, 4 becomes the wrong column and the formula returns the wrong data without any warning. XLOOKUP points at the return column itself, so inserting columns can't break it.

## Deep dive

**The full signature.** `XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])`. The three optional arguments are where experts separate themselves:

- `if_not_found`: return a clear message like `"Code missing"` instead of `#N/A`. Never wrap lookups in `IFERROR` blindly: that hides real problems, such as a typo in the code.
- `match_mode`: `0` exact (the default), `-1` exact or next smaller, `1` exact or next larger, `2` wildcard. Next-smaller is how you look up tax bands or commission tiers.
- `search_mode`: `-1` searches from the bottom, so it finds the **last** match: for example, the most recent price for an item.

**Return several columns at once.** If `return_array` is several columns wide, XLOOKUP spills them all: one formula brings back item, unit and price.

**Two-way lookup.** Nest one XLOOKUP inside another: the inner one returns a whole column (by matching a header), and the outer one picks the row. This replaces the classic `INDEX/MATCH/MATCH`.

**INDEX/MATCH still matters.** Older workbooks (and colleagues on Excel 2016) use it everywhere: `=INDEX(return_col, MATCH(value, lookup_col, 0))`. Read it fluently. The `0` means exact match; forgetting it is a classic error.

**Duplicates.** XLOOKUP returns only the *first* match. If the lookup column has duplicates, you can get a silently wrong answer. Check uniqueness with `COUNTIF(column, value) > 1` before trusting a lookup, or use FILTER (lesson 4) when you want every match.

## Worked example

The kitchen buys from a supplier price list on the Prices sheet:

| Code | Item | Unit | Price (KES) |
| --- | --- | --- | --- |
| RIC | Rice | kg | 145 |
| BNS | Beans | kg | 160 |
| MAI | Maize | kg | 65 |
| OIL | Cooking oil | litre | 310 |
| SLT | Salt | kg | 50 |

This week's order is 250 kg of rice, 120 kg of beans and 40 litres of oil.

1. Price of oil: `=XLOOKUP("OIL", Prices[Code], Prices[Price])` returns **{{kes:oilPrice}}**.
2. On the order sheet, the line total for rice is `=B2*XLOOKUP(A2, Prices[Code], Prices[Price], "Code missing")` = 250 × 145 = **{{kes:riceLine}}**.
3. Copy the formula down for beans (120 × 160 = KES 19,200) and oil (40 × 310 = KES 12,400).
4. Order total: `=SUM(D2:D4)` = **{{kes:orderTotal}}**.

If someone types `0IL` (zero instead of the letter O), the line shows "Code missing" instead of a misleading zero, so you catch the error before the order goes out.

## Common mistakes

- **VLOOKUP with a hard-coded column number** that breaks when a column is inserted.
- **Approximate match by accident.** VLOOKUP's default is approximate (`TRUE`). On unsorted data it returns plausible but wrong values. XLOOKUP's default is exact, which is safer.
- **Wrapping everything in IFERROR(…, 0).** It turns "I couldn't find this" into a believable zero.
- **Numbers stored as text.** `"1001"` (text) won't match `1001` (number). If a lookup fails on data that looks right, check the data types.
- **Trailing spaces.** `"Kayole "` doesn't match `"Kayole"`. Clean with `TRIM` (lesson 5).

## In interviews

Expect: "What's the difference between VLOOKUP and XLOOKUP, and when would you still use INDEX/MATCH?" Answer: *XLOOKUP looks in any direction, defaults to exact match, has built-in not-found handling, and doesn't break when columns move. INDEX/MATCH does the same job in older Excel versions, so I read and maintain both.* A follow-up test: "Return the latest price for an item from a price history". The answer is XLOOKUP with `search_mode -1`, or with the history sorted by date.

## Do it

In the starter workbook, on **Your work**, task 3: return the oil price with XLOOKUP from the Prices sheet. Then build a three-line order (rice 250, beans 120, oil 40) with an `if_not_found` message, and deliberately mistype one code to see the message appear.

## Key terms

- **Lookup value**: the thing you're searching for.
- **Lookup array**: the column searched.
- **Return array**: the column whose value comes back from the matching row.
- **Exact match**: only an identical value counts; the safe default for codes and IDs.
- **Next smaller match**: returns the largest value not above the lookup value; used for bands and tiers.
