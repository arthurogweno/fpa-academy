/**
 * Module 3.5: every number in the lessons, questions and exercise is computed here.
 * Case: Chakula Bora Trust (fictional, from module 2.5), annual plan for 2028 (KES m).
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const base = { donor: 36, fees: 24, fixed: 20, variable: 37, reserves0: 10, minReserve: 6 };
type S = typeof base;
const net = (s: S) => s.donor + s.fees - s.fixed - s.variable;
const close = (s: S) => s.reserves0 + net(s);
export const scen = {
  base,
  bull: { ...base, donor: 36 * 1.1, fees: 24 * 1.05 },
  bear: { ...base, fees: 24 * 0.9, variable: 37 * 1.08 },
};
const donorCut = (p: number) => ({ ...base, donor: base.donor * (1 - p) });
const reverseCut = (base.reserves0 + net(base) - base.minReserve) / base.donor;
const monthlyBurnNoDonor = (base.fixed + base.variable - base.fees) / 12;

export const calcs: Record<string, () => number> = {
  income: () => base.donor + base.fees,
  costs: () => base.fixed + base.variable,
  netBase: () => net(base), closeBase: () => close(base),
  closeBull: () => close(scen.bull), closeBear: () => close(scen.bear),
  netBear: () => net(scen.bear),
  donorShare: () => (base.donor / (base.donor + base.fees)) * 100,
  close20Cut: () => close(donorCut(0.2)),
  close30Cut: () => close(donorCut(0.3)),
  reverseCutPct: () => reverseCut * 100,
  reverseCutKes: () => reverseCut * base.donor,
  runwayMonths: () => base.reserves0 / monthlyBurnNoDonor,
  monthlyBurn: () => monthlyBurnNoDonor,
  bearPlusCut: () => close({ ...scen.bear, donor: base.donor * 0.8 }),
  headroomBase: () => close(base) - base.minReserve,
  sensDonor: () => base.donor * 0.1, sensFees: () => base.fees * 0.1, sensVar: () => base.variable * 0.1, sensFixed: () => base.fixed * 0.1,
  revVarPct: () => ((close(base) - base.minReserve) / base.variable) * 100,
  shortfallAfterLevers: () => base.minReserve - (close({ ...scen.bear, donor: base.donor * 0.8 }) + 2 + 1.5 + 37 * 0.03),
  // playbook levers (KES m)
  leverDefer: () => 2, leverHiring: () => 1.5, leverMenu: () => 37 * 0.03,
  leversTotal: () => 2 + 1.5 + 37 * 0.03,
  bearPlusCutAfterLevers: () => close({ ...scen.bear, donor: base.donor * 0.8 }) + 2 + 1.5 + 37 * 0.03,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-3.5-Scenarios-and-Stress.xlsx",
  sheets: [
    {
      name: "Scenarios", widths: [36, 12, 12, 12, 40], boldRows: [0, 10],
      rows: [
        ["Chakula Bora Trust 2028 (KES m)", "Base", "Bull", "Bear", "Driver change"],
        ["Donor income", base.donor, null, null, "Bull: +10% (new grant)"],
        ["Parent fees", base.fees, null, null, "Bull: +5%; Bear: −10%"],
        ["Fixed costs", base.fixed, null, null, ""],
        ["Variable costs (food, gas)", base.variable, null, null, "Bear: food inflation +8%"],
        ["Net surplus", null, null, null, ""],
        ["Opening reserves", base.reserves0, base.reserves0, base.reserves0, ""],
        ["Closing reserves", null, null, null, ""],
        ["Minimum reserve", base.minReserve, base.minReserve, base.minReserve, "Board policy"],
        ["Headroom", null, null, null, ""],
        ["Checks", "", "", "", ""],
        ["Base closing reserves right", { f: `=ROUND(B8,2)=${close(base)}` }, "", "", ""],
        ["Bear closing reserves right", { f: `=ROUND(D8,2)=${Math.round(close(scen.bear) * 100) / 100}` }, "", "", ""],
        ["All checks", { f: "=AND(B12:B13)" }, "", "", ""],
      ],
    },
  ],
};
