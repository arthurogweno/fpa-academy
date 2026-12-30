/**
 * Module 3.4: every number in the lessons, questions and exercise is computed here.
 * Case: valuing Mlo Bora Foods (fictional) at 1 January 2028 from its module 2.4 forecast.
 * Discount rate: risk-free 12% (Kenya 10-year bond yields were about 11–12.5% during 2026; check
 * the current CBK yield curve) + beta 1.0 × equity risk premium 7% = 19%. Mlo Bora repays its loan
 * in the forecast, so an all-equity rate is used for the whole firm. Comparable multiples are fictional.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";
import { forecast as F, open } from "../2.4-three-statement-model/calcs.ts";

export const rf = 0.12, beta = 1.0, erp = 0.07, g = 0.06, tax = 0.3;
export const r = rf + beta * erp;
const nwc = (y: Record<string, number>) => y.ar + y.inv + y.prepaid - y.ap - y.accrued;
const nwc0 = open.ar + open.inv + open.prepaid - open.ap - open.accrued;
const capex = [1_500_000, 1_000_000, 1_000_000, 1_000_000, 1_000_000];
export const fcff = F.map((y, i) => y.ebit * (1 - tax) + y.dep - capex[i] - (nwc(y) - (i === 0 ? nwc0 : nwc(F[i - 1]))));
const pv = fcff.map((c, i) => c / Math.pow(1 + r, i + 1));
const tv = (fcff[4] * (1 + g)) / (r - g);
const pvTv = tv / Math.pow(1 + r, 5);
const ev = pv.reduce((a, b) => a + b, 0) + pvTv;
const netDebt = open.loan - open.cash;
const equity = ev - netDebt;
const evAt = (rr: number, gg: number) => fcff.reduce((a, c, i) => a + c / Math.pow(1 + rr, i + 1), 0) + ((fcff[4] * (1 + gg)) / (rr - gg)) / Math.pow(1 + rr, 5);
export const comps = [ { name: "Comparable A", evEbitda: 5.5 }, { name: "Comparable B", evEbitda: 6.2 }, { name: "Comparable C", evEbitda: 7.0 }, { name: "Comparable D", evEbitda: 4.8 } ];
const median = (x: number[]) => { const s = [...x].sort((a, b) => a - b); return (s[1] + s[2]) / 2; };
const medMult = median(comps.map((c) => c.evEbitda));

export const calcs: Record<string, () => number> = {
  r: () => r, rPct: () => r * 100,
  fcff28: () => fcff[0], fcff29: () => fcff[1], fcff32: () => fcff[4],
  nopat28: () => F[0].ebit * (1 - tax),
  dNwc28: () => nwc(F[0]) - nwc0,
  pvFcff: () => pv.reduce((a, b) => a + b, 0),
  tv: () => tv, pvTv: () => pvTv, tvShare: () => (pvTv / ev) * 100,
  ev: () => ev, netDebt: () => netDebt, equity: () => equity,
  evR17: () => evAt(0.17, g), evR21: () => evAt(0.21, g), evG4: () => evAt(r, 0.04), evG8: () => evAt(r, 0.08),
  ebitda28: () => F[0].ebitda, medMult: () => medMult, evMultiple: () => medMult * F[0].ebitda,
  impliedMult: () => ev / F[0].ebitda,
  impliedExitMult: () => tv / F[4].ebitda,
  equityMultiple: () => medMult * F[0].ebitda - netDebt,
  ebitda32: () => F[4].ebitda,
  dep32: () => F[4].dep,
  pv28: () => pv[0],
  disc1: () => 1 / (1 + r),
  gordonSimple: () => (1_000_000 * 1.05) / (0.15 - 0.05),
  tvExitMult: () => 5.85 * F[4].ebitda,
  // capital allocation (lesson 5): kitchen NPV per KES invested vs dividend
  roic28: () => (F[0].ebit * (1 - tax)) / (F[0].ppe + nwc(F[0])) * 100,
};

const yrs = [2028, 2029, 2030, 2031, 2032];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-3.4-Mlo-Bora-DCF.xlsx",
  sheets: [
    {
      name: "Forecast", widths: [36, 14, 14, 14, 14, 14], boldRows: [0],
      rows: [
        ["From the module 2.4 model (KES)", ...yrs],
        ["EBIT", ...F.map((y) => Math.round(y.ebit))],
        ["Depreciation", ...F.map((y) => Math.round(y.dep))],
        ["Capex", ...capex],
        ["Operating working capital (closing)", ...F.map((y) => Math.round(nwc(y)))],
        ["EBITDA", ...F.map((y) => Math.round(y.ebitda))],
        ["Opening working capital (31 Dec 2027)", Math.round(nwc0), null, null, null, null],
      ],
    },
    {
      name: "Inputs", widths: [40, 12, 50], boldRows: [0],
      rows: [
        ["Input", "Value", "Source / reasoning"],
        ["Risk-free rate", rf, "Kenya 10-year bond yields ≈ 11–12% in early 2026 (check current CBK yield curve)"],
        ["Beta", beta, "Comparable food businesses (assumption)"],
        ["Equity risk premium", erp, "Teaching assumption (module 1.3)"],
        ["Tax rate", tax, "Kenya corporate rate"],
        ["Terminal growth", g, "Long-run nominal growth, at or below expected inflation + real growth"],
        ["Cash at valuation date", open.cash, "Balance sheet, 31 Dec 2027"],
        ["Debt at valuation date", open.loan, "Balance sheet, 31 Dec 2027"],
        ["Comparable EV/EBITDA multiples", "5.5, 6.2, 7.0, 4.8", "Fictional comparables"],
      ],
    },
    {
      name: "Valuation", widths: [44, 16, 40], boldRows: [0, 8],
      rows: [
        ["Your DCF", "KES", "Hint"],
        ["Discount rate", null, "rf + beta × ERP"],
        ["PV of FCFF 2028–2032", null, "FCFF = EBIT×(1−t) + dep − capex − ΔWC"],
        ["Terminal value (end 2032)", null, "FCFF2032 × (1+g) ÷ (r − g)"],
        ["PV of terminal value", null, ""],
        ["Enterprise value", null, ""],
        ["Equity value", null, "EV − debt + cash"],
        ["EV from median EV/EBITDA × 2028 EBITDA", null, ""],
        ["Checks", "", ""],
        ["Enterprise value right (to the nearest 1,000)", { f: `=ROUND(B6,-3)=${Math.round(ev / 1000) * 1000}` }, ""],
        ["Equity value right (to the nearest 1,000)", { f: `=ROUND(B7,-3)=${Math.round(equity / 1000) * 1000}` }, ""],
        ["All checks", { f: "=AND(B10:B11)" }, ""],
      ],
    },
  ],
};
