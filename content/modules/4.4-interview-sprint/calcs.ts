/**
 * Module 4.4: every number in the lessons, questions and exercise is computed here.
 * Worked answers to the plan's interview questions and case studies.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";
import { calcs as cap } from "../4.3-capstone-board-memo/calcs.ts";

const t = 0.3;
export const fx = { usdCosts: 2_000_000, rate: 130, shock: 0.15, revenueKes: 1_000_000_000, costsKes: 900_000_000 };
const newRate = fx.rate * (1 + fx.shock);
const extraCost = fx.usdCosts * (newRate - fx.rate);

export const calcs: Record<string, () => number> = {
  // Q2: depreciation +10
  depNi: () => -10 * (1 - t), depCash: () => 10 * t, depPpe: () => -10, depRe: () => -10 * (1 - t), depAssets: () => -10 + 10 * t,
  // Q5: revenue 5% under, gross profit on budget
  budRev: () => 100, budCogs: () => 60, actRev: () => 95, actCogs: () => 55,
  budGm: () => 40, actGmPct: () => (40 / 95) * 100,
  // Case 4: KES depreciates 15%
  newRate: () => newRate, extraCost: () => extraCost,
  marginBefore: () => ((fx.revenueKes - fx.costsKes) / fx.revenueKes) * 100,
  marginAfter: () => ((fx.revenueKes - fx.costsKes - extraCost) / fx.revenueKes) * 100,
  marginHitPts: () => (extraCost / fx.revenueKes) * 100,
  hedgeShare: () => 50, extraCostHedged: () => extraCost * 0.5,
  // Case 3: ten kitchens (from 4.3)
  caseNpvAll: () => cap.npvAll(), casePayback: () => cap.paybackYears(),
  // Sprint
  mocks: () => 10, minutesPerAnswer: () => 2, questions: () => 12,
  casesTimed: () => 4, caseMinutes: () => 90,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-4.4-Interview-Drills.xlsx",
  sheets: [
    {
      name: "Drills", widths: [62, 14, 40], boldRows: [0, 7],
      rows: [
        ["Answer each drill with a number (tax rate 30%)", "Your answer", "Hint"],
        ["Depreciation +10: change in net income", null, "−10 × (1 − t)"],
        ["Depreciation +10: change in cash", null, "Tax saved"],
        ["Depreciation +10: change in total assets", null, "PP&E and cash"],
        ["Revenue 95 vs budget 100, gross profit 40 on budget: actual gross margin %", null, "40 ÷ 95"],
        ["KES moves from 130 to 149.5 per USD: extra cost of USD 2m of costs (KES)", null, "2m × 19.5"],
        ["Same shock: margin hit on KES 1bn revenue (percentage points)", null, "Extra cost ÷ revenue"],
        ["Checks", "", ""],
        ["Net income right", { f: `=ROUND(B2,2)=${-10 * (1 - t)}` }, ""],
        ["Cash right", { f: `=ROUND(B3,2)=${10 * t}` }, ""],
        ["Assets right", { f: `=ROUND(B4,2)=${-10 + 10 * t}` }, ""],
        ["FX cost right", { f: `=ROUND(B6,0)=${extraCost}` }, ""],
        ["All checks", { f: "=AND(B9:B12)" }, ""],
      ],
    },
    {
      name: "Readiness", widths: [56, 14, 30], boldRows: [0],
      rows: [
        ["Signal (from your plan)", "Met? (Y/N)", "Evidence"],
        ["Seven projects published, each with a walkthrough", null, null],
        ["Three-statement model from blank in under 4 hours", null, null],
        ["PL-300 practice score of 80% or more", null, null],
        ["A real FP&A deliverable used by management", null, null],
        ["Every interview question answered in under 2 minutes, with numbers", null, null],
        ["A peer or mentor in FP&A would hire you", null, null],
        ["Ten mock case interviews done", null, null],
      ],
    },
  ],
};
