/**
 * Case 1: build next year's budget from last year's P&L and six drivers; find the biggest risk.
 * Fictional: Lishe Bora cluster (two kitchens), budget for 2029.
 */
import type { WorkbookSpec } from "../../src/lib/types.ts";

export const y28 = { meals: 1_520_000, fee: 15, grant: 15, food: 22, gas: 2, salaries: 2_400_000, overheads: 1_200_000 };
export const drivers = { mealsGrowth: 0.05, fee: 16, grant: 15, foodInflation: 0.08, gasInflation: 0.05, payRise: 0.06 };
type P = typeof y28;
const pnl = (p: P) => {
  const income = p.meals * (p.fee + p.grant), food = p.meals * p.food, gas = p.meals * p.gas;
  return { income, food, gas, costs: food + gas + p.salaries + p.overheads, surplus: income - food - gas - p.salaries - p.overheads };
};
const b29 = (d = drivers): P => ({
  meals: y28.meals * (1 + d.mealsGrowth), fee: d.fee, grant: d.grant,
  food: y28.food * (1 + d.foodInflation), gas: y28.gas * (1 + d.gasInflation),
  salaries: y28.salaries * (1 + d.payRise), overheads: y28.overheads,
});
// Sensitivity: each driver's effect on 2029 surplus of a realistic adverse move
const base = pnl(b29()).surplus;
const sens = {
  meals: pnl({ ...b29(), meals: b29().meals * 0.9 }).surplus - base,                 // meals 10% below budget
  fee: pnl({ ...b29(), fee: drivers.fee * 0.9 }).surplus - base,                     // fee collection 10% short
  grant: pnl({ ...b29(), grant: drivers.grant * 0.9 }).surplus - base,               // grant cut 10%
  food: pnl({ ...b29(), food: b29().food * 1.1 }).surplus - base,                    // food 10% above budget
  gas: pnl({ ...b29(), gas: b29().gas * 1.1 }).surplus - base,                       // gas 10% above budget
  pay: pnl({ ...b29(), salaries: b29().salaries * 1.03 }).surplus - base,            // pay award 3 points higher
};

export const calcs: Record<string, () => number> = {
  inc28: () => pnl(y28).income, surplus28: () => pnl(y28).surplus, costs28: () => pnl(y28).costs,
  meals29: () => b29().meals, food29: () => b29().food, gas29: () => b29().gas, sal29: () => b29().salaries,
  inc29: () => pnl(b29()).income, foodCost29: () => pnl(b29()).food, gasCost29: () => pnl(b29()).gas,
  costs29: () => pnl(b29()).costs, surplus29: () => base,
  margin29: () => (base / pnl(b29()).income) * 100,
  cpm29: () => pnl(b29()).costs / b29().meals,
  sensMeals: () => sens.meals, sensFee: () => sens.fee, sensGrant: () => sens.grant, sensFood: () => sens.food, sensGas: () => sens.gas, sensPay: () => sens.pay,
  foodBreakeven: () => (base / pnl(b29()).food) * 100, // % food overrun that wipes out the surplus
};

export const workbook: WorkbookSpec = {
  fileName: "FPA-Academy-Case-1-Budget-2029.xlsx",
  sheets: [
    {
      name: "Inputs", widths: [40, 16, 40], boldRows: [0, 8],
      rows: [
        ["2028 actual (two kitchens)", "Value", "Note"],
        ["Meals served", y28.meals, "2 kitchens × 4,000 × 190 days"],
        ["Parent fee per meal (KES)", y28.fee, ""],
        ["Donor grant per meal (KES)", y28.grant, ""],
        ["Food cost per meal (KES)", y28.food, ""],
        ["Gas cost per meal (KES)", y28.gas, ""],
        ["Salaries (KES)", y28.salaries, ""],
        ["Overheads (KES)", y28.overheads, "Held flat in 2029"],
        ["2029 drivers", "", ""],
        ["Meals growth", drivers.mealsGrowth, "One new school joins"],
        ["Parent fee per meal (KES)", drivers.fee, "Board-approved increase"],
        ["Donor grant per meal (KES)", drivers.grant, "Grant letter, flat"],
        ["Food price inflation", drivers.foodInflation, "Assumption; check KNBS food CPI"],
        ["Gas price inflation", drivers.gasInflation, "Supplier notice"],
        ["Pay rise", drivers.payRise, "HR proposal"],
      ],
    },
    {
      name: "Budget", widths: [36, 16, 16], boldRows: [0, 9],
      rows: [
        ["KES", "2028 actual", "2029 budget"],
        ["Meals", null, null],
        ["Income", null, null],
        ["Food", null, null],
        ["Gas", null, null],
        ["Salaries", null, null],
        ["Overheads", null, null],
        ["Surplus", null, null],
        ["Biggest risk (driver) and its effect", "", null],
        ["Checks", "", ""],
        ["2028 surplus right", { f: `=ROUND(B8,0)=${Math.round(pnl(y28).surplus)}` }, ""],
        ["2029 surplus right", { f: `=ROUND(C8,0)=${Math.round(base)}` }, ""],
        ["All checks", { f: "=AND(B11:B12)" }, ""],
      ],
    },
  ],
};
