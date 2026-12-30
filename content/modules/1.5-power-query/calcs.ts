/**
 * Module 1.5: every number in the lessons, questions and exercise is computed here.
 * Data: fictional monthly mobile-money petty-cash exports for four kitchens, shaped like a
 * typical Lotus / M-Pesa statement export (text amounts, stray spaces, fee rows, a blank row).
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

type Raw = [string, string, string, string, string]; // Receipt, Completion time, Details, Kitchen, Paid out
export const janRaw: Raw[] = [
  ["RA41K2", "04/01/2027 08:15", "Payment to Mama Njeri Grocers", " KAY", "18,450.00"],
  ["RA41K2F", "04/01/2027 08:15", "Transaction cost", " KAY", "56.00"],
  ["RA52M9", "05/01/2027 10:02", "Payment to Kibera Gas Supplies", "KIB ", "6,200.00"],
  ["RA52M9F", "05/01/2027 10:02", "Transaction cost", "KIB ", "34.00"],
  ["RA63P1", "07/01/2027 09:40", "Payment to Ruiru Fresh Produce", "rui", "15,750.00"],
  ["", "", "", "", ""],
  ["RA74Q8", "11/01/2027 14:20", "Payment to Mukuru Boda Transport", "MUK", "2,750.00"],
  ["RA85R3", "12/01/2027 11:05", "Payment to Mama Njeri Grocers", "KAY", "17,600.00"],
  ["RA96S6", "18/01/2027 08:55", "Payment to Mukuru Cereals", "MUK ", "20,450.00"],
  ["RA07T2", "21/01/2027 13:30", "Payment to Kibera Gas Supplies", "KIB", "5,900.00"],
];
export const febRaw: Raw[] = [
  ["RB11A4", "01/02/2027 08:20", "Payment to Mama Njeri Grocers", "KAY", "19,100.00"],
  ["RB11A4F", "01/02/2027 08:20", "Transaction cost", "KAY", "56.00"],
  ["RB22B7", "03/02/2027 10:45", "Payment to Ruiru Fresh Produce", " RUI", "16,300.00"],
  ["RB33C1", "08/02/2027 09:10", "Payment to Kibera Gas Supplies", "kib", "6,050.00"],
  ["RB44D9", "15/02/2027 15:00", "Payment to Mukuru Cereals", "MUK", "21,800.00"],
  ["RB55E2", "16/02/2027 12:25", "Payment to Kibera Repairs Ltd", "KIB", "4,850.00"],
  ["RB66F5", "22/02/2027 09:35", "Payment to Mukuru Boda Transport", "MUK", "3,100.00"],
  ["RB77G8", "25/02/2027 11:50", "Payment to Ruiru Gas Point", "RUI", "5,600.00"],
];
export const kitchens = [
  { code: "KAY", name: "Kayole", county: "Nairobi" },
  { code: "MUK", name: "Mukuru", county: "Nairobi" },
  { code: "KIB", name: "Kibera", county: "Nairobi" },
  { code: "RUI", name: "Ruiru", county: "Kiambu" },
];
export const budgetCross = { kitchens: ["Kayole", "Mukuru", "Kibera", "Ruiru"], months: ["Jan", "Feb", "Mar"] };

const num = (s: string) => Number(s.replace(/,/g, ""));
const clean = (rows: Raw[]) => rows.filter((r) => r[0] !== "").map((r) => ({ id: r[0], date: r[1].slice(0, 10), what: r[2], code: r[3].trim().toUpperCase(), amt: num(r[4]), fee: r[2] === "Transaction cost" }));
const jan = clean(janRaw), feb = clean(febRaw);
const all = [...jan, ...feb];
const pays = all.filter((r) => !r.fee), fees = all.filter((r) => r.fee);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const byKitchen = (code: string) => sum(pays.filter((r) => r.code === code).map((r) => r.amt));

export const calcs: Record<string, () => number> = {
  janRawRows: () => janRaw.length,
  janBlankRows: () => janRaw.filter((r) => r[0] === "").length,
  janCleanRows: () => jan.length,
  janPayments: () => jan.filter((r) => !r.fee).length,
  janFeeRows: () => jan.filter((r) => r.fee).length,
  janPaidTotal: () => sum(jan.filter((r) => !r.fee).map((r) => r.amt)),
  janFeesTotal: () => sum(jan.filter((r) => r.fee).map((r) => r.amt)),
  janAllOut: () => sum(jan.map((r) => r.amt)),
  febPayments: () => feb.filter((r) => !r.fee).length,
  febPaidTotal: () => sum(feb.filter((r) => !r.fee).map((r) => r.amt)),
  appendedRows: () => all.length,
  appendedPayments: () => pays.length,
  paidTotal: () => sum(pays.map((r) => r.amt)),
  feesTotal: () => sum(fees.map((r) => r.amt)),
  feeSharePct: () => (sum(fees.map((r) => r.amt)) / sum(pays.map((r) => r.amt))) * 100,
  kayTotal: () => byKitchen("KAY"),
  mukTotal: () => byKitchen("MUK"),
  kibTotal: () => byKitchen("KIB"),
  ruiTotal: () => byKitchen("RUI"),
  nairobiTotal: () => sum(pays.filter((r) => kitchens.find((k) => k.code === r.code)!.county === "Nairobi").map((r) => r.amt)),
  kiambuTotal: () => sum(pays.filter((r) => kitchens.find((k) => k.code === r.code)!.county === "Kiambu").map((r) => r.amt)),
  distinctCodesRaw: () => new Set([...janRaw, ...febRaw].filter((r) => r[0]).map((r) => r[3])).size,
  distinctCodesClean: () => new Set(all.map((r) => r.code)).size,
  unpivotRows: () => budgetCross.kitchens.length * budgetCross.months.length,
  // Time saved (lesson 4)
  manualMinutes: () => 90,
  pqMinutes: () => 5,
  hoursSavedYear: () => ((90 - 5) * 12) / 60,
};

const rawSheet = (rows: Raw[]) => [["Receipt No.", "Completion Time", "Details", "Kitchen", "Paid Out"], ...rows.map((r) => [...r])];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-1.5-Lotus-Export-Pipeline.xlsx",
  sheets: [
    { name: "Jan export", widths: [12, 18, 36, 10, 12], boldRows: [0], rows: rawSheet(janRaw) },
    { name: "Feb export", widths: [12, 18, 36, 10, 12], boldRows: [0], rows: rawSheet(febRaw) },
    { name: "Kitchens", widths: [10, 14, 12], boldRows: [0], rows: [["Code", "Kitchen", "County"], ...kitchens.map((k) => [k.code, k.name, k.county])] },
    {
      name: "Budget (cross-tab)", widths: [14, 12, 12, 12], boldRows: [0],
      rows: [["Kitchen", ...budgetCross.months], ["Kayole", 40000, 42000, 41000], ["Mukuru", 48000, 50000, 49000], ["Kibera", 37000, 38000, 39000], ["Ruiru", 36000, 37000, 37000]],
    },
    {
      name: "Checks", widths: [44, 16, 40], boldRows: [0],
      rows: [
        ["Load your clean query as a Table named Payments, then:", "Value", "Should be"],
        ["Payment rows (fees excluded), Jan + Feb", null, String(pays.length)],
        ["Total paid (fees excluded)", null, String(sum(pays.map((r) => r.amt)))],
        ["Total transaction costs", null, String(sum(fees.map((r) => r.amt)))],
        ["Distinct kitchen codes after cleaning", null, "4"],
        ["Budget rows after unpivot", null, "12"],
        ["All checks", { f: `=AND(B2=${pays.length},B3=${sum(pays.map((r) => r.amt))},B4=${sum(fees.map((r) => r.amt))},B5=4,B6=12)` }, "TRUE when your pipeline is right"],
      ],
    },
  ],
};
