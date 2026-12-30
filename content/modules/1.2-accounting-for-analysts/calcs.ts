/**
 * Module 1.2: every number in the lessons, questions and exercise is computed here.
 * Dataset: Mlo Bora Foods Ltd, a fictional Nairobi school-meals caterer, first year of trading,
 * 1 January to 31 December 2027 (KES). Ten transactions build all three statements.
 * Safaricom FY26 figures (year to 31 March 2026) are public facts, sourced in lesson 5.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

// ---------- The ten transactions ----------
export const tx = {
  equity: 5_000_000,          // 1. owners put in cash for shares
  capex: 3_000_000,           // 2. kitchen equipment bought for cash on 1 Jan
  usefulLife: 5,              //    straight line, no residual value
  loan: 2_000_000,            // 3. bank loan drawn on 1 Jan
  loanRate: 0.12,             //    interest paid in cash during the year
  revenue: 12_000_000,        // 4. meals delivered and invoiced
  collected: 10_500_000,      //    of which customers paid
  purchases: 7_000_000,       // 5. ingredients bought on credit
  paidSuppliers: 6_200_000,   //    of which paid
  closingStock: 400_000,      // 6. stock count on 31 Dec
  salariesPaid: 2_400_000,    // 7. salaries paid Jan to Nov...
  salariesAccrued: 200_000,   //    ...December salaries owed, paid 5 Jan 2028
  rentPaid: 600_000,          // 8. 12 months' rent paid on 1 Jul 2027
  rentMonths: 12,
  rentMonthsUsed: 6,
  taxRate: 0.3,               // 10. tax on profit, not yet paid at year end
};

const depreciation = tx.capex / tx.usefulLife;
const interest = tx.loan * tx.loanRate;
const cogs = tx.purchases - tx.closingStock;
const salaries = tx.salariesPaid + tx.salariesAccrued;
const rentExpense = (tx.rentPaid / tx.rentMonths) * tx.rentMonthsUsed;
const prepaid = tx.rentPaid - rentExpense;
const grossProfit = tx.revenue - cogs;
const ebitda = grossProfit - salaries - rentExpense;
const ebit = ebitda - depreciation;
const pbt = ebit - interest;
const tax = pbt * tx.taxRate;
const netIncome = pbt - tax;

const receivables = tx.revenue - tx.collected;
const payables = tx.purchases - tx.paidSuppliers;
const ppeNet = tx.capex - depreciation;

const cashIn = tx.equity + tx.loan + tx.collected;
const cashOut = tx.capex + interest + tx.paidSuppliers + tx.salariesPaid + tx.rentPaid;
const closingCash = cashIn - cashOut;

const cfo = netIncome + depreciation - receivables - tx.closingStock - prepaid + payables + tx.salariesAccrued + tax;
const cfoDirect = tx.collected - tx.paidSuppliers - tx.salariesPaid - tx.rentPaid - interest;
const cfi = -tx.capex;
const cff = tx.equity + tx.loan;

const totalAssets = closingCash + receivables + tx.closingStock + prepaid + ppeNet;
const totalLiabilities = payables + tx.salariesAccrued + tax + tx.loan;
const totalEquity = tx.equity + netIncome;

const nwc = receivables + tx.closingStock + prepaid - payables - tx.salariesAccrued;
const dso = (receivables / tx.revenue) * 365;
const dio = (tx.closingStock / cogs) * 365;
const dpo = (payables / cogs) * 365;
const ccc = dso + dio - dpo;

// Safaricom FY26 (year to 31 March 2026), KShs billions. Sources in lesson 5 and videos.json.
export const safaricom = { groupServiceRevenue: 414.1, kenyaServiceRevenue: 400.8, mpesa: 182.7, mobileData: 83.35, voice: 81.82, mpesaPrior: 161.13 };

export const calcs: Record<string, () => number> = {
  revenue: () => tx.revenue,
  cogs: () => cogs,
  grossProfit: () => grossProfit,
  grossMargin: () => grossProfit / tx.revenue,
  salaries: () => salaries,
  rentExpense: () => rentExpense,
  ebitda: () => ebitda,
  ebitdaMargin: () => ebitda / tx.revenue,
  depreciation: () => depreciation,
  ebit: () => ebit,
  interest: () => interest,
  pbt: () => pbt,
  tax: () => tax,
  netIncome: () => netIncome,
  netMargin: () => netIncome / tx.revenue,
  collected: () => tx.collected,
  receivables: () => receivables,
  purchases: () => tx.purchases,
  payables: () => payables,
  closingStock: () => tx.closingStock,
  prepaid: () => prepaid,
  rentPaid: () => tx.rentPaid,
  salariesAccrued: () => tx.salariesAccrued,
  salariesPaid: () => tx.salariesPaid,
  ppeNet: () => ppeNet,
  capex: () => tx.capex,
  loan: () => tx.loan,
  equity: () => tx.equity,
  closingCash: () => closingCash,
  cfo: () => cfo,
  cfoDirect: () => cfoDirect,
  cfi: () => cfi,
  cff: () => cff,
  netCashFlow: () => cfo + cfi + cff,
  cfoMinusNi: () => cfo - netIncome,
  freeCashFlow: () => cfo + cfi,
  totalAssets: () => totalAssets,
  totalLiabilities: () => totalLiabilities,
  totalEquity: () => totalEquity,
  balanceCheck: () => totalAssets - totalLiabilities - totalEquity,
  nwc: () => nwc,
  dso: () => dso,
  dio: () => dio,
  dpo: () => dpo,
  ccc: () => ccc,
  cashPerDayOfCcc: () => cogs / 365,
  // DSO falls to 30 days: cash released
  dso30Release: () => receivables - (tx.revenue * 30) / 365,
  // KES 100 extra depreciation, 30% tax, tax paid in cash
  dep100Ni: () => -100 * (1 - tx.taxRate),
  dep100Cfo: () => 100 * tx.taxRate,
  dep100Ppe: () => -100,
  // Accrual examples
  rentMonthly: () => tx.rentPaid / tx.rentMonths,
  insuranceExpenseQ1: () => (240_000 / 12) * 3,
  // Safaricom
  scomMpesaShare: () => safaricom.mpesa / safaricom.kenyaServiceRevenue,
  scomMpesaGrowth: () => safaricom.mpesa / safaricom.mpesaPrior - 1,
  scomDataPlusVoice: () => safaricom.mobileData + safaricom.voice,
  // Percentages for numeric questions answered "in %"
  grossMarginPct: () => (grossProfit / tx.revenue) * 100,
  ebitdaMarginPct: () => (ebitda / tx.revenue) * 100,
  scomMpesaSharePct: () => (safaricom.mpesa / safaricom.kenyaServiceRevenue) * 100,
  scomMpesaGrowthPct: () => (safaricom.mpesa / safaricom.mpesaPrior - 1) * 100,
  // A second business for transfer questions: Duka Fresh (supermarket)
  dukaCcc: () => 3 + 25 - 60,
};

// ---------- Exercise workbook ----------
const T = [
  [1, "1 Jan", "Owners invest cash for shares", tx.equity],
  [2, "1 Jan", "Buy kitchen equipment for cash (5-year life, no residual value)", tx.capex],
  [3, "1 Jan", "Draw a bank loan at 12% a year; interest paid in cash during the year", tx.loan],
  [4, "Jan–Dec", "Meals delivered and invoiced to schools", tx.revenue],
  [4, "Jan–Dec", "…of which schools paid by 31 Dec", tx.collected],
  [5, "Jan–Dec", "Ingredients bought on credit", tx.purchases],
  [5, "Jan–Dec", "…of which paid to suppliers by 31 Dec", tx.paidSuppliers],
  [6, "31 Dec", "Stock count: ingredients still in the store", tx.closingStock],
  [7, "Jan–Nov", "Salaries paid", tx.salariesPaid],
  [7, "31 Dec", "December salaries owed, to be paid 5 Jan 2028", tx.salariesAccrued],
  [8, "1 Jul", "Rent paid for 12 months (Jul 2027 to Jun 2028)", tx.rentPaid],
  [9, "31 Dec", "Depreciation for the year: you work it out", null],
  [10, "31 Dec", "Tax at 30% of profit before tax, not yet paid: you work it out", null],
];
const blank = (labels: string[]) => labels.map((l) => [l, null]);
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-1.2-Mlo-Bora-Three-Statements.xlsx",
  sheets: [
    { name: "Transactions", widths: [6, 10, 62, 16], boldRows: [0], rows: [["#", "When", "What happened", "KES"], ...T] },
    {
      name: "Statements", widths: [44, 18, 40], boldRows: [0, 1, 13, 29, 43],
      rows: [
        ["Mlo Bora Foods Ltd, year to 31 Dec 2027", "KES", "Hint"],
        ["INCOME STATEMENT", null, null],
        ...blank(["Revenue", "Cost of goods sold", "Gross profit", "Salaries", "Rent", "EBITDA", "Depreciation", "EBIT", "Interest", "Profit before tax"]).map((r, i) => [...r, ["", "Purchases − closing stock", "", "Paid + owed", "Only the months used", "", "Cost ÷ life", "", "Loan × rate", ""][i]]),
        ["Tax (30%)", null, ""],
        ["BALANCE SHEET at 31 Dec", null, null],
        ...blank(["Cash", "Receivables", "Inventory", "Prepaid rent", "Equipment (net)", "Total assets", "Payables", "Accrued salaries", "Tax payable", "Bank loan", "Total liabilities", "Share capital", "Retained earnings (= net income, year 1)", "Total equity", "Liabilities + equity"]).map((r) => [...r, ""]),
        ["CASH FLOW STATEMENT (indirect)", null, null],
        ...blank(["Net income", "+ Depreciation", "− Increase in receivables", "− Increase in inventory", "− Increase in prepaid rent", "+ Increase in payables", "+ Increase in accrued salaries", "+ Increase in tax payable", "Cash from operations", "Cash from investing", "Cash from financing", "Net change in cash"]).map((r) => [...r, ""]),
        [null, null, null],
        ["CHECKS (turn TRUE when you're right)", null, null],
        ["Net income is right", { f: `=B12-B13=${netIncome}` }, "Profit before tax − tax"],
        ["Balance sheet balances", { f: "=B20=B29" }, "Total assets = liabilities + equity"],
        ["Cash flow ties to the balance sheet", { f: "=B42=B15" }, "Net change in cash = closing cash (year 1)"],
        ["Cash from operations is right", { f: `=B39=${cfo}` }, ""],
        ["All checks", { f: "=AND(B45:B48)" }, "Everything ties when this is TRUE"],
      ],
    },
  ],
};
