/**
 * Module 3.1: every number in the lessons, questions and exercise is computed here.
 * Data: a fictional star schema of food spend (KES '000) for four kitchens, Jan–Mar 2028,
 * with budget and the same months of 2027 for year-on-year comparisons.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const kitchens = [
  { key: 1, name: "Kayole", county: "Nairobi" }, { key: 2, name: "Mukuru", county: "Nairobi" },
  { key: 3, name: "Kibera", county: "Nairobi" }, { key: 4, name: "Ruiru", county: "Kiambu" },
];
export const months = ["2028-01", "2028-02", "2028-03"];
export const budget: Record<string, number[]> = { Kayole: [1800, 1800, 1800], Mukuru: [2100, 2100, 2100], Kibera: [1600, 1600, 1600], Ruiru: [1500, 1500, 1500] };
export const actual: Record<string, number[]> = { Kayole: [1850, 1920, 1790], Mukuru: [2050, 2180, 2260], Kibera: [1620, 1580, 1700], Ruiru: [1450, 1560, 1530] };
export const ly: Record<string, number[]> = { Kayole: [1620, 1700, 1650], Mukuru: [1900, 1950, 2020], Kibera: [1500, 1480, 1560], Ruiru: [1300, 1390, 1410] };

const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
const tot = (t: Record<string, number[]>, f: (k: string) => boolean = () => true, m = [0, 1, 2]) => sum(Object.entries(t).filter(([k]) => f(k)).flatMap(([, v]) => m.map((i) => v[i])));
const nairobi = (k: string) => kitchens.find((x) => x.name === k)!.county === "Nairobi";

export const calcs: Record<string, () => number> = {
  actQ1: () => tot(actual), budQ1: () => tot(budget), lyQ1: () => tot(ly),
  varQ1: () => tot(budget) - tot(actual),
  varPctQ1: () => ((tot(actual) - tot(budget)) / tot(budget)) * 100,
  nairobiQ1: () => tot(actual, nairobi),
  kiambuQ1: () => tot(actual, (k) => !nairobi(k)),
  mukuruQ1: () => tot(actual, (k) => k === "Mukuru"),
  mukuruShare: () => (tot(actual, (k) => k === "Mukuru") / tot(actual)) * 100,
  ytdFeb: () => tot(actual, () => true, [0, 1]),
  marAct: () => tot(actual, () => true, [2]),
  yoyPct: () => (tot(actual) / tot(ly) - 1) * 100,
  mukuruVar: () => tot(budget, (k) => k === "Mukuru") - tot(actual, (k) => k === "Mukuru"),
  kayoleVar: () => tot(budget, (k) => k === "Kayole") - tot(actual, (k) => k === "Kayole"),
  factRows: () => 4 * 3,
  janAct: () => tot(actual, () => true, [0]),
};

const factRows = (t: Record<string, number[]>) => kitchens.flatMap((k) => months.map((m, i) => [`${m}-01`, k.key, t[k.name][i]]));
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-3.1-Power-BI-Star-Schema.xlsx",
  sheets: [
    { name: "FactActual", widths: [12, 12, 14], boldRows: [0], rows: [["Date", "KitchenKey", "Food spend ('000)"], ...factRows(actual)] },
    { name: "FactBudget", widths: [12, 12, 14], boldRows: [0], rows: [["Date", "KitchenKey", "Budget ('000)"], ...factRows(budget)] },
    { name: "FactLastYear", widths: [12, 12, 14], boldRows: [0], rows: [["Date (2027)", "KitchenKey", "Food spend ('000)"], ...kitchens.flatMap((k) => months.map((m, i) => [`${m.replace("2028", "2027")}-01`, k.key, ly[k.name][i]]))] },
    { name: "DimKitchen", widths: [12, 12, 12], boldRows: [0], rows: [["KitchenKey", "Kitchen", "County"], ...kitchens.map((k) => [k.key, k.name, k.county])] },
    {
      name: "Answers", widths: [52, 16, 40], boldRows: [0, 7],
      rows: [
        ["Build the model in Power BI, then type each card's value here", "Value", "Measure"],
        ["Total actual, Q1 2028 ('000)", null, "Actual = SUM(FactActual[Food spend])"],
        ["Variance vs budget, Q1 ('000, + = under budget)", null, "[Budget] − [Actual]"],
        ["Nairobi actual, Q1 ('000)", null, "CALCULATE([Actual], DimKitchen[County] = \"Nairobi\")"],
        ["Year-to-date actual at end of February ('000)", null, "TOTALYTD([Actual], DimDate[Date])"],
        ["Mukuru share of total, Q1 (%, 1 dp)", null, "DIVIDE([Actual], CALCULATE([Actual], ALL(DimKitchen)))"],
        ["Growth vs same months 2027 (%, 1 dp)", null, "Needs a date table covering 2027 and 2028"],
        ["Checks", "", ""],
        ["Actual right", { f: `=B2=${tot(actual)}` }, ""],
        ["Variance right", { f: `=B3=${tot(budget) - tot(actual)}` }, ""],
        ["Nairobi right", { f: `=B4=${tot(actual, nairobi)}` }, ""],
        ["YTD right", { f: `=B5=${tot(actual, () => true, [0, 1])}` }, ""],
        ["All checks", { f: "=AND(B9:B12)" }, ""],
      ],
    },
  ],
};
