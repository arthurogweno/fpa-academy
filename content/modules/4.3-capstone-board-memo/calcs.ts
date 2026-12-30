/**
 * Module 4.3: every number in the lessons, questions and exercise is computed here.
 * Case: should Chakula Bora Trust (fictional) open 10 new kitchens? Ten-year appraisal, KES.
 * Hurdle rate 14%: set by the board, a little above the ~12% shilling 10-year government yield used in module 3.4.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const a = {
  kitchens: 10, capex: 8_000_000, mealsPerDay: 4_000, schoolDays: 190,
  contribution: 5, // KES per meal: parent fee + donor per-meal grant − food, gas and serving cost
  fixed: 1_800_000, ramp: [0.6, 0.85], years: 10, r: 0.14,
};
const fullMeals = a.mealsPerDay * a.schoolDays;
export const cf = (contrib = a.contribution, fixed = a.fixed) =>
  Array.from({ length: a.years }, (_, i) => fullMeals * (a.ramp[i] ?? 1) * contrib - fixed);
const npv = (flows: number[], r = a.r) => flows.reduce((s, c, i) => s + c / Math.pow(1 + r, i + 1), 0) - a.capex;
const irr = (flows: number[]) => { let lo = -0.9, hi = 1; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; npv(flows, m) > 0 ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
const payback = (flows: number[]) => { let c = 0; for (let i = 0; i < flows.length; i++) { if (c + flows[i] >= a.capex) return i + (a.capex - c) / flows[i]; c += flows[i]; } return NaN; };
// contribution at which NPV = 0
const beContrib = () => { let lo = 0, hi = 10; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; npv(cf(m)) > 0 ? (hi = m) : (lo = m); } return (lo + hi) / 2; };
const downContrib = a.contribution - 15 * 0.1 + 0 /* fees −10% of KES 15 */ - 24 * 0.03; // fees −10%, food +3%

export const calcs: Record<string, () => number> = {
  fullMeals: () => fullMeals,
  cf1: () => cf()[0], cf2: () => cf()[1], cf3: () => cf()[2],
  npvKitchen: () => npv(cf()), npvAll: () => npv(cf()) * a.kitchens,
  irrPct: () => irr(cf()) * 100,
  paybackYears: () => payback(cf()),
  capexAll: () => a.capex * a.kitchens,
  mealsAllYear: () => fullMeals * a.kitchens,
  childrenPerDay: () => a.mealsPerDay * a.kitchens,
  beContrib: () => beContrib(),
  contribHeadroomPct: () => ((a.contribution - beContrib()) / a.contribution) * 100,
  downContrib: () => downContrib,
  npvDown: () => npv(cf(downContrib)), npvDownAll: () => npv(cf(downContrib)) * a.kitchens,
  npv4: () => npv(cf(4)), npv6: () => npv(cf(6)),
  npvR12: () => npv(cf(), 0.12), npvR16: () => npv(cf(), 0.16),
  // phased plan: 3 kitchens now, 7 more a year later if the first 3 hit the year-1 contribution
  npvPhased: () => npv(cf()) * 3 + (npv(cf()) * 7) / (1 + a.r),
  capexAtRiskPhased: () => a.capex * 3,
  pvFactor10: () => 1 / Math.pow(1 + a.r, 10),
};

const yrs = Array.from({ length: a.years }, (_, i) => `Y${i + 1}`);
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-4.3-Ten-Kitchens-Appraisal.xlsx",
  sheets: [
    {
      name: "Inputs", widths: [44, 14, 50], boldRows: [0],
      rows: [
        ["Input (per kitchen)", "Value", "Source / reasoning"],
        ["Capex (KES)", a.capex, "Builder's quote and equipment list (fictional)"],
        ["Meals a day at full capacity", a.mealsPerDay, "Schools in the catchment"],
        ["School days a year", a.schoolDays, "Kenyan school calendar, about 190 days"],
        ["Contribution per meal (KES)", a.contribution, "Fee 15 + donor grant 14 − food, gas and serving 24"],
        ["Fixed costs a year (KES)", a.fixed, "Staff, rent, maintenance"],
        ["Ramp-up: year 1", a.ramp[0], "Share of full capacity"],
        ["Ramp-up: year 2", a.ramp[1], "Share of full capacity"],
        ["Hurdle rate", a.r, "Board-set: above the ~12% shilling 10-year yield"],
        ["Number of kitchens", a.kitchens, ""],
      ],
    },
    {
      name: "Appraisal", widths: [36, ...yrs.map(() => 11)], boldRows: [0, 6],
      rows: [
        ["Per kitchen (KES)", ...yrs],
        ["Capacity used", ...yrs.map(() => null)],
        ["Meals", ...yrs.map(() => null)],
        ["Contribution", ...yrs.map(() => null)],
        ["Net cash flow (after fixed costs)", ...yrs.map(() => null)],
        ["Discount factor", ...yrs.map(() => null)],
        ["Results", "", ...yrs.slice(1).map(() => "")],
        ["NPV per kitchen", null, ...yrs.slice(1).map(() => "")],
        ["NPV, 10 kitchens", null, ...yrs.slice(1).map(() => "")],
        ["Payback (years)", null, ...yrs.slice(1).map(() => "")],
        ["NPV right (nearest 1,000)", { f: `=ROUND(B8,-3)=${Math.round(npv(cf()) / 1000) * 1000}` }, ...yrs.slice(1).map(() => "")],
        ["Payback right (1 dp)", { f: `=ROUND(B10,1)=${Math.round(payback(cf()) * 10) / 10}` }, ...yrs.slice(1).map(() => "")],
        ["All checks", { f: "=AND(B11:B12)" }, ...yrs.slice(1).map(() => "")],
      ],
    },
  ],
};
