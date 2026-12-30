/**
 * Module 2.4: every number in the lessons, questions and exercise is computed here.
 * Case: a five-year (2028–2032) three-statement forecast for Mlo Bora Foods, the fictional
 * caterer from module 1.2, starting from its 31 December 2027 balance sheet.
 * Interest is charged on the opening loan balance, so the model has no circular reference.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const open = { cash: 5_060_000, ar: 1_500_000, inv: 400_000, prepaid: 300_000, ppeCost: 3_000_000, accDep: 600_000,
  ap: 800_000, accrued: 200_000, taxPay: 498_000, loan: 2_000_000, share: 5_000_000, re: 1_162_000, ni2027: 1_162_000, rev2027: 12_000_000 };
export const years = [2028, 2029, 2030, 2031, 2032];
export const as = {
  growth: [0.25, 0.2, 0.15, 0.1, 0.08],
  cogsPct: 0.55, salaryPct: 0.2, otherPct: 0.03,
  rent0: 600_000, rentGrowth: 0.05,
  capex: [1_500_000, 1_000_000, 1_000_000, 1_000_000, 1_000_000], life: 5,
  dso: 45, dio: 22, dpo: 44, accruedMonths: 1,
  tax: 0.3, loanRepay: 400_000, rate: 0.12, payout: 0.25,
};

type Y = Record<string, number>;
function run(a = as): Y[] {
  const out: Y[] = [];
  let p: Y = { ...open, revenue: open.rev2027, ni: open.ni2027 };
  // depreciation by vintage: opening asset (cost 3.0m bought Jan 2027) has 4 years left at 600k
  for (let i = 0; i < years.length; i++) {
    const y: Y = {};
    y.revenue = p.revenue * (1 + a.growth[i]);
    y.cogs = y.revenue * a.cogsPct;
    y.gross = y.revenue - y.cogs;
    y.salaries = y.revenue * a.salaryPct;
    y.rent = a.rent0 * Math.pow(1 + a.rentGrowth, i + 1);
    y.other = y.revenue * a.otherPct;
    y.ebitda = y.gross - y.salaries - y.rent - y.other;
    const openingAssetDep = i < 4 ? 600_000 : 0;
    let capexDep = 0;
    for (let k = 0; k <= i; k++) if (i - k < a.life) capexDep += a.capex[k] / a.life;
    y.dep = openingAssetDep + capexDep;
    y.ebit = y.ebitda - y.dep;
    y.interest = p.loan * a.rate;
    y.pbt = y.ebit - y.interest;
    y.taxExp = y.pbt * a.tax;
    y.ni = y.pbt - y.taxExp;
    // balance sheet
    y.ar = y.revenue * a.dso / 365;
    y.inv = y.cogs * a.dio / 365;
    y.prepaid = y.rent / 2;
    y.ap = y.cogs * a.dpo / 365;
    y.accrued = y.salaries * a.accruedMonths / 12;
    y.taxPay = y.taxExp;                      // this year's tax paid next year
    y.ppeCost = p.ppeCost + a.capex[i];
    y.accDep = p.accDep + y.dep;
    y.ppe = y.ppeCost - y.accDep;
    y.loan = Math.max(0, p.loan - a.loanRepay);
    y.div = p.ni * a.payout;
    y.share = p.share;
    y.re = p.re + y.ni - y.div;
    // cash flow (indirect)
    y.dAR = -(y.ar - p.ar); y.dInv = -(y.inv - p.inv); y.dPre = -(y.prepaid - p.prepaid);
    y.dAP = y.ap - p.ap; y.dAcc = y.accrued - p.accrued; y.dTax = y.taxPay - p.taxPay;
    y.cfo = y.ni + y.dep + y.dAR + y.dInv + y.dPre + y.dAP + y.dAcc + y.dTax;
    y.cfi = -a.capex[i];
    y.cff = -(p.loan - y.loan) - y.div;
    y.netCash = y.cfo + y.cfi + y.cff;
    y.cash = p.cash + y.netCash;
    y.assets = y.cash + y.ar + y.inv + y.prepaid + y.ppe;
    y.liabs = y.ap + y.accrued + y.taxPay + y.loan;
    y.equity = y.share + y.re;
    y.check = y.assets - y.liabs - y.equity;
    y.fcf = y.cfo + y.cfi;
    out.push(y);
    p = y;
  }
  return out;
}
const R = run();
export const forecast = R;
const Rhi = run({ ...as, cogsPct: 0.57 });   // gross margin 43% instead of 45%

const c: Record<string, () => number> = {};
const keys = ["revenue", "cogs", "gross", "salaries", "rent", "other", "ebitda", "dep", "ebit", "interest", "pbt", "taxExp", "ni",
  "ar", "inv", "prepaid", "ap", "accrued", "taxPay", "ppe", "loan", "div", "re", "cfo", "cfi", "cff", "netCash", "cash", "assets", "liabs", "equity", "check", "fcf", "dAR", "dInv", "dAP", "dTax"];
for (const k of keys) { c[`${k}28`] = () => R[0][k]; c[`${k}32`] = () => R[4][k]; }
export const calcs: Record<string, () => number> = {
  ...c,
  maxAbsCheck: () => Math.max(...R.map((y) => Math.abs(y.check))),
  revCagr: () => Math.pow(R[4].revenue / open.rev2027, 1 / 5) - 1,
  cumFcf: () => R.reduce((a, y) => a + y.fcf, 0),
  cumDiv: () => R.reduce((a, y) => a + y.div, 0),
  cash32hi: () => Rhi[4].cash,
  cashImpactHi: () => Rhi[4].cash - R[4].cash,
  ni28hi: () => Rhi[0].ni,
  avgLoan28Interest: () => ((open.loan + R[0].loan) / 2) * as.rate,
  ebitdaMargin28: () => R[0].ebitda / R[0].revenue,
  netDebt32: () => R[4].loan - R[4].cash,
  dep31: () => R[3].dep,
  ppeCost32: () => open.ppeCost + as.capex.reduce((a, b) => a + b, 0),
};

const yr = (label: string, f: (i: number) => string | number | null) => [label, ...years.map((_, i) => f(i))];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-2.4-Mlo-Bora-Three-Statement-Model.xlsx",
  sheets: [
    {
      name: "Inputs", widths: [40, 12, 12, 12, 12, 12], boldRows: [0, 14],
      rows: [
        ["Assumption", ...years],
        yr("Revenue growth", (i) => as.growth[i]),
        yr("Cost of goods sold, % of revenue", () => as.cogsPct),
        yr("Salaries, % of revenue", () => as.salaryPct),
        yr("Other opex, % of revenue", () => as.otherPct),
        yr("Rent (KES)", (i) => Math.round(as.rent0 * Math.pow(1 + as.rentGrowth, i + 1))),
        yr("Capex (KES)", (i) => as.capex[i]),
        yr("DSO (days, on revenue)", () => as.dso),
        yr("DIO (days, on COGS)", () => as.dio),
        yr("DPO (days, on COGS)", () => as.dpo),
        yr("Tax rate", () => as.tax),
        yr("Loan repayment (KES)", () => as.loanRepay),
        yr("Interest rate (on opening loan)", () => as.rate),
        yr("Dividend payout (of prior-year net income)", () => as.payout),
        ["Opening balance sheet, 31 Dec 2027 (from module 1.2)", null, null, null, null, null],
        ["Cash", open.cash, null, null, null, null], ["Receivables", open.ar, null, null, null, null],
        ["Inventory", open.inv, null, null, null, null], ["Prepaid rent", open.prepaid, null, null, null, null],
        ["Equipment at cost", open.ppeCost, null, null, null, null], ["Accumulated depreciation", open.accDep, null, null, null, null],
        ["Payables", open.ap, null, null, null, null], ["Accrued salaries", open.accrued, null, null, null, null],
        ["Tax payable", open.taxPay, null, null, null, null], ["Bank loan", open.loan, null, null, null, null],
        ["Share capital", open.share, null, null, null, null], ["Retained earnings", open.re, null, null, null, null],
        ["2027 revenue", open.rev2027, null, null, null, null], ["2027 net income", open.ni2027, null, null, null, null],
        ["Depreciation on the 2027 equipment (2028–2031)", 600_000, null, null, null, null],
      ],
    },
    {
      name: "Model", widths: [40, 14, 14, 14, 14, 14], boldRows: [0],
      rows: [
        ["Build the income statement, balance sheet and cash flow here", ...years],
        ["Net income", null, null, null, null, null],
        ["Cash (balance sheet)", null, null, null, null, null],
        ["Total assets", null, null, null, null, null],
        ["Total liabilities + equity", null, null, null, null, null],
        ["Balance check (assets − L − E)", null, null, null, null, null],
        ["Checks", "", "", "", "", ""],
        ["2028 net income right", { f: `=ROUND(B2,0)=${Math.round(R[0].ni)}` }, "", "", "", ""],
        ["2032 cash right", { f: `=ROUND(F3,0)=${Math.round(R[4].cash)}` }, "", "", "", ""],
        ["Balances in every year", { f: "=SUMPRODUCT(ABS(B6:F6))<1" }, "", "", "", ""],
        ["All checks", { f: "=AND(B8:B10)" }, "", "", "", ""],
      ],
    },
  ],
};
