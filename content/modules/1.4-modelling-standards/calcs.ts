/**
 * Module 1.4: every number in the lessons, questions and exercise is computed here.
 * Case: a fictional six-month budget for one school kitchen (Kayole), January to June 2027.
 * The "messy" version contains three planted errors that the lessons teach you to find.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const inp = { mealsPerDay: 4_200, pricePerMeal: 25, foodCostPerMeal: 20, overheadPerMonth: 350_000 };
export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
export const schoolDays = [20, 20, 22, 6, 21, 22]; // April is mostly holiday

const meals = schoolDays.map((d) => d * inp.mealsPerDay);
const revenue = meals.map((m) => m * inp.pricePerMeal);
const food = meals.map((m) => m * inp.foodCostPerMeal);
const contribution = revenue.map((r, i) => r - food[i]);
const surplus = contribution.map((c) => c - inp.overheadPerMonth);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

// Planted errors in the messy model
export const hardcodedFebMeals = 4_000;           // Feb typed 4000 instead of linking to the input
const febMealsWrong = schoolDays[1] * hardcodedFebMeals;
const errFebContribution = (meals[1] - febMealsWrong) * (inp.pricePerMeal - inp.foodCostPerMeal);
const mayOverheadTypo = 530_000;                   // transposed digits in May overhead
const errMayOverhead = mayOverheadTypo - inp.overheadPerMonth;
const totalRowRangeShort = sum(surplus.slice(0, 5)); // total row stops at May (range error)

export const calcs: Record<string, () => number> = {
  mealsJan: () => meals[0],
  revenueJan: () => revenue[0],
  contributionJan: () => contribution[0],
  surplusJan: () => surplus[0],
  contributionPerMeal: () => inp.pricePerMeal - inp.foodCostPerMeal,
  breakevenMealsMonth: () => inp.overheadPerMonth / (inp.pricePerMeal - inp.foodCostPerMeal),
  breakevenDaysMonth: () => inp.overheadPerMonth / (inp.pricePerMeal - inp.foodCostPerMeal) / inp.mealsPerDay,
  surplusApr: () => surplus[3],
  totalMeals: () => sum(meals),
  totalRevenue: () => sum(revenue),
  totalSurplus: () => sum(surplus),
  errFebContribution: () => errFebContribution,
  errMayOverhead: () => errMayOverhead,
  totalRowShortBy: () => sum(surplus) - totalRowRangeShort,
  messyTotalSurplus: () => sum(surplus) - errFebContribution - errMayOverhead - surplus[5],
  checkGap: () => sum(surplus) - (sum(surplus) - errFebContribution - errMayOverhead - surplus[5]),
  priceUp1Surplus: () => sum(meals.map((m) => m * (inp.pricePerMeal + 1 - inp.foodCostPerMeal))) - inp.overheadPerMonth * 6,
  inputsCount: () => Object.keys(inp).length + schoolDays.length,
};

const blankRow = (label: string, unit: string) => [label, unit, null, null, null, null, null, null, null];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-1.4-Kayole-Budget-Refactor.xlsx",
  sheets: [
    {
      name: "Messy model", widths: [26, 10, 12, 12, 12, 12, 12, 12, 14], boldRows: [0],
      rows: [
        ["Kayole kitchen budget 2027 (as received)", "", ...months, "Total"],
        ["Meals", "", ...schoolDays.map((d, i) => (i === 1 ? { f: `=${d}*${hardcodedFebMeals}` } : { f: `=${d}*4200` })), { f: "=SUM(C2:H2)" }],
        ["Revenue", "", ...months.map((_, i) => ({ f: `=${String.fromCharCode(67 + i)}2*25` })), { f: "=SUM(C3:H3)" }],
        ["Food", "", ...months.map((_, i) => ({ f: `=${String.fromCharCode(67 + i)}2*20` })), { f: "=SUM(C4:H4)" }],
        ["Overheads", "", 350000, 350000, 350000, 350000, mayOverheadTypo, 350000, { f: "=SUM(C5:H5)" }],
        ["Surplus", "", ...months.map((_, i) => { const c = String.fromCharCode(67 + i); return { f: `=${c}3-${c}4-${c}5` }; }), { f: "=SUM(C6:G6)" }],
      ],
    },
    {
      name: "Inputs", widths: [30, 10, 14, 40], boldRows: [0],
      rows: [
        ["Input", "Unit", "Value", "Source / note"],
        ["Meals per school day", "meals", inp.mealsPerDay, "Kitchen manager, Dec 2026 roll count"],
        ["Price per meal (funded)", "KES", inp.pricePerMeal, "Contract rate"],
        ["Food cost per meal", "KES", inp.foodCostPerMeal, "Module 1.1 costing, rounded"],
        ["Overheads per month", "KES", inp.overheadPerMonth, "Staff, gas, transport"],
        ["School days", "days", null, "Row below, by month"],
        ["", "", ...months],
        ["School days by month", "days", ...schoolDays],
      ],
    },
    {
      name: "Your rebuild", widths: [26, 10, 12, 12, 12, 12, 12, 12, 14], boldRows: [0, 8],
      rows: [
        ["Rebuild here, FAST-style", "Unit", ...months, "Total"],
        blankRow("School days", "days"), blankRow("Meals", "meals"), blankRow("Revenue", "KES"), blankRow("Food cost", "KES"),
        blankRow("Contribution", "KES"), blankRow("Overheads", "KES"), blankRow("Surplus", "KES"),
        ["Checks", "", "", "", "", "", "", "", ""],
        ["Total surplus right", "", { f: `=I8=${sum(surplus)}` }, "", "", "", "", "", ""],
        ["Total = sum of months", "", { f: "=I8=SUM(C8:H8)" }, "", "", "", "", "", ""],
        ["All checks", "", { f: "=AND(C10:C11)" }, "", "", "", "", "", ""],
      ],
    },
  ],
};
