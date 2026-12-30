/**
 * Module 2.3: every number in the lessons, questions and exercise is computed here.
 * Case: the fictional Kayole kitchen, February 2028, budget vs actual.
 * Two meal types: the standard plate and an enriched plate for early-years pupils.
 * Sign convention: positive = favourable to surplus, negative = adverse.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

type Recipe = { item: string; g: number; p: number }[];
const stdBudRecipe: Recipe = [{ item: "Rice", g: 75, p: 150 }, { item: "Beans", g: 40, p: 170 }, { item: "Oil", g: 8, p: 330 }, { item: "Veg", g: 30, p: 80 }];
const stdActRecipe: Recipe = [{ item: "Rice", g: 78, p: 160 }, { item: "Beans", g: 40, p: 165 }, { item: "Oil", g: 8, p: 330 }, { item: "Veg", g: 30, p: 80 }];
const gas = 1.8;
const rc = (r: Recipe) => r.reduce((a, x) => a + (x.g / 1000) * x.p, 0) + gas;

export const B = { std: { qty: 80_000, price: 31, cost: rc(stdBudRecipe) }, enr: { qty: 8_000, price: 38, cost: 34 }, fixed: 392_000 };
export const A = { std: { qty: 76_000, price: 31, cost: rc(stdActRecipe) }, enr: { qty: 14_000, price: 38, cost: 34.5 }, fixed: 410_000 };

const contr = (x: { price: number; cost: number }) => x.price - x.cost;
const qty = (s: typeof B) => s.std.qty + s.enr.qty;
const totalContr = (s: typeof B) => s.std.qty * contr(s.std) + s.enr.qty * contr(s.enr);
const surplus = (s: typeof B) => totalContr(s) - s.fixed;
const budAvg = totalContr(B) / qty(B);

const volume = (qty(A) - qty(B)) * budAvg;
const mix = (A.std.qty * contr(B.std) + A.enr.qty * contr(B.enr)) - qty(A) * budAvg;
const rate = A.std.qty * (contr(A.std) - contr(B.std)) + A.enr.qty * (contr(A.enr) - contr(B.enr));
const fixedVar = B.fixed - A.fixed;

// Rice price and usage on the standard plate
const riceAQ = (78 / 1000) * A.std.qty, riceSQ = (75 / 1000) * A.std.qty;
const ricePrice = -(160 - 150) * riceAQ;           // adverse
const riceUsage = -(riceAQ - riceSQ) * 150;        // adverse
const beansQ = (40 / 1000) * A.std.qty;
const beansPrice = -(165 - 170) * beansQ;          // favourable

// Food cost: static vs flexed (all meals, variable cost only)
const budVarCost = B.std.qty * B.std.cost + B.enr.qty * B.enr.cost;
const actVarCost = A.std.qty * A.std.cost + A.enr.qty * A.enr.cost;
const flexVarCost = A.std.qty * B.std.cost + A.enr.qty * B.enr.cost;

export const calcs: Record<string, () => number> = {
  budStdCost: () => B.std.cost,
  actStdCost: () => A.std.cost,
  budStdContr: () => contr(B.std),
  actStdContr: () => contr(A.std),
  budEnrContr: () => contr(B.enr),
  actEnrContr: () => contr(A.enr),
  budMeals: () => qty(B),
  actMeals: () => qty(A),
  budContr: () => totalContr(B),
  actContr: () => totalContr(A),
  budSurplus: () => surplus(B),
  actSurplus: () => surplus(A),
  totalVar: () => surplus(A) - surplus(B),
  budAvgContr: () => budAvg,
  volume: () => volume,
  mix: () => mix,
  rate: () => rate,
  fixedVar: () => fixedVar,
  bridgeCheck: () => volume + mix + rate + fixedVar - (surplus(A) - surplus(B)),
  budEnrShare: () => B.enr.qty / qty(B),
  actEnrShare: () => A.enr.qty / qty(A),
  riceAQ: () => riceAQ,
  riceSQ: () => riceSQ,
  ricePrice: () => ricePrice,
  riceUsage: () => riceUsage,
  riceTotal: () => ricePrice + riceUsage,
  beansPrice: () => beansPrice,
  stdRate: () => A.std.qty * (contr(A.std) - contr(B.std)),
  enrRate: () => A.enr.qty * (contr(A.enr) - contr(B.enr)),
  budVarCost: () => budVarCost,
  actVarCost: () => actVarCost,
  flexVarCost: () => flexVarCost,
  staticFoodVar: () => budVarCost - actVarCost,
  flexFoodVar: () => flexVarCost - actVarCost,
  volumeInFoodCost: () => budVarCost - flexVarCost,
  fixedVarPct: () => ((A.fixed - B.fixed) / B.fixed) * 100,
  totalVarPct: () => ((surplus(A) - surplus(B)) / surplus(B)) * 100,
};

const blk = (label: string) => [label, null, null];
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-2.3-Kayole-February-Variance-Bridge.xlsx",
  sheets: [
    {
      name: "Data", widths: [34, 14, 14, 14, 14], boldRows: [0, 5],
      rows: [
        ["February 2028", "Budget qty", "Budget KES/meal income", "Budget KES/meal cost", ""],
        ["Standard plate", B.std.qty, B.std.price, Math.round(B.std.cost * 100) / 100, ""],
        ["Enriched plate", B.enr.qty, B.enr.price, B.enr.cost, ""],
        ["Fixed costs", B.fixed, null, null, ""],
        [null, null, null, null, null],
        ["", "Actual qty", "Actual KES/meal income", "Actual KES/meal cost", ""],
        ["Standard plate", A.std.qty, A.std.price, Math.round(A.std.cost * 100) / 100, ""],
        ["Enriched plate", A.enr.qty, A.enr.price, A.enr.cost, ""],
        ["Fixed costs", A.fixed, null, null, ""],
        [null, null, null, null, null],
        ["Rice on the standard plate", "Grams per meal", "KES per kg", "", ""],
        ["Budget (standard)", 75, 150, "", ""],
        ["Actual", 78, 160, "", ""],
      ],
    },
    {
      name: "Bridge", widths: [40, 16, 40], boldRows: [0, 8],
      rows: [
        ["Surplus bridge, budget → actual", "KES", "Favourable + / adverse −"],
        blk("Budget surplus"), blk("Volume"), blk("Mix"), blk("Rate (price and cost per meal)"), blk("Fixed costs"), blk("Actual surplus"),
        blk("Rice price variance (standard plate)"),
        ["Checks", "", ""],
        ["Bridge adds up (budget + effects = actual)", { f: "=ROUND(B2+B3+B4+B5+B6-B7,0)=0" }, ""],
        ["Actual surplus right", { f: `=ROUND(B7,0)=${Math.round(surplus(A))}` }, ""],
        ["Volume effect right", { f: `=ROUND(B3,0)=${Math.round(volume)}` }, ""],
        ["All checks", { f: "=AND(B10:B12)" }, ""],
      ],
    },
  ],
};
