/**
 * Module 3.3: every number in the lessons, questions and exercise is computed here.
 * Data: the same fictional petty-cash exports as module 1.5, plus a Jan–Feb budget by kitchen.
 * The results below are what the pandas code in the lessons produces.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";
import { janRaw, febRaw, kitchens } from "../1.5-power-query/calcs.ts";

export const budget = { KAY: 50_000, MUK: 45_000, KIB: 25_000, RUI: 40_000 };
const clean = (rows: typeof janRaw) => rows.filter((r) => r[0] !== "").map((r) => ({ code: r[3].trim().toUpperCase(), amt: Number(r[4].replace(/,/g, "")), fee: r[2] === "Transaction cost" }));
const all = [...clean(janRaw), ...clean(febRaw)];
const pays = all.filter((r) => !r.fee);
const by = (c: string) => pays.filter((r) => r.code === c).reduce((a, r) => a + r.amt, 0);
const codes = Object.keys(budget) as (keyof typeof budget)[];
const variance = (c: keyof typeof budget) => budget[c] - by(c);

export const calcs: Record<string, () => number> = {
  rawRows: () => janRaw.length + febRaw.length,
  cleanRows: () => all.length,
  payRows: () => pays.length,
  paidTotal: () => pays.reduce((a, r) => a + r.amt, 0),
  budgetTotal: () => codes.reduce((a, c) => a + budget[c], 0),
  totalVar: () => codes.reduce((a, c) => a + variance(c), 0),
  kayVar: () => variance("KAY"), mukVar: () => variance("MUK"), kibVar: () => variance("KIB"), ruiVar: () => variance("RUI"),
  kayVarPct: () => (-variance("KAY") / budget.KAY) * 100,
  overBudgetCount: () => codes.filter((c) => variance(c) < 0).length,
  kitchensCount: () => kitchens.length,
  minutesManual: () => 60, minutesScript: () => 2,
  hoursSavedYear: () => ((60 - 2) * 12) / 60,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-3.3-Python-Petty-Cash-Variance.xlsx",
  sheets: [
    { name: "jan_export", widths: [12, 18, 36, 10, 12], boldRows: [0], rows: [["Receipt No.", "Completion Time", "Details", "Kitchen", "Paid Out"], ...janRaw.map((r) => [...r])] },
    { name: "feb_export", widths: [12, 18, 36, 10, 12], boldRows: [0], rows: [["Receipt No.", "Completion Time", "Details", "Kitchen", "Paid Out"], ...febRaw.map((r) => [...r])] },
    { name: "budget", widths: [10, 14], boldRows: [0], rows: [["Code", "Budget Jan–Feb"], ...codes.map((c) => [c, budget[c]])] },
    {
      name: "Answers", widths: [52, 16, 44], boldRows: [0, 6],
      rows: [
        ["Run your script on this workbook, then type its results here", "Result", "Hint"],
        ["Payment rows after cleaning (fees excluded)", null, "dropna, strip/upper, filter Details"],
        ["Total paid", null, "df['amount'].sum()"],
        ["Total variance (budget − actual)", null, "merge with budget, then subtract"],
        ["Kitchens over budget (count)", null, "(var < 0).sum()"],
        ["Kayole variance", null, ""],
        ["Checks", "", ""],
        ["Rows right", { f: `=B2=${pays.length}` }, ""],
        ["Total variance right", { f: `=B4=${codes.reduce((a, c) => a + variance(c), 0)}` }, ""],
        ["Kayole right", { f: `=B6=${variance("KAY")}` }, ""],
        ["All checks", { f: "=AND(B8:B10)" }, ""],
      ],
    },
  ],
};
