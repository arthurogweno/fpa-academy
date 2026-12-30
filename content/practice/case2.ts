/**
 * Case 2: explain a 12% food cost overrun from a messy purchases export; recommend three actions.
 * Fictional: Kayole, March 2029. Budget KES 1,000,000.
 */
import type { WorkbookSpec } from "../../src/lib/types.ts";

export const budget: Record<string, number> = { Rice: 450_000, Beans: 250_000, Oil: 100_000, Vegetables: 120_000, Gas: 80_000 };
// [date, supplier, category as typed, amount as typed, invoice ref]
export const raw: string[][] = [
  ["02/03/2029", "Nafaka Traders", "Rice", "160,000.00", "INV-101"],
  ["03/03/2029", "Maharagwe Ltd", "Beans", "KES 125,000", "MB-551"],
  ["04/03/2029", "Fresh Farm", "Veg", "30,000", "FF-07"],
  ["05/03/2029", "Mafuta Bora", "Cooking oil", "57,500.00", "MO-33"],
  ["06/03/2029", "Gesi Express", "LPG gas", " 42500 ", "GX-210"],
  ["", "", "", "", ""],
  ["09/03/2029", "Nafaka Traders", "rice ", "140,000", "INV-108"],
  ["11/03/2029", "Fresh Farm", "Vegetables", "30,000.00", "FF-08"],
  ["12/03/2029", "Mama Mboga (cash)", "VEG", "18,000", "CASH-1203"],
  ["13/03/2029", "Maharagwe Ltd", "beans", "125,000", "MB-560"],
  ["16/03/2029", "Nafaka Traders", "RICE", "155,000.00", "INV-115"],
  ["18/03/2029", "Fresh Farm", "Veg", "30,000", "FF-09"],
  ["19/03/2029", "Mafuta Bora", "Oil", "57,500", "MO-41"],
  ["20/03/2029", "Gesi Express", "Gas", "42,500", "GX-233"],
  ["22/03/2029", "Maharagwe Ltd", "Beans", "-5,000", "MB-CN-12"],
  ["23/03/2029", "Nafaka Traders", "Rice", "35,000", "INV-121"],
  ["24/03/2029", "Mama Mboga (cash)", "veg", "12,000", "CASH-2403"],
  ["25/03/2029", "Fresh Farm", "Vegetables", "30,000", "FF-10"],
  ["26/03/2029", "Nafaka Traders", "Rice", "35,000.00", "INV-121"],
  ["31/03/2029", "", "TOTAL", "1,120,000", ""],
];
const MAP: Record<string, string> = { rice: "Rice", beans: "Beans", veg: "Vegetables", vegetables: "Vegetables", "cooking oil": "Oil", oil: "Oil", "lpg gas": "Gas", gas: "Gas" };
const num = (s: string) => Number(s.replace(/KES|,|\s/g, ""));
const rows = raw.filter((r) => r[0] && r[2] !== "TOTAL").map((r) => ({ date: r[0], supplier: r[1], cat: MAP[r[2].trim().toLowerCase()], amt: num(r[3]), ref: r[4] }));
const seen = new Set<string>();
const dups = rows.filter((r) => { const k = `${r.ref}|${r.amt}`; if (seen.has(k)) return true; seen.add(k); return false; });
const clean = rows.filter((r, i) => rows.findIndex((x) => x.ref === r.ref && x.amt === r.amt) === i);
const sum = (xs: { amt: number }[]) => xs.reduce((a, r) => a + r.amt, 0);
const byCat = (c: string) => sum(clean.filter((r) => r.cat === c));
const budgetTotal = Object.values(budget).reduce((a, b) => a + b, 0);

export const calcs: Record<string, () => number> = {
  rawRows: () => raw.length,
  dataRows: () => rows.length,
  reported: () => sum(rows),
  budgetTotal: () => budgetTotal,
  overrun: () => sum(rows) - budgetTotal,
  overrunPct: () => ((sum(rows) - budgetTotal) / budgetTotal) * 100,
  duplicate: () => sum(dups),
  cleanTotal: () => sum(clean),
  trueOverrun: () => sum(clean) - budgetTotal,
  trueOverrunPct: () => ((sum(clean) - budgetTotal) / budgetTotal) * 100,
  riceVar: () => byCat("Rice") - budget.Rice, beansVar: () => byCat("Beans") - budget.Beans, oilVar: () => byCat("Oil") - budget.Oil,
  vegVar: () => byCat("Vegetables") - budget.Vegetables, gasVar: () => byCat("Gas") - budget.Gas,
  emergencyVeg: () => sum(clean.filter((r) => r.supplier.startsWith("Mama Mboga"))),
  riceOverPct: () => ((byCat("Rice") - budget.Rice) / budget.Rice) * 100,
};

export const workbook: WorkbookSpec = {
  fileName: "FPA-Academy-Case-2-Cost-Overrun.xlsx",
  sheets: [
    { name: "Purchases export", widths: [12, 20, 14, 14, 12], boldRows: [0], rows: [["Date", "Supplier", "Category", "Amount", "Invoice ref"], ...raw.map((r) => [...r])] },
    { name: "Budget", widths: [14, 14], boldRows: [0], rows: [["Category", "March budget"], ...Object.entries(budget).map(([k, v]) => [k, v])] },
    {
      name: "Answers", widths: [52, 16, 40], boldRows: [0, 7],
      rows: [
        ["Clean the export, then fill in", "Value", "Hint"],
        ["Reported total (as exported, excluding the TOTAL row)", null, "Should show the 12% overrun"],
        ["Duplicate payment found (KES)", null, "Same invoice ref and amount twice"],
        ["Clean total after removing the duplicate (KES)", null, ""],
        ["Rice variance vs budget (KES, + = over)", null, "Map rice/RICE/rice  to one category"],
        ["Vegetables variance vs budget (KES, + = over)", null, "Note the cash purchases"],
        ["Your three actions (owner, date)", "", ""],
        ["Checks", "", ""],
        ["Duplicate right", { f: `=B3=${sum(dups)}` }, ""],
        ["Clean total right", { f: `=B4=${sum(clean)}` }, ""],
        ["Rice right", { f: `=B5=${byCat("Rice") - budget.Rice}` }, ""],
        ["All checks", { f: "=AND(B9:B11)" }, ""],
      ],
    },
  ],
};
