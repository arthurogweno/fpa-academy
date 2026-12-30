/**
 * Module 1.3: every number in the lessons, questions and exercise is computed here.
 * Case: Mlo Bora Foods considers a new kitchen in Ruiru (fictional figures, KES).
 * Market inputs: Kenya 364-day Treasury bill 8.9987% (CBK auction results dated 21 Dec 2026),
 * used as the risk-free rate; the equity risk premium is a stated teaching assumption.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const rf = 0.09;          // 364-day T-bill rounded: 8.9987% at the 17 Dec 2026 auction
export const erp = 0.07;         // equity risk premium: teaching assumption, stated in lesson 3
export const beta = 1.1;
export const kdPre = 0.13;       // Mlo Bora's bank loan rate for the project
export const taxRate = 0.3;
export const wE = 0.6, wD = 0.4; // target financing mix

export const ke = rf + beta * erp;
export const kdPost = kdPre * (1 - taxRate);
export const wacc = wE * ke + wD * kdPost;

// New kitchen: year 0 to year 5 (cash flows, KES)
export const capex = 25_000_000, wcIn = 1_000_000, salvage = 2_000_000;
export const opCf = [6_000_000, 8_000_000, 9_000_000, 9_000_000, 9_000_000];
export const flows = [-(capex + wcIn), opCf[0], opCf[1], opCf[2], opCf[3], opCf[4] + wcIn + salvage];

export const npvAt = (r: number, cfs = flows) => cfs.reduce((a, cf, t) => a + cf / Math.pow(1 + r, t), 0);
export function irrOf(cfs = flows): number {
  let lo = -0.9, hi = 1;
  for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (npvAt(lo, cfs) * npvAt(m, cfs) <= 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
function payback(cfs = flows): number {
  let cum = cfs[0];
  for (let t = 1; t < cfs.length; t++) { if (cum + cfs[t] >= 0) return t - 1 + -cum / cfs[t]; cum += cfs[t]; }
  return NaN;
}
const pmt = (r: number, n: number, pv: number) => (pv * r) / (1 - Math.pow(1 + r, -n));
const sd2 = Math.sqrt(0.6 * Math.pow(0.2 - 0.1, 2) + 0.4 * Math.pow(-0.05 - 0.1, 2));

export const calcs: Record<string, () => number> = {
  // TVM (lesson 1)
  fv1yr: () => 100_000 * (1 + rf),
  fv5yr: () => 100_000 * Math.pow(1 + rf, 5),
  pv3yr12: () => 1_000_000 / Math.pow(1.12, 3),
  df3yr12: () => 1 / Math.pow(1.12, 3),
  loanPmt: () => pmt(0.12, 5, 2_000_000),
  loanTotalPaid: () => pmt(0.12, 5, 2_000_000) * 5,
  perpetuity: () => 900_000 / 0.12,
  rule72: () => 72 / 9,
  doubleExact: () => Math.log(2) / Math.log(1 + rf),
  monthlyEffective: () => Math.pow(1 + 0.12 / 12, 12) - 1,
  monthlyEffectivePct: () => (Math.pow(1 + 0.12 / 12, 12) - 1) * 100,
  // Risk and return (lesson 3)
  rfPct: () => rf * 100,
  expReturn: () => 0.6 * 0.2 + 0.4 * -0.05,
  expReturnPct: () => (0.6 * 0.2 + 0.4 * -0.05) * 100,
  sdReturnPct: () => sd2 * 100,
  ke: () => ke,
  kePct: () => ke * 100,
  keBeta08Pct: () => (rf + 0.8 * erp) * 100,
  // WACC (lesson 4)
  kdPostPct: () => kdPost * 100,
  wacc: () => wacc,
  waccPct: () => wacc * 100,
  waccAllEquityPct: () => ke * 100,
  // Capital budgeting (lessons 2 and 5)
  capex: () => capex,
  outlay: () => capex + wcIn,
  cf1: () => flows[1], cf2: () => flows[2], cf3: () => flows[3], cf4: () => flows[4], cf5: () => flows[5],
  sumFlows: () => flows.reduce((a, b) => a + b, 0),
  npv: () => npvAt(wacc),
  npvAt10: () => npvAt(0.1),
  npvAt20: () => npvAt(0.2),
  irr: () => irrOf(),
  irrPct: () => irrOf() * 100,
  payback: () => payback(),
  pi: () => (npvAt(wacc) + capex + wcIn) / (capex + wcIn),
  pv1: () => flows[1] / (1 + wacc),
  npvCf10Down: () => npvAt(wacc, flows.map((c, t) => (t === 0 ? c : t === 5 ? opCf[4] * 0.9 + wcIn + salvage : c * 0.9))),
  breakevenCfScale: () => {
    // fraction of operating cash flows at which NPV = 0
    const pvOp = opCf.reduce((a, c, i) => a + c / Math.pow(1 + wacc, i + 1), 0);
    const pvOther = (wcIn + salvage) / Math.pow(1 + wacc, 5) - (capex + wcIn);
    return -pvOther / pvOp;
  },
  // simple examples
  smallNpv: () => -1000 + 600 / 1.1 + 600 / Math.pow(1.1, 2),
  smallIrrPct: () => irrOf([-1000, 600, 600]) * 100,
};

const years = ["Year 0", "Year 1", "Year 2", "Year 3", "Year 4", "Year 5"];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-1.3-New-Kitchen-NPV.xlsx",
  sheets: [
    {
      name: "Inputs", widths: [40, 16, 46], boldRows: [0, 8],
      rows: [
        ["Input", "Value", "Source / note"],
        ["Risk-free rate (364-day T-bill)", rf, "CBK auction results dated 21 Dec 2026: 8.9987%, rounded"],
        ["Equity risk premium", erp, "Teaching assumption (see lesson 3)"],
        ["Beta", beta, "Comparable listed food businesses (assumption)"],
        ["Pre-tax cost of debt", kdPre, "Bank's quoted rate for the project loan"],
        ["Tax rate", taxRate, "Kenya corporate rate"],
        ["Equity weight", wE, "Target mix"],
        ["Debt weight", wD, "Target mix"],
        ["Project", null, null],
        ["Kitchen capex (year 0)", capex, ""],
        ["Working capital (in at year 0, back at year 5)", wcIn, ""],
        ["Salvage value (year 5)", salvage, ""],
        ...opCf.map((c, i) => [`Operating cash flow, year ${i + 1}`, c, ""]),
      ],
    },
    {
      name: "Your work", widths: [36, 14, 14, 14, 14, 14, 14], boldRows: [0, 9],
      rows: [
        ["", ...years],
        ["Capex", null, null, null, null, null, null],
        ["Working capital", null, null, null, null, null, null],
        ["Operating cash flow", null, null, null, null, null, null],
        ["Salvage", null, null, null, null, null, null],
        ["Net cash flow", null, null, null, null, null, null],
        ["Cost of equity (CAPM)", null, "", "", "", "", ""],
        ["WACC", null, "", "", "", "", ""],
        ["NPV at WACC", null, "Use =B6+NPV(WACC, C6:G6)", "", "", "", ""],
        ["Checks", "", "", "", "", "", ""],
        ["Cost of equity right", { f: `=ROUND(B7,4)=${Math.round(ke * 1e4) / 1e4}` }, "", "", "", "", ""],
        ["WACC right", { f: `=ROUND(B8,4)=${Math.round(wacc * 1e4) / 1e4}` }, "", "", "", "", ""],
        ["NPV right (to the shilling)", { f: `=ROUND(B9,0)=${Math.round(npvAt(wacc))}` }, "", "", "", "", ""],
        ["All checks", { f: "=AND(B11:B13)" }, "", "", "", "", ""],
      ],
    },
  ],
};
