/**
 * Interview bank and case studies: every number in model answers is computed here,
 * mostly by re-using the module calcs (prefixed by module, e.g. m23_volume).
 */
import { calcs as c12 } from "../modules/1.2-accounting-for-analysts/calcs.ts";
import { calcs as c13 } from "../modules/1.3-finance-foundations/calcs.ts";
import { calcs as c22 } from "../modules/2.2-driver-based-planning/calcs.ts";
import { calcs as c23 } from "../modules/2.3-variance-analysis/calcs.ts";
import { calcs as c25 } from "../modules/2.5-cash-forecasting/calcs.ts";
import { calcs as c26 } from "../modules/2.6-statistical-forecasting/calcs.ts";
import { calcs as c32 } from "../modules/3.2-sql/calcs.ts";
import { calcs as c36 } from "../modules/3.6-ai-for-finance/calcs.ts";
import { calcs as c33 } from "../modules/3.3-python-pandas/calcs.ts";
import { calcs as c34 } from "../modules/3.4-valuation/calcs.ts";
import { calcs as c35 } from "../modules/3.5-scenarios-stress/calcs.ts";
import { calcs as c42 } from "../modules/4.2-business-partnering/calcs.ts";
import { calcs as c43 } from "../modules/4.3-capstone-board-memo/calcs.ts";
import { calcs as c44 } from "../modules/4.4-interview-sprint/calcs.ts";
import { calcs as case1 } from "./case1.ts";
import { calcs as case2 } from "./case2.ts";

type C = Record<string, () => number>;
const pre = (p: string, c: C) => Object.fromEntries(Object.entries(c).map(([k, v]) => [`${p}_${k}`, v]));

export const calcs: C = {
  ...pre("m12", c12), ...pre("m13", c13), ...pre("m22", c22), ...pre("m23", c23), ...pre("m25", c25), ...pre("m26", c26),
  ...pre("m32", c32), ...pre("m33", c33), ...pre("m36", c36), ...pre("m34", c34), ...pre("m35", c35), ...pre("m42", c42), ...pre("m43", c43), ...pre("m44", c44),
  ...pre("c1", case1), ...pre("c2", case2),
  dso: () => (c12.receivables() / c12.revenue()) * 365,
  dpo: () => (c12.payables() / c12.purchases()) * 365,
  ebitdaVsFcff: () => c34.ebitda28() - c34.fcff28(),
};
