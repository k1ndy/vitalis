import type {
  ActivityLevel,
  Goal,
  MacroTarget,
  Meal,
  Profile,
  Sex,
  WeightLog,
  Workout,
} from "./types";

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725,
  athlete: 1.9,
};

/** Mifflin-St Jeor BMR */
export function bmr(sex: Sex, weight: number, heightCm: number, age: number) {
  const base = 10 * weight + 6.25 * heightCm - 5 * age;
  return Math.round(sex === "male" ? base + 5 : base - 161);
}

export function tdee(p: Pick<Profile, "sex" | "currentWeight" | "heightCm" | "age" | "activity">) {
  return Math.round(bmr(p.sex, p.currentWeight, p.heightCm, p.age) * ACTIVITY_FACTOR[p.activity]);
}

/** Build a starting daily target from a profile. */
export function buildTarget(
  p: Pick<Profile, "sex" | "currentWeight" | "heightCm" | "age" | "activity" | "goal">
): MacroTarget {
  const maintenance = tdee(p);
  const adjust: Record<Goal, number> = { lose: -0.18, gain: 0.12, maintain: 0 };
  const calories = Math.round(maintenance * (1 + adjust[p.goal]));

  // protein: 1.8 g/kg for lose/gain, 1.6 for maintain
  const proteinPerKg = p.goal === "maintain" ? 1.6 : 1.9;
  const protein = Math.round(p.currentWeight * proteinPerKg);
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  const water = Math.round(p.currentWeight * 35); // ml

  return { calories, protein, fat, carbs, water };
}

export const GOAL_LABEL: Record<Goal, string> = {
  lose: "Похудение",
  gain: "Набор массы",
  maintain: "Поддержание формы",
};

export const ACTIVITY_LABEL: Record<ActivityLevel, string> = {
  sedentary: "Сидячий образ жизни",
  light: "Лёгкая активность",
  moderate: "Умеренная активность",
  high: "Высокая активность",
  athlete: "Спортсмен",
};

export function sumDay(items: { calories: number; protein: number; fat: number; carbs: number }[]) {
  return items.reduce(
    (a, b) => ({
      calories: a.calories + b.calories,
      protein: a.protein + b.protein,
      fat: a.fat + b.fat,
      carbs: a.carbs + b.carbs,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );
}

export function mealTotals(meal: Meal) {
  return sumDay(meal.items);
}

export function dayNutrition(meals: Meal[], date: string) {
  const dayMeals = meals.filter((m) => m.date === date);
  return sumDay(dayMeals.flatMap((m) => m.items));
}

/** kcal/min rough estimates by workout type */
const BURN_PER_MIN: Record<string, number> = {
  gym: 6,
  run: 11,
  walk: 4,
  boxing: 10,
  football: 9,
  home: 6,
  cardio: 9,
  strength: 7,
};

export function estimateBurn(type: string, durationMin: number, weight = 75) {
  const base = BURN_PER_MIN[type] ?? 6;
  return Math.round((base * durationMin * weight) / 75);
}

/** progress to goal in %, robust to lose/gain/maintain */
export function goalProgress(p: Profile): number {
  if (p.goal === "maintain") {
    const drift = Math.abs(p.currentWeight - p.targetWeight);
    return Math.max(0, Math.min(100, Math.round(100 - drift * 12)));
  }
  const total = Math.abs(p.targetWeight - p.startWeight);
  if (total < 0.1) return 100;
  const done = Math.abs(p.startWeight - p.currentWeight);
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}

export function weekAverage(weights: WeightLog[], end = new Date()): number | null {
  const sevenAgo = new Date(end);
  sevenAgo.setDate(end.getDate() - 6);
  const recent = weights.filter((w) => new Date(w.date) >= sevenAgo);
  if (!recent.length) return null;
  return +(recent.reduce((a, w) => a + w.weight, 0) / recent.length).toFixed(1);
}

export function weekDelta(weights: WeightLog[]): number | null {
  if (weights.length < 2) return null;
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const last = sorted[sorted.length - 1].weight;
  const weekAgo = sorted.find(
    (w) => new Date(w.date) >= new Date(Date.now() - 8 * 86400000)
  );
  if (!weekAgo) return null;
  return +(last - weekAgo.weight).toFixed(1);
}

/** Consecutive-day logging streak (any meal / workout / weight counts) */
export function computeStreak(meals: Meal[], workouts: Workout[], weights: WeightLog[]): number {
  const days = new Set<string>([
    ...meals.map((m) => m.date),
    ...workouts.map((w) => w.date),
    ...weights.map((w) => w.date),
  ]);
  let streak = 0;
  const cur = new Date();
  for (;;) {
    const key = cur.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak++;
      cur.setDate(cur.getDate() - 1);
    } else if (streak === 0 && key === new Date().toISOString().slice(0, 10)) {
      // today not logged yet — keep checking from yesterday
      cur.setDate(cur.getDate() - 1);
      if (!days.has(cur.toISOString().slice(0, 10))) break;
    } else {
      break;
    }
  }
  return streak;
}

export function level(xp: number) {
  const lvl = Math.floor(Math.sqrt(xp / 40)) + 1;
  const curBase = (lvl - 1) ** 2 * 40;
  const nextBase = lvl ** 2 * 40;
  return {
    level: lvl,
    progress: Math.round(((xp - curBase) / (nextBase - curBase)) * 100),
    toNext: nextBase - xp,
  };
}
