/**
 * Module 4.1: every number in the lessons, questions and exercise is computed here.
 * Data: fictional monthly cost per meal (KES) for four kitchens, Jan–Jun 2028, against a KES 28.00 target.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const target = 28;
export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
export const cpm: Record<string, number[]> = {
  Kayole: [28.4, 28.9, 29.6, 30.1, 30.5, 30.8],
  Mukuru: [27.6, 27.8, 27.5, 27.9, 27.7, 27.6],
  Kibera: [28.1, 28.0, 28.3, 28.2, 28.4, 28.1],
  Ruiru: [27.2, 27.4, 27.1, 27.5, 27.3, 27.2],
};
export const mealsPerMonth = 88_000; // Kayole
const jun = (k: string) => cpm[k][5];
const others = ["Mukuru", "Kibera", "Ruiru"];

export const calcs: Record<string, () => number> = {
  kayJan: () => cpm.Kayole[0], kayJun: () => jun("Kayole"),
  kayGapJun: () => jun("Kayole") - target,
  kayRise: () => jun("Kayole") - cpm.Kayole[0],
  kayOverPct: () => ((jun("Kayole") - target) / target) * 100,
  kayExcessJun: () => (jun("Kayole") - target) * mealsPerMonth,
  kayMonthsAbove: () => cpm.Kayole.filter((v) => v > target).length,
  kayRisingMonths: () => cpm.Kayole.slice(1).filter((v, i) => v > cpm.Kayole[i]).length,
  othersAvgJun: () => others.reduce((a, k) => a + jun(k), 0) / others.length,
  avgAllJun: () => Object.keys(cpm).reduce((a, k) => a + jun(k), 0) / 4,
  kayH1Excess: () => cpm.Kayole.reduce((a, v) => a + (v - target) * mealsPerMonth, 0),
  dataPoints: () => Object.values(cpm).flat().length,
  wordsBefore: () => 118, wordsAfter: () => 24,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-4.1-One-Message-Slide.xlsx",
  sheets: [
    {
      name: "Data", widths: [12, 10, 10, 10, 10, 10, 10], boldRows: [0],
      rows: [["Cost per meal (KES)", ...months], ...Object.entries(cpm).map(([k, v]) => [k, ...v]), ["Target", ...months.map(() => target)], ["Kayole meals a month", ...months.map(() => mealsPerMonth)]],
    },
    {
      name: "Answers", widths: [56, 14, 44], boldRows: [0, 6],
      rows: [
        ["Find the message, then fill in", "Value", "Hint"],
        ["Kayole June gap to target (KES per meal)", null, "June minus 28.00"],
        ["Kayole excess cost in June (KES)", null, "Gap × meals"],
        ["Months Kayole was above target (count)", null, "COUNTIF"],
        ["Average June cost per meal, other three kitchens", null, "AVERAGE"],
        ["Your slide title (words)", null, "One sentence: what and so what"],
        ["Checks", "", ""],
        ["Gap right", { f: `=ROUND(B2,2)=${Math.round((jun("Kayole") - target) * 100) / 100}` }, ""],
        ["Excess cost right", { f: `=ROUND(B3,0)=${Math.round((jun("Kayole") - target) * mealsPerMonth)}` }, ""],
        ["Months right", { f: `=B4=${cpm.Kayole.filter((v) => v > target).length}` }, ""],
        ["All checks", { f: "=AND(B8:B10)" }, ""],
      ],
    },
  ],
};
