/**
 * Module 3.6: every number in the lessons, questions and exercise is computed here.
 * Case: an AI-drafted variance commentary for Kayole's February (module 2.3), checked line by line.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";
import { calcs as v } from "../2.3-variance-analysis/calcs.ts";

export const claims = [
  { text: "Surplus was KES 25k against a KES 129k budget.", aiValue: 25_080, truth: () => v.actSurplus(), ok: true },
  { text: "Rice price variance was −KES 39,280.", aiValue: -39_280, truth: () => v.ricePrice(), ok: false },
  { text: "Rice over-portioning cost KES 34,200.", aiValue: -34_200, truth: () => v.riceUsage(), ok: true },
  { text: "The enriched-plate mix shift added KES 12,276 to surplus.", aiValue: 12_276, truth: () => v.mix(), ok: false },
  { text: "Fixed costs were KES 18,000 over budget.", aiValue: -18_000, truth: () => v.fixedVar(), ok: true },
  { text: "Volume was 2,000 meals above budget, adding KES 11,836.", aiValue: 11_836, truth: () => v.volume(), ok: true },
  { text: "The overspend was caused by a fuel price increase.", aiValue: NaN, truth: () => NaN, ok: false },
  { text: "Beans were cheaper than standard, saving KES 15,200.", aiValue: 15_200, truth: () => v.beansPrice(), ok: true },
];
const errors = claims.filter((c) => !c.ok).length;
export const calcs: Record<string, () => number> = {
  claims: () => claims.length,
  errors: () => errors,
  errorRatePct: () => (errors / claims.length) * 100,
  ricePriceTruth: () => v.ricePrice(),
  ricePriceGap: () => Math.abs(v.ricePrice() - -39_280),
  mixTruth: () => v.mix(),
  mixSwing: () => 12_276 - v.mix(),
  minutesManual: () => 45, minutesAi: () => 10, minutesReview: () => 15,
  minutesSaved: () => 45 - (10 + 15),
  hoursSavedYear: () => ((45 - 25) * 12 * 6) / 60, // 6 kitchens, monthly
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-3.6-AI-Output-Audit.xlsx",
  sheets: [
    {
      name: "AI draft audit", widths: [60, 16, 16, 12, 40], boldRows: [0, claims.length + 1],
      rows: [
        ["Claim in the AI-drafted commentary", "AI's number", "Your check", "OK? (Y/N)", "Source used to check"],
        ...claims.map((c) => [c.text, Number.isFinite(c.aiValue) ? c.aiValue : "—", null, null, null]),
        ["Checks", "", "", "", ""],
        ["Errors found (count of N)", { f: `=COUNTIF(D2:D${claims.length + 1},"N")` }, "", "", ""],
        ["Right number of errors found", { f: `=B${claims.length + 3}=${errors}` }, "", "", ""],
        ["All checks", { f: `=AND(B${claims.length + 4})` }, "", "", ""],
      ],
    },
    {
      name: "AI error log", widths: [12, 22, 40, 30, 30], boldRows: [0],
      rows: [["Date", "Tool and task", "What it got wrong", "How you caught it", "Rule to prevent it"], [null, null, null, null, null]],
    },
  ],
};
