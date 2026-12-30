/** Case 4: the shilling depreciates 15%; impact on a company with USD costs, and the plan. Numbers from module 4.4. */
import type { WorkbookSpec } from "../../src/lib/types.ts";
import { fx, calcs as c44 } from "../modules/4.4-interview-sprint/calcs.ts";
export const workbook: WorkbookSpec = {
  fileName: "FPA-Academy-Case-4-Shilling-Shock.xlsx",
  sheets: [
    {
      name: "Case", widths: [52, 18, 36], boldRows: [0, 7, 13],
      rows: [
        ["Inputs", "Value", "Note"],
        ["Revenue (KES)", fx.revenueKes, "All in shillings"],
        ["Total costs before the shock (KES)", fx.costsKes, "Includes the USD costs at 130"],
        ["Costs paid in USD (USD)", fx.usdCosts, "Imported equipment parts, software, fuel additive"],
        ["KES per USD today", fx.rate, ""],
        ["Shilling depreciation", fx.shock, ""],
        ["Share you could hedge or switch to local suppliers", 0.5, "Your assumption; change it"],
        ["Your answers", "", ""],
        ["New KES per USD", null, ""],
        ["Extra cost a year, unhedged (KES)", null, ""],
        ["Operating margin after the shock", null, ""],
        ["Extra cost after hedging the share above (KES)", null, ""],
        ["Your plan: five actions with owners", "", ""],
        ["Checks", "", ""],
        ["Rate right", { f: `=ROUND(B9,2)=${c44.newRate()}` }, ""],
        ["Extra cost right", { f: `=ROUND(B10,0)=${c44.extraCost()}` }, ""],
        ["All checks", { f: "=AND(B15:B16)" }, ""],
      ],
    },
  ],
};
