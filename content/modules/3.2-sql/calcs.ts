/**
 * Module 3.2: every number in the lessons, questions and exercise is computed here.
 * Data: a fictional general-ledger extract (gl_entries), an accounts table and a kitchens table.
 * The results below are what each SQL query in the lessons returns.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const accounts = [
  { account: 4000, name: "Meal income", type: "Income" }, { account: 5100, name: "Food", type: "Cost" },
  { account: 5200, name: "Gas", type: "Cost" }, { account: 6100, name: "Salaries", type: "Cost" },
  { account: 6200, name: "Rent", type: "Cost" }, { account: 6300, name: "Training", type: "Cost" },
];
const base: Record<string, Record<string, number[]>> = {
  "2028-01": { Kayole: [2_800_000, 1_850_000, 160_000, 242_000, 150_000], Mukuru: [3_200_000, 2_050_000, 185_000, 286_000, 160_000] },
  "2028-02": { Kayole: [2_950_000, 1_920_000, 170_000, 242_000, 150_000], Mukuru: [3_350_000, 2_180_000, 190_000, 286_000, 160_000] },
};
export const gl: { month: string; kitchen: string; account: number; amount: number }[] = [];
for (const [month, ks] of Object.entries(base)) for (const [kitchen, v] of Object.entries(ks)) [4000, 5100, 5200, 6100, 6200].forEach((a, i) => gl.push({ month, kitchen, account: a, amount: v[i] }));

const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
const sel = (f: (r: (typeof gl)[number]) => boolean) => sum(gl.filter(f).map((r) => r.amount));
const isInc = (a: number) => a === 4000;
const surplus = (m?: string, k?: string) => sel((r) => (!m || r.month === m) && (!k || r.kitchen === k) && isInc(r.account)) - sel((r) => (!m || r.month === m) && (!k || r.kitchen === k) && !isInc(r.account));
const foodBy = (m: string, k: string) => sel((r) => r.month === m && r.kitchen === k && r.account === 5100);

export const calcs: Record<string, () => number> = {
  rows: () => gl.length,
  janIncome: () => sel((r) => r.month === "2028-01" && isInc(r.account)),
  janCosts: () => sel((r) => r.month === "2028-01" && !isInc(r.account)),
  janSurplus: () => surplus("2028-01"),
  febSurplus: () => surplus("2028-02"),
  ytdSurplus: () => surplus(),
  kayoleJanSurplus: () => surplus("2028-01", "Kayole"),
  mukuruFebSurplus: () => surplus("2028-02", "Mukuru"),
  foodTotal: () => sel((r) => r.account === 5100),
  foodFebMukuru: () => foodBy("2028-02", "Mukuru"),
  foodMoMMukuru: () => foodBy("2028-02", "Mukuru") - foodBy("2028-01", "Mukuru"),
  foodMoMKayole: () => foodBy("2028-02", "Kayole") - foodBy("2028-01", "Kayole"),
  unusedAccounts: () => accounts.filter((a) => !gl.some((r) => r.account === a.account)).length,
  costRowsOver200k: () => gl.filter((r) => !isInc(r.account) && r.amount > 200_000).length,
  avgFood: () => sel((r) => r.account === 5100) / gl.filter((r) => r.account === 5100).length,
  surplusMarginJan: () => (surplus("2028-01") / sel((r) => r.month === "2028-01" && isInc(r.account))) * 100,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-3.2-SQL-Monthly-PnL.xlsx",
  sheets: [
    { name: "gl_entries", widths: [10, 10, 10, 14], boldRows: [0], rows: [["month", "kitchen", "account", "amount"], ...gl.map((r) => [r.month, r.kitchen, r.account, r.amount])] },
    { name: "accounts", widths: [10, 16, 10], boldRows: [0], rows: [["account", "name", "type"], ...accounts.map((a) => [a.account, a.name, a.type])] },
    {
      name: "Answers", widths: [56, 16, 50], boldRows: [0, 6],
      rows: [
        ["Load both sheets as tables (e.g. into SQLite or BigQuery), run your queries, type results here", "Result", "Hint"],
        ["Total surplus, Jan–Feb 2028 (income − costs)", null, "SUM(CASE WHEN type='Income' THEN amount ELSE -amount END)"],
        ["January surplus", null, "GROUP BY month"],
        ["Accounts with no entries (count)", null, "LEFT JOIN … WHERE gl.account IS NULL"],
        ["Mukuru food, change Feb vs Jan", null, "LAG(amount) OVER (PARTITION BY kitchen ORDER BY month)"],
        ["Kayole January surplus", null, "WITH … AS (…) — a CTE per kitchen and month"],
        ["Checks", "", ""],
        ["YTD surplus right", { f: `=B2=${surplus()}` }, ""],
        ["January surplus right", { f: `=B3=${surplus("2028-01")}` }, ""],
        ["Unused accounts right", { f: `=B4=${accounts.filter((a) => !gl.some((r) => r.account === a.account)).length}` }, ""],
        ["LAG result right", { f: `=B5=${foodBy("2028-02", "Mukuru") - foodBy("2028-01", "Mukuru")}` }, ""],
        ["All checks", { f: "=AND(B8:B11)" }, ""],
      ],
    },
  ],
};
