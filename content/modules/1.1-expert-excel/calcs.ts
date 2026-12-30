/**
 * Module 1.1 — every number used in lessons, questions and the exercise is computed here.
 * Dataset: a fictional school-feeding NGO's January 2027 kitchen ledger (KES).
 * `npm run check:content` re-runs these and compares them with every stated answer.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export type Row = { id: number; date: string; kitchen: string; category: string; amount: number };

export const ledger: Row[] = [
  { id: 1, date: "2027-01-04", kitchen: "Kayole", category: "Food", amount: 18450 },
  { id: 2, date: "2027-01-04", kitchen: "Mukuru", category: "Gas", amount: 6200 },
  { id: 3, date: "2027-01-05", kitchen: "Kibera", category: "Food", amount: 21300 },
  { id: 4, date: "2027-01-06", kitchen: "Kayole", category: "Transport", amount: 2400 },
  { id: 5, date: "2027-01-07", kitchen: "Ruiru", category: "Food", amount: 15750 },
  { id: 6, date: "2027-01-08", kitchen: "Mukuru", category: "Food", amount: 19900 },
  { id: 7, date: "2027-01-11", kitchen: "Kibera", category: "Repairs", amount: 4850 },
  { id: 8, date: "2027-01-12", kitchen: "Kayole", category: "Food", amount: 17600 },
  { id: 9, date: "2027-01-13", kitchen: "Ruiru", category: "Gas", amount: 5900 },
  { id: 10, date: "2027-01-14", kitchen: "Kibera", category: "Transport", amount: 3100 },
  { id: 11, date: "2027-01-18", kitchen: "Mukuru", category: "Food", amount: 20450 },
  { id: 12, date: "2027-01-19", kitchen: "Kayole", category: "Gas", amount: 6050 },
  { id: 13, date: "2027-01-20", kitchen: "Ruiru", category: "Transport", amount: 2750 },
  { id: 14, date: "2027-01-21", kitchen: "Kibera", category: "Food", amount: 22100 },
  { id: 15, date: "2027-01-25", kitchen: "Mukuru", category: "Repairs", amount: 3600 },
  { id: 16, date: "2027-01-26", kitchen: "Ruiru", category: "Food", amount: 16300 },
];

export const prices = [
  { code: "RIC", item: "Rice", unit: "kg", price: 145 },
  { code: "BNS", item: "Beans", unit: "kg", price: 160 },
  { code: "MAI", item: "Maize", unit: "kg", price: 65 },
  { code: "OIL", item: "Cooking oil", unit: "litre", price: 310 },
  { code: "SLT", item: "Salt", unit: "kg", price: 50 },
];

export const order = [
  { code: "RIC", qty: 250 }, { code: "BNS", qty: 120 }, { code: "OIL", qty: 40 },
];

/** Grams (or ml) per meal for the standard rice-and-beans plate. */
export const recipe = [
  { code: "RIC", perMeal: 75 }, { code: "BNS", perMeal: 40 }, { code: "OIL", perMeal: 8 },
];
export const kayoleMealsPerDay = 4200;

// ---------- helpers ----------
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const sumifs = (pred: (r: Row) => boolean) => sum(ledger.filter(pred).map((r) => r.amount));
const price = (code: string) => prices.find((p) => p.code === code)!.price;

/** Excel date serial (1900 system) for an ISO date. */
export function excelSerial(iso: string): number {
  return Math.round((Date.parse(iso + "T00:00:00Z") - Date.UTC(1899, 11, 30)) / 86_400_000);
}
export function eomonth(iso: string, months: number): string {
  const d = new Date(iso + "T00:00:00Z");
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months + 1, 0)).toISOString().slice(0, 10);
}
export function edate(iso: string, months: number): string {
  const d = new Date(iso + "T00:00:00Z");
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d.getUTCDate(), last));
  return target.toISOString().slice(0, 10);
}
const addDays = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86_400_000);

// Invoice example (lesson 5)
export const invoiceDate = "2027-01-17";
export const reportDate = "2027-02-28";

