/**
 * Module 2.6: every number in the lessons, questions and exercise is computed here.
 * Data:
 *  - meals: a fictional cluster's meals served per month (thousands), Jan 2026–Dec 2027,
 *    with growth and a school-calendar pattern (holidays in April, August and December).
 *  - price: a fictional 12-month food-price index for the kitchens (Jan 2027 = 100).
 *  - KNBS CPI points (real): Oct 2025 146.84, Nov 2025 147.08, Oct 2026 157.60, Nov 2026 158.30.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

const season = [1.1, 1.12, 1.1, 0.35, 1.12, 1.15, 1.12, 0.3, 1.1, 1.12, 0.8, 0.2];
const noise = [3, -4, 2, -1, 5, -3, 1, 2, -2, 4, -3, 1, -2, 3, -4, 1, 2, -3, 4, -1, 3, -2, 1, -1];
export const meals: number[] = Array.from({ length: 24 }, (_, t) => Math.round((250 + 3 * t) * season[t % 12] + noise[t]));
export const months = Array.from({ length: 24 }, (_, t) => `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t % 12]} ${2026 + Math.floor(t / 12)}`);
export const price: number[] = [100, 100.9, 101.1, 102.4, 102.6, 103.9, 104.0, 104.8, 105.9, 106.1, 107.3, 107.6];

const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
const mean = (x: number[]) => sum(x) / x.length;
function linreg(y: number[]) {
  const x = y.map((_, i) => i + 1); const mx = mean(x), my = mean(y);
  const sxy = sum(x.map((xi, i) => (xi - mx) * (y[i] - my))), sxx = sum(x.map((xi) => (xi - mx) ** 2));
  const slope = sxy / sxx, intercept = my - slope * mx;
  const fit = x.map((xi) => intercept + slope * xi);
  const ssr = sum(y.map((yi, i) => (yi - fit[i]) ** 2)), sst = sum(y.map((yi) => (yi - my) ** 2));
  return { slope, intercept, r2: 1 - ssr / sst };
}
const P = linreg(price);

// Seasonality: index = average of (month value ÷ that year's monthly average) over two years
const y1 = meals.slice(0, 12), y2 = meals.slice(12);
const idx = season.map((_, m) => (y1[m] / mean(y1) + y2[m] / mean(y2)) / 2);
const yoyGrowth = sum(y2) / sum(y1) - 1;
const forecast2028 = (m: number) => mean(y2) * (1 + yoyGrowth) * idx[m];

// Back-test: hold out Jul–Dec 2027 (t = 18..23); fit on data to Jun 2027
const hold = [18, 19, 20, 21, 22, 23];
const actH = hold.map((t) => meals[t]);
const naive = hold.map(() => meals[17]);                                   // last known value (Jun 2027)
const snaive = hold.map((t) => meals[t - 12]);                             // same month last year
const h1Growth = sum(meals.slice(12, 18)) / sum(meals.slice(0, 6)) - 1;    // Jan–Jun 2027 vs Jan–Jun 2026
const snaiveG = hold.map((t) => meals[t - 12] * (1 + h1Growth));
const mape = (f: number[]) => mean(f.map((fi, i) => Math.abs(actH[i] - fi) / actH[i])) * 100;
const bias = (f: number[]) => mean(f.map((fi, i) => fi - actH[i]));
const mae = (f: number[]) => mean(f.map((fi, i) => Math.abs(actH[i] - fi)));

// Moving average (lesson 1): 3-month MA at Mar 2027 and naive forecast
const ma3 = (t: number) => mean([meals[t - 2], meals[t - 1], meals[t]]);

export const calcs: Record<string, () => number> = {
  jan26: () => meals[0], apr26: () => meals[3], jun27: () => meals[17], aug27: () => meals[19], dec27: () => meals[23],
  total26: () => sum(y1), total27: () => sum(y2),
  yoyGrowthPct: () => yoyGrowth * 100,
  avgMonth27: () => mean(y2),
  ma3Mar27: () => ma3(14),
  ma3Apr27: () => ma3(15),
  apr27: () => meals[15],
  // regression on the price index
  slope: () => P.slope, intercept: () => P.intercept, r2: () => P.r2,
  priceM13: () => P.intercept + P.slope * 13,
  priceM15: () => P.intercept + P.slope * 15,
  annualPriceTrendPct: () => (P.slope * 12 / mean(price)) * 100,
  // seasonality
  idxJan: () => idx[0], idxApr: () => idx[3], idxAug: () => idx[7], idxDec: () => idx[11],
  fcJan28: () => forecast2028(0), fcApr28: () => forecast2028(3),
  // back-test
  mapeNaive: () => mape(naive), mapeSnaive: () => mape(snaive), mapeSnaiveG: () => mape(snaiveG),
  biasNaive: () => bias(naive), biasSnaive: () => bias(snaive), biasSnaiveG: () => bias(snaiveG),
  maeSnaiveG: () => mae(snaiveG),
  h1GrowthPct: () => h1Growth * 100,
  fcAug27SnaiveG: () => snaiveG[1],
  actAug27: () => actH[1],
  // KNBS CPI (real data points)
  cpiYoyNov26: () => (158.3 / 147.08 - 1) * 100,
  cpiMomNov26: () => (158.3 / 157.6 - 1) * 100,
  cpiYoyOct26: () => (157.6 / 146.84 - 1) * 100,
  // simple MAPE example
  mapeExample: () => mean([Math.abs(100 - 90) / 100, Math.abs(80 - 88) / 80, Math.abs(120 - 114) / 120]) * 100,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-2.6-Forecasting-Backtest.xlsx",
  sheets: [
    {
      name: "Meals", widths: [12, 10, 16, 16, 16], boldRows: [0],
      rows: [["Month", "t", "Meals ('000)", "Your forecast", "Abs % error"], ...meals.map((v, t) => [months[t], t + 1, v, null, null])],
    },
    {
      name: "Price index", widths: [12, 10, 14], boldRows: [0],
      rows: [["Month (2027)", "t", "Index"], ...price.map((v, i) => [["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i], i + 1, v])],
    },
    {
      name: "Back-test", widths: [44, 16, 40], boldRows: [0, 7],
      rows: [
        ["Hold out Jul–Dec 2027 and forecast them from data up to Jun 2027", "Value", "Hint"],
        ["Slope of the price index (SLOPE)", null, "=SLOPE('Price index'!C2:C13,'Price index'!B2:B13)"],
        ["Price index forecast for month 13 (FORECAST.LINEAR)", null, ""],
        ["MAPE: naive (Jun 2027 value for every month)", null, ""],
        ["MAPE: seasonal naive (same month 2026)", null, ""],
        ["MAPE: seasonal naive × growth", null, "Growth = Jan–Jun 2027 ÷ Jan–Jun 2026 − 1"],
        ["Which method wins, and why? (write in column C)", "", ""],
        ["Checks", "", ""],
        ["Slope right (3 dp)", { f: `=ROUND(B2,3)=${Math.round(P.slope * 1000) / 1000}` }, ""],
        ["Seasonal naive × growth MAPE right (1 dp)", { f: `=ROUND(B6,1)=${Math.round(mape(snaiveG) * 10) / 10}` }, "Enter as a percentage number, e.g. 3.5"],
        ["All checks", { f: "=AND(B9:B10)" }, ""],
      ],
    },
  ],
};
