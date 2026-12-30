/**
 * Module 4.2: every number in the lessons, questions and exercise is computed here.
 * Case: Kayole kitchen's monthly review with its operations lead after the February rice variance (module 2.3).
 * Standard 75 g of rice per standard plate at KES 150/kg; 76,000 standard plates a month.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const stdGrams = 75, pricePerKg = 150, plates = 76_000, operatingMonths = 9;
export const grams = { Feb: 78, Mar: 77, Apr: 75.5, May: 75.2 };
const excess = (g: number) => ((g - stdGrams) * plates / 1000) * pricePerKg;
const saved = (g: number) => excess(grams.Feb) - excess(g);

export const calcs: Record<string, () => number> = {
  excessFeb: () => excess(grams.Feb),
  excessMar: () => excess(grams.Mar), excessApr: () => excess(grams.Apr), excessMay: () => excess(grams.May),
  savedMar: () => saved(grams.Mar), savedApr: () => saved(grams.Apr), savedMay: () => saved(grams.May),
  savedTotal: () => saved(grams.Mar) + saved(grams.Apr) + saved(grams.May),
  fullYearValue: () => excess(grams.Feb) * operatingMonths,
  kgPerGram: () => plates / 1000,
  costPerGram: () => (plates / 1000) * pricePerKg,
  // time: a partner's month
  hoursMonth: () => 160, hoursReporting: () => 96, hoursPartneringTarget: () => 160 * 0.4,
  reportingShare: () => (96 / 160) * 100,
};

const ms = Object.keys(grams) as (keyof typeof grams)[];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-4.2-Kitchen-Review-Tracker.xlsx",
  sheets: [
    {
      name: "Tracker", widths: [34, 12, 12, 12, 12], boldRows: [0, 7],
      rows: [
        ["Kayole rice portioning", ...ms],
        ["Grams of rice per standard plate", ...ms.map((m) => grams[m])],
        ["Standard grams", ...ms.map(() => stdGrams)],
        ["Standard plates served", ...ms.map(() => plates)],
        ["Rice price (KES/kg, at standard)", ...ms.map(() => pricePerKg)],
        ["Excess cost (KES)", null, null, null, null],
        ["Saved vs February (KES)", null, null, null, null],
        ["Checks", "", "", "", ""],
        ["February excess right", { f: `=ROUND(B6,0)=${excess(grams.Feb)}` }, "", "", ""],
        ["May saving right", { f: `=ROUND(E7,0)=${Math.round(saved(grams.May))}` }, "", "", ""],
        ["Total saved Mar–May right", { f: `=ROUND(SUM(C7:E7),0)=${Math.round(saved(grams.Mar) + saved(grams.Apr) + saved(grams.May))}` }, "", "", ""],
        ["All checks", { f: "=AND(B9:B11)" }, "", "", ""],
      ],
    },
    {
      name: "Decision log", widths: [12, 30, 30, 20, 16, 16], boldRows: [0],
      rows: [["Date", "Insight you shared", "Decision the manager took", "Owner", "Value (KES)", "Followed up?"], [null, null, null, null, null, null]],
    },
  ],
};
