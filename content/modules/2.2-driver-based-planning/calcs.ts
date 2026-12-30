/**
 * Module 2.2: every number in the lessons, questions and exercise is computed here.
 * Case: a driver-based monthly model for one fictional kitchen (Kayole), January 2028.
 * Cost per meal = Σ (grams per meal × price per kg) + gas per meal; fixed costs on top.
 */
import type { WorkbookSpec } from "../../../src/lib/types.ts";

export const D = {
  mealsPerDay: 4_400, days: 20,
  recipe: [
    { item: "Rice", grams: 75, pricePerKg: 150 },
    { item: "Beans", grams: 40, pricePerKg: 170 },
    { item: "Cooking oil", grams: 8, pricePerKg: 330 },   // ml and KES per litre, treated alike
    { item: "Vegetables", grams: 30, pricePerKg: 80 },
  ],
  gasPerMeal: 1.8,
  cooks: 11, cookPay: 22_000, overheads: 150_000,
  parentFee: 15, donorPerMeal: 16,
  supplierDays: 30,               // food and gas paid the following month
};

type Dv = typeof D;
const ingredientsPerMeal = (d: Dv = D) => d.recipe.reduce((a, r) => a + (r.grams / 1000) * r.pricePerKg, 0);
const varPerMeal = (d: Dv = D) => ingredientsPerMeal(d) + d.gasPerMeal;
const meals = (d: Dv = D) => d.mealsPerDay * d.days;
const fixed = (d: Dv = D) => d.cooks * d.cookPay + d.overheads;
const income = (d: Dv = D) => meals(d) * (d.parentFee + d.donorPerMeal);
const cost = (d: Dv = D) => meals(d) * varPerMeal(d) + fixed(d);
const surplus = (d: Dv = D) => income(d) - cost(d);
const withRecipe = (item: string, k: number): Dv => ({ ...D, recipe: D.recipe.map((r) => (r.item === item ? { ...r, pricePerKg: r.pricePerKg * k } : r)) });

// Sensitivities: effect on monthly surplus of a +10% change in each driver (subsidy −10%)
const sens = {
  meals: surplus({ ...D, mealsPerDay: D.mealsPerDay * 1.1 }) - surplus(),
  rice: surplus(withRecipe("Rice", 1.1)) - surplus(),
  beans: surplus(withRecipe("Beans", 1.1)) - surplus(),
  oil: surplus(withRecipe("Cooking oil", 1.1)) - surplus(),
  veg: surplus(withRecipe("Vegetables", 1.1)) - surplus(),
  fixed: surplus({ ...D, cookPay: D.cookPay * 1.1, overheads: D.overheads * 1.1 }) - surplus(),
  subsidy: surplus({ ...D, donorPerMeal: D.donorPerMeal * 0.9 }) - surplus(),
};

// Three-input change test (proof of mastery): meals/day 4,600, rice KES 165/kg, cook pay 23,000
const changed: Dv = { ...withRecipe("Rice", 1.1), mealsPerDay: 4_600, cookPay: 23_000 };

export const calcs: Record<string, () => number> = {
  meals: () => meals(),
  riceCost: () => (75 / 1000) * 150,
  beansCost: () => (40 / 1000) * 170,
  oilCost: () => (8 / 1000) * 330,
  vegCost: () => (30 / 1000) * 80,
  ingredientsPerMeal: () => ingredientsPerMeal(),
  varPerMeal: () => varPerMeal(),
  variableCost: () => meals() * varPerMeal(),
  fixed: () => fixed(),
  cost: () => cost(),
  costPerMeal: () => cost() / meals(),
  income: () => income(),
  incomePerMeal: () => D.parentFee + D.donorPerMeal,
  surplus: () => surplus(),
  contributionPerMeal: () => D.parentFee + D.donorPerMeal - varPerMeal(),
  breakevenMeals: () => fixed() / (D.parentFee + D.donorPerMeal - varPerMeal()),
  breakevenMealsPerDay: () => fixed() / (D.parentFee + D.donorPerMeal - varPerMeal()) / D.days,
  sensMeals: () => sens.meals, sensRice: () => sens.rice, sensBeans: () => sens.beans, sensOil: () => sens.oil,
  sensVeg: () => sens.veg, sensFixed: () => sens.fixed, sensSubsidy: () => sens.subsidy,
  riceShareOfIngredients: () => ((75 / 1000) * 150) / ingredientsPerMeal(),
  // three-input change
  changedSurplus: () => surplus(changed),
  changedCostPerMeal: () => cost(changed) / meals(changed),
  changedMeals: () => meals(changed),
  // cash: food & gas paid next month; January pays December's food (assume Dec had 0 school days)
  janCashOut: () => fixed(),                          // only fixed costs paid in January
  febFoodPayment: () => meals() * varPerMeal(),       // January's food & gas paid in February
  janCashSurplus: () => income() - fixed(),
  // rolling forecast (lesson 4)
  staticVisibilityOct: () => 3,                       // a Jan–Dec budget seen from 1 Oct
  rollingVisibility: () => 12,
  rollingUpdatesYear: () => 4,
};

export const exerciseWorkbook: WorkbookSpec = {
  fileName: "FPA-Academy-2.2-Cost-Per-Meal-Driver-Model.xlsx",
  sheets: [
    {
      name: "Drivers", widths: [34, 12, 14, 40], boldRows: [0, 6],
      rows: [
        ["Recipe driver", "Grams (ml) per meal", "Price per kg (litre)", "Source"],
        ...D.recipe.map((r) => [r.item, r.grams, r.pricePerKg, "Menu standard / supplier price list"]),
        [null, null, null, null],
        ["Volume and other drivers", "Unit", "Value", "Source"],
        ["Meals per day", "meals", D.mealsPerDay, "Enrolment"],
        ["School days in the month", "days", D.days, "School calendar"],
        ["Gas per meal", "KES", D.gasPerMeal, "Actuals"],
        ["Cooks", "people", D.cooks, "HR"],
        ["Cook pay per month", "KES", D.cookPay, "HR pay scale"],
        ["Overheads per month", "KES", D.overheads, "Facilities"],
        ["Parent fee per meal", "KES", D.parentFee, "Policy"],
        ["Donor subsidy per meal", "KES", D.donorPerMeal, "Grant agreement"],
      ],
    },
    {
      name: "Model", widths: [36, 18, 40], boldRows: [0, 11],
      rows: [
        ["Kayole kitchen, January 2028", "KES", "Build each line from Drivers"],
        ["Meals", null, "meals per day × days"],
        ["Ingredient cost per meal", null, "SUMPRODUCT(grams/1000, price)"],
        ["Variable cost per meal (incl. gas)", null, ""],
        ["Variable cost", null, ""],
        ["Fixed cost", null, "cooks × pay + overheads"],
        ["Total cost", null, ""],
        ["Cost per meal", null, ""],
        ["Income", null, "meals × (fee + subsidy)"],
        ["Surplus", null, ""],
        ["Cash in January (food & gas paid in February)", null, "income − fixed cost"],
        ["Checks", "", ""],
        ["Surplus right", { f: `=ROUND(B10,0)=${Math.round(surplus())}` }, ""],
        ["Cost per meal right (2 dp)", { f: `=ROUND(B8,2)=${Math.round((cost() / meals()) * 100) / 100}` }, ""],
        ["All checks", { f: "=AND(B13:B14)" }, ""],
      ],
    },
  ],
};
