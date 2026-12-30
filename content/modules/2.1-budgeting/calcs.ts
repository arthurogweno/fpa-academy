/**
 * Module 2.1: every number in the lessons, questions and exercise is computed here.
 * Case: a fictional "Eastlands cluster" of three school kitchens (Kayole, Mukuru, Kibera),
 * budget for the 2028 school year. All figures are teaching assumptions, stated in the
 * assumptions book (exercise workbook). Food inflation assumption anchored to KNBS:
 * food and non-alcoholic beverages +10.8% year on year in November 2026 (lesson 4).
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const A = {
  termDays: [62, 63, 45],            // school days in terms 1, 2, 3
  mealsPerDay: { Kayole: 4_400, Mukuru: 5_200, Kibera: 3_900 },
  foodCost2027: 20.4,                // KES per meal, 2027 actual run-rate
  foodInflation: 0.08,               // budget assumption for 2028
  gasPerMeal: 1.8,
  mealsPerCook: 400,                 // one cook per 400 meals a day
  cookPay: 22_000,                   // KES per month, 12 months
  overheadPerKitchen: 150_000,       // KES per month (rent, water, power, cleaning)
  supervisorPay: 120_000,            // KES per month, one per cluster
  targetCostPerMeal: 28,             // top-down target from leadership
  parentFee: 15,                     // KES per meal paid by parents
};

const kitchens = Object.keys(A.mealsPerDay) as (keyof typeof A.mealsPerDay)[];
const days = A.termDays.reduce((a, b) => a + b, 0);
const mealsDay = kitchens.reduce((a, k) => a + A.mealsPerDay[k], 0);
const meals = mealsDay * days;
const foodPerMeal = A.foodCost2027 * (1 + A.foodInflation);
const food = meals * foodPerMeal;
const gas = meals * A.gasPerMeal;
const cooksBy = (k: keyof typeof A.mealsPerDay, ratio = A.mealsPerCook) => Math.ceil(A.mealsPerDay[k] / ratio);
const cooks = (ratio = A.mealsPerCook) => kitchens.reduce((a, k) => a + cooksBy(k, ratio), 0);
const staff = (ratio = A.mealsPerCook) => cooks(ratio) * A.cookPay * 12;
const overheads = kitchens.length * A.overheadPerKitchen * 12;
const supervisor = A.supervisorPay * 12;
const total = (ratio = A.mealsPerCook, fpm = foodPerMeal) => meals * fpm + gas + staff(ratio) + overheads + supervisor;
const cpm = total() / meals;

// Incremental vs zero-based example (lesson 2)
const lastYearTransport = 1_200_000;                 // 2027 actual delivery spend, cluster
const zbbTransport = 3 * (days / 5) * 3 * 3_000;     // 3 deliveries a week × school weeks × 3 kitchens × KES 3,000
export const calcs: Record<string, () => number> = {
  schoolDays: () => days,
  mealsPerDay: () => mealsDay,
  meals: () => meals,
  foodPerMeal: () => foodPerMeal,
  food: () => food,
  gas: () => gas,
  cooksKayole: () => cooksBy("Kayole"),
  cooksMukuru: () => cooksBy("Mukuru"),
  cooksKibera: () => cooksBy("Kibera"),
  cooks: () => cooks(),
  staff: () => staff(),
  overheads: () => overheads,
  supervisor: () => supervisor,
  total: () => total(),
  costPerMeal: () => cpm,
  target: () => A.targetCostPerMeal,
  gapPerMeal: () => cpm - A.targetCostPerMeal,
  gapTotal: () => (cpm - A.targetCostPerMeal) * meals,
  foodShare: () => food / total(),
  foodSharePct: () => (food / total()) * 100,
  // levers
  cooks450: () => cooks(450),
  staffSaving450: () => staff() - staff(450),
  cpm450: () => total(450) / meals,
  foodPerMeal5: () => A.foodCost2027 * 1.05,
  cpmFood5: () => total(A.mealsPerCook, A.foodCost2027 * 1.05) / meals,
  cpmBoth: () => total(450, A.foodCost2027 * 1.05) / meals,
  // funding
  parentIncome: () => meals * A.parentFee,
  donorNeed: () => total() - meals * A.parentFee,
  // phasing (lesson 4)
  term1Share: () => A.termDays[0] / days,
  term1Food: () => food * (A.termDays[0] / days),
  straightLineQuarter: () => food / 4,
  term3Food: () => food * (A.termDays[2] / days),
  // incremental vs ZBB (lesson 2): last year + 5% vs built from activity
  incrementalTransport: () => lastYearTransport * 1.05,
  zbbTransport: () => zbbTransport,
  zbbSaving: () => lastYearTransport * 1.05 - zbbTransport,
  schoolWeeks: () => days / 5,
};

const rows = (labels: string[]) => labels.map((l) => [l, null, null, null]);
export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-2.1-Eastlands-Cluster-Budget.xlsx",
  sheets: [
    {
      name: "Assumptions", widths: [40, 12, 14, 54], boldRows: [0],
      rows: [
        ["Assumption", "Unit", "Value", "Source / owner / date"],
        ["School days, term 1", "days", A.termDays[0], "School calendar 2028 (teaching assumption)"],
        ["School days, term 2", "days", A.termDays[1], "School calendar 2028 (teaching assumption)"],
        ["School days, term 3", "days", A.termDays[2], "School calendar 2028 (teaching assumption)"],
        ["Meals per day, Kayole", "meals", A.mealsPerDay.Kayole, "Enrolment list, kitchen manager"],
        ["Meals per day, Mukuru", "meals", A.mealsPerDay.Mukuru, "Enrolment list, kitchen manager"],
        ["Meals per day, Kibera", "meals", A.mealsPerDay.Kibera, "Enrolment list, kitchen manager"],
        ["Food cost per meal, 2027 run-rate", "KES", A.foodCost2027, "2027 actuals, Sage"],
        ["Food inflation, 2028", "%", A.foodInflation, "FP&A view; KNBS food inflation 10.8% y/y in Nov 2026"],
        ["Gas per meal", "KES", A.gasPerMeal, "2027 actuals"],
        ["Meals per cook per day", "meals", A.mealsPerCook, "Operations standard"],
        ["Cook pay per month", "KES", A.cookPay, "HR pay scale"],
        ["Overheads per kitchen per month", "KES", A.overheadPerKitchen, "Facilities"],
        ["Cluster supervisor pay per month", "KES", A.supervisorPay, "HR pay scale"],
        ["Top-down target: cost per meal", "KES", A.targetCostPerMeal, "Leadership, strategy offsite"],
        ["Parent fee per meal", "KES", A.parentFee, "Programme policy"],
      ],
    },
    {
      name: "Budget", widths: [34, 16, 16, 16], boldRows: [0, 11],
      rows: [
        ["Eastlands cluster budget 2028", "Kayole", "Mukuru", "Kibera"],
        ...rows(["Meals per day", "Meals per year", "Food cost", "Gas", "Cooks (round up)", "Cook pay", "Overheads"]),
        ["Supervisor (cluster total, in Kayole column)", null, null, null],
        ["Total cost", null, null, null],
        ["Cost per meal", null, null, null],
        ["Checks", "", "", ""],
        ["Cluster total cost right", { f: `=ROUND(SUM(B10:D10),0)=${Math.round(total())}` }, "", ""],
        ["Cluster cost per meal right (2 dp)", { f: `=ROUND(SUM(B10:D10)/SUM(B3:D3),2)=${Math.round(cpm * 100) / 100}` }, "", ""],
        ["All checks", { f: "=AND(B13:B14)" }, "", ""],
      ],
    },
  ],
};
