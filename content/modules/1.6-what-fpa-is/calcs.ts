/**
 * Module 1.6: every number in the lessons, questions and exercise is computed here.
 * Figures are illustrative (fictional kitchen, illustrative self-assessment). Facts about the
 * FP&A Trends Maturity Model are sourced in the lessons and videos.json.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

// Lesson 1: one month's food-cost variance at a kitchen
export const v = { budMeals: 84_000, budCost: 20, actMeals: 86_100, actCost: 20.4 };
const budget = v.budMeals * v.budCost, actual = v.actMeals * v.actCost;
const volVar = (v.actMeals - v.budMeals) * v.budCost;
const priceVar = (v.actCost - v.budCost) * v.actMeals;

// Lesson 2: illustrative maturity self-assessment (1 = Basic … 5 = Leading)
export const dims = ["Leadership", "Skills", "Business partnering", "Data", "Process", "Technology"];
export const scores = [2, 3, 2, 2, 3, 2];
export const target = [3, 3, 3, 3, 3, 3];
const avg = scores.reduce((a, b) => a + b, 0) / scores.length;

// Lesson 4: an analyst's week
export const week = { dataPrep: 14, reporting: 12, analysis: 10, partnering: 4 };
const weekTotal = week.dataPrep + week.reporting + week.analysis + week.partnering;

export const calcs: Record<string, () => number> = {
  budgetFood: () => budget,
  actualFood: () => actual,
  totalVar: () => actual - budget,
  totalVarPct: () => ((actual - budget) / budget) * 100,
  volVar: () => volVar,
  priceVar: () => priceVar,
  costPerMealVarPct: () => ((v.actCost - v.budCost) / v.budCost) * 100,
  extraMeals: () => v.actMeals - v.budMeals,
  maturityAvg: () => avg,
  maturityGapDims: () => scores.filter((s, i) => s < target[i]).length,
  maturityGapPoints: () => scores.reduce((a, s, i) => a + Math.max(0, target[i] - s), 0),
  weekTotal: () => weekTotal,
  valueAddPct: () => ((week.analysis + week.partnering) / weekTotal) * 100,
  valueAddPctAfter: () => ((week.analysis + week.partnering + 10) / weekTotal) * 100,
  rollingMonths: () => 12,
  reforecastsPerYear: () => 4,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-1.6-Planning-Cycle-Diagnosis.xlsx",
  sheets: [
    {
      name: "Maturity self-assessment", widths: [24, 12, 12, 46, 40], boldRows: [0, 8],
      rows: [
        ["Dimension", "Score now (1–5)", "Target (1–5)", "Evidence for today's score", "One step to move up"],
        ...dims.map((d) => [d, null, null, null, null]),
        ["Average", { f: "=AVERAGE(B2:B7)" }, { f: "=AVERAGE(C2:C7)" }, "", ""],
        ["Checks", "", "", "", ""],
        ["Every score between 1 and 5", { f: "=AND(COUNTIFS(B2:B7,\">=1\",B2:B7,\"<=5\")=6,COUNTIFS(C2:C7,\">=1\",C2:C7,\"<=5\")=6)" }, "", "", ""],
        ["Evidence written for every dimension", { f: "=COUNTA(D2:D7)=6" }, "", "", ""],
        ["A next step for every gap", { f: "=SUMPRODUCT(--(C2:C7>B2:B7),--(E2:E7=\"\"))=0" }, "", "", ""],
        ["All checks", { f: "=AND(B10:B12)" }, "", "", ""],
      ],
    },
    {
      name: "Planning calendar", widths: [26, 16, 16, 30, 30], boldRows: [0],
      rows: [
        ["Process", "When (month/day)", "Owner", "Inputs it uses", "Decisions it informs"],
        ["Strategy / long-range plan", null, null, null, null],
        ["Annual budget", null, null, null, null],
        ["Month-end close", null, null, null, null],
        ["Management reporting & variance", null, null, null, null],
        ["Reforecast", null, null, null, null],
        ["Board / donor reporting", null, null, null, null],
        ["Capex approvals", null, null, null, null],
      ],
    },
  ],
};