export const calcs: Record<string, () => number> = {
  // Ledger totals
  ledgerTotal: () => sum(ledger.map((r) => r.amount)),
  ledgerRows: () => ledger.length,
  kayoleTotal: () => sumifs((r) => r.kitchen === "Kayole"),
  mukuruTotal: () => sumifs((r) => r.kitchen === "Mukuru"),
  kiberaTotal: () => sumifs((r) => r.kitchen === "Kibera"),
  ruiruTotal: () => sumifs((r) => r.kitchen === "Ruiru"),
  foodTotal: () => sumifs((r) => r.category === "Food"),
  gasTotal: () => sumifs((r) => r.category === "Gas"),
  transportTotal: () => sumifs((r) => r.category === "Transport"),
  repairsTotal: () => sumifs((r) => r.category === "Repairs"),
  kayoleFood: () => sumifs((r) => r.kitchen === "Kayole" && r.category === "Food"),
  kiberaFood: () => sumifs((r) => r.kitchen === "Kibera" && r.category === "Food"),
  mukuruFoodCount: () => ledger.filter((r) => r.kitchen === "Mukuru" && r.category === "Food").length,
  foodShare: () => sumifs((r) => r.category === "Food") / sum(ledger.map((r) => r.amount)),
  firstHalfTotal: () => sumifs((r) => r.date <= "2027-01-15"),
  over10k: () => ledger.filter((r) => r.amount > 10000).length,
  over10kTotal: () => sumifs((r) => r.amount > 10000),
  kayoleFoodAvg: () => sumifs((r) => r.kitchen === "Kayole" && r.category === "Food") / ledger.filter((r) => r.kitchen === "Kayole" && r.category === "Food").length,
  uniqueKitchens: () => new Set(ledger.map((r) => r.kitchen)).size,
  uniqueCategories: () => new Set(ledger.map((r) => r.category)).size,
  largestFood: () => Math.max(...ledger.filter((r) => r.category === "Food").map((r) => r.amount)),
  kayoleMealsPerDay: () => kayoleMealsPerDay,
  // Lookups (lesson 2)
  oilPrice: () => price("OIL"),
  orderTotal: () => sum(order.map((o) => o.qty * price(o.code))),
  riceLine: () => 250 * price("RIC"),
  // Meal costing (lesson 1)
  riceCostPerMeal: () => (75 / 1000) * price("RIC"),
  beansCostPerMeal: () => (40 / 1000) * price("BNS"),
  oilCostPerMeal: () => (8 / 1000) * price("OIL"),
  costPerMeal: () => sum(recipe.map((r) => (r.perMeal / 1000) * price(r.code))),
  kayoleDailyIngredients: () => kayoleMealsPerDay * sum(recipe.map((r) => (r.perMeal / 1000) * price(r.code))),
  riceUp10CostPerMeal: () => sum(recipe.map((r) => (r.perMeal / 1000) * price(r.code) * (r.code === "RIC" ? 1.1 : 1))),
  // Dates (lesson 5)
  invoiceSerial: () => excelSerial(invoiceDate),
  eomJanSerial: () => excelSerial(eomonth(invoiceDate, 0)),
  dueNet30Serial: () => excelSerial(addDays(invoiceDate, 30)),
  dueEomPlus30Serial: () => excelSerial(addDays(eomonth(invoiceDate, 0), 30)),
  daysOverdueAtReport: () => daysBetween(addDays(invoiceDate, 30), reportDate),
  edate3Serial: () => excelSerial(edate("2027-01-31", 1)),
  daysInFeb2027: () => Number(eomonth("2027-02-10", 0).slice(8, 10)),
  // Auditing (lesson 6)
  categorySumCheck: () => sumifs((r) => r.category === "Food") + sumifs((r) => r.category === "Gas") + sumifs((r) => r.category === "Transport") + sumifs((r) => r.category === "Repairs") - sum(ledger.map((r) => r.amount)),
  typoDifference: () => 21300 - 23100,
  typoGap: () => Math.abs(21300 - 23100),
  foodSharePct: () => (sumifs((r) => r.category === "Food") / sum(ledger.map((r) => r.amount))) * 100,
};

// ---------- Exercise workbook (Do it) ----------
const ledgerRows = ledger.map((r) => [r.id, r.date, r.kitchen, r.category, r.amount]);
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-1.1-Kitchen-Ledger-Starter.xlsx",
  sheets: [
    {
      name: "Ledger", widths: [6, 12, 12, 12, 12], boldRows: [0],
      rows: [["ID", "Date", "Kitchen", "Category", "Amount (KES)"], ...ledgerRows],
    },
    {
      name: "Prices", widths: [8, 16, 8, 12], boldRows: [0],
      rows: [["Code", "Item", "Unit", "Price (KES)"], ...prices.map((p) => [p.code, p.item, p.unit, p.price])],
    },
    {
      name: "Your work", widths: [34, 18, 44], boldRows: [0, 7, 15],
      rows: [
        ["Task", "Your formula here", "Hint"],
        ["1. Total spend, all kitchens", null, "SUM over Ledger!E:E"],
        ["2. Kayole Food spend", null, "SUMIFS with two conditions"],
        ["3. Price of Cooking oil (code OIL)", null, "XLOOKUP on Prices"],
        ["4. Number of distinct kitchens", null, "COUNTA(UNIQUE(...))"],
        ["5. Count of payments over KES 10,000", null, "COUNTIFS with \">10000\""],
        ["6. Month-end date of 17 Jan 2027", null, "EOMONTH(date, 0), format as date"],
        ["Spill area", "", ""],
        ["7. Spill the kitchen list here (B9):", null, "=SORT(UNIQUE(Ledger!C2:C17))"],
        [null, null, null], [null, null, null], [null, null, null],
        ["8. Food spend per kitchen (next to each kitchen above)", null, "SUMIFS using the spilled list: B9#"],
        [null, null, null], [null, null, null],
        ["Checks (these turn TRUE when you're right)", "", ""],
        ["Task 1", { f: "=B2=SUM(Ledger!E2:E17)" }, ""],
        ["Task 2", { f: '=B3=SUMIFS(Ledger!E2:E17,Ledger!C2:C17,"Kayole",Ledger!D2:D17,"Food")' }, ""],
        ["Task 3", { f: "=B4=310" }, ""],
        ["Task 4", { f: "=B5=4" }, ""],
        ["Task 5", { f: '=B6=COUNTIF(Ledger!E2:E17,">10000")' }, ""],
        ["All checks", { f: "=AND(B17:B21)" }, "The ledger balances when this is TRUE"],
      ],
    },
  ],
};
