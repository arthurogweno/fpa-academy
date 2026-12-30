/**
 * Module 2.5: every number in the lessons, questions and exercise is computed here.
 * Case: "Chakula Bora Trust", a fictional NGO running four school kitchens.
 * 13 weeks from Monday 3 January 2028 (week 1) to week 13; term 1 runs weeks 1–12, week 13 is holiday.
 * Direct method: receipts − payments = net flow; closing = opening + net flow.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const W = 13;
export const openingCash = 10_500_000;
export const buffer = 2_000_000;
const school = (w: number) => w <= 12;
export const lines = {
  fees: (w: number) => (school(w) ? 900_000 : 0),
  donorA: (w: number) => (w === 9 ? 12_000_000 : 0),     // originally promised for week 5
  donorB: (w: number) => (w === 13 ? 5_000_000 : 0),
  food: (w: number) => (w >= 2 && school(w - 1) ? 1_300_000 : 0),   // paid one week in arrears
  gas: (w: number) => (school(w) ? 150_000 : 0),
  salaries: (w: number) => ([4, 8, 13].includes(w) ? 2_400_000 : 0),
  rent: (w: number) => ([1, 5, 9].includes(w) ? 250_000 : 0),
  capex: (w: number) => (w === 6 ? 1_800_000 : 0),
  loan: (w: number) => (w === 10 ? 500_000 : 0),
};
type L = typeof lines;
function run(l: L = lines, open = openingCash) {
  const rows: { w: number; rec: number; pay: number; net: number; close: number }[] = [];
  let bal = open;
  for (let w = 1; w <= W; w++) {
    const rec = l.fees(w) + l.donorA(w) + l.donorB(w);
    const pay = l.food(w) + l.gas(w) + l.salaries(w) + l.rent(w) + l.capex(w) + l.loan(w);
    bal += rec - pay;
    rows.push({ w, rec, pay, net: rec - pay, close: bal });
  }
  return rows;
}
const R = run();
const minRow = R.reduce((a, r) => (r.close < a.close ? r : a), R[0]);
// Scenario: donor A paid on time in week 5
const onTime = run({ ...lines, donorA: (w) => (w === 5 ? 12_000_000 : 0) });
const minOnTime = Math.min(...onTime.map((r) => r.close));
// Lever: defer the boiler (capex) to week 10
const deferCapex = run({ ...lines, capex: (w) => (w === 10 ? 1_800_000 : 0) });
const minDefer = Math.min(...deferCapex.map((r) => r.close));

// Accuracy test (lesson 4): weeks 1–4 forecast vs actual
const fc4 = R.slice(0, 4).map((r) => r.net);
const act4 = [fc4[0] + 40_000, fc4[1] - 120_000, fc4[2] + 30_000, fc4[3] - 60_000];
const absErr = fc4.map((f, i) => Math.abs(act4[i] - f));
const cumF = fc4.reduce((a, b) => a + b, 0), cumA = act4.reduce((a, b) => a + b, 0);
const sumAbsActualPayments = R.slice(0, 4).reduce((a, r) => a + r.pay, 0);

const sum = (f: (w: number) => number) => Array.from({ length: W }, (_, i) => f(i + 1)).reduce((a, b) => a + b, 0);
export const calcs: Record<string, () => number> = {
  openingCash: () => openingCash,
  buffer: () => buffer,
  totalReceipts: () => R.reduce((a, r) => a + r.rec, 0),
  totalPayments: () => R.reduce((a, r) => a + r.pay, 0),
  closing13: () => R[12].close,
  minCash: () => minRow.close,
  minWeek: () => minRow.w,
  gapToBuffer: () => buffer - minRow.close,
  weeksBelowBuffer: () => R.filter((r) => r.close < buffer).length,
  week1Close: () => R[0].close,
  week4Close: () => R[3].close,
  week4Net: () => R[3].net,
  week8Close: () => R[7].close,
  week9Close: () => R[8].close,
  feesTotal: () => sum(lines.fees),
  foodTotal: () => sum(lines.food),
  salaryTotal: () => sum(lines.salaries),
  donorTotal: () => sum(lines.donorA) + sum(lines.donorB),
  minOnTime: () => minOnTime,
  minDefer: () => minDefer,
  delayCost: () => minOnTime - minRow.close,
  weeklyBurnSchool: () => 1_300_000 + 150_000 - 900_000,
  // accuracy
  fc4Net: () => cumF,
  act4Net: () => cumA,
  cumErrPct: () => ((cumA - cumF) / Math.abs(cumF)) * 100,
  maxWeekErr: () => Math.max(...absErr),
  errVsPaymentsPct: () => (absErr.reduce((a, b) => a + b, 0) / sumAbsActualPayments) * 100,
  week2Err: () => act4[1] - fc4[1],
};

const L = (label: string, f: (w: number) => number, sign = 1) => [label, ...Array.from({ length: W }, (_, i) => sign * f(i + 1))];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-2.5-Chakula-Bora-13-Week-Cash.xlsx",
  sheets: [
    {
      name: "13-week forecast", widths: [30, ...Array(W).fill(11)], boldRows: [0, 1, 5, 13, 14, 15, 16, 18],
      rows: [
        ["Chakula Bora Trust (KES)", ...Array.from({ length: W }, (_, i) => `Wk ${i + 1}`)],
        ["RECEIPTS", ...Array(W).fill(null)],
        L("Parent fees", lines.fees), L("Donor A grant", lines.donorA), L("Donor B grant", lines.donorB),
        ["PAYMENTS", ...Array(W).fill(null)],
        L("Food suppliers (1 week in arrears)", lines.food), L("Gas", lines.gas), L("Salaries", lines.salaries),
        L("Rent and overheads", lines.rent), L("Boiler (capex)", lines.capex), L("Loan repayment", lines.loan),
        [null, ...Array(W).fill(null)],
        ["Opening cash", openingCash, ...Array(W - 1).fill(null)],
        ["Net cash flow", ...Array(W).fill(null)],
        ["Closing cash", ...Array(W).fill(null)],
        ["Minimum cash buffer", ...Array(W).fill(buffer)],
        ["Headroom over buffer", ...Array(W).fill(null)],
        ["Checks", ...Array(W).fill(null)],
        ["Week 13 closing cash right", { f: `=ROUND(N16,0)=${Math.round(R[12].close)}` }, ...Array(W - 1).fill(null)],
        ["Lowest closing cash right", { f: `=ROUND(MIN(B16:N16),0)=${Math.round(minRow.close)}` }, ...Array(W - 1).fill(null)],
        ["All checks", { f: "=AND(B20:B21)" }, ...Array(W - 1).fill(null)],
      ],
    },
  ],
};
