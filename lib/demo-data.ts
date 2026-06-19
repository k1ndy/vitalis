import { buildTarget, estimateBurn } from "./calculations";
import type { AppData, Meal, Profile, Workout, WeightLog, WaterLog, Challenge } from "./types";

function dateStr(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}
const id = () => Math.random().toString(36).slice(2, 10);

export const demoProfile: Profile = {
  id: "demo-user",
  name: "Алишер",
  sex: "male",
  age: 28,
  heightCm: 178,
  startWeight: 84,
  currentWeight: 81.2,
  targetWeight: 75,
  goal: "lose",
  activity: "moderate",
  experience: "intermediate",
  trainingDaysPerWeek: 4,
  dietStyle: "Обычное питание",
  restrictions: "Нет",
  remindersEnabled: true,
  accountType: "user",
  plan: "free",
  createdAt: dateStr(34),
};

const MEAL_PRESETS: Record<string, [string, number, number, number, number, number]> = {
  // name, grams, kcal, protein, fat, carbs
  oatmeal: ["Овсянка с бананом", 280, 320, 9, 6, 58],
  eggs: ["Яичница из 3 яиц", 160, 230, 19, 16, 2],
  chicken: ["Курица с рисом", 380, 520, 42, 12, 55],
  beef: ["Говядина с гречкой", 360, 560, 38, 22, 48],
  salad: ["Овощной салат", 180, 120, 3, 9, 7],
  cottage: ["Творог 5%", 200, 240, 36, 10, 6],
  fish: ["Лосось с овощами", 320, 430, 35, 22, 14],
  snack: ["Орехи и яблоко", 110, 250, 6, 16, 22],
  shake: ["Протеиновый коктейль", 350, 200, 30, 4, 10],
};

function mealFrom(date: string, type: Meal["type"], key: keyof typeof MEAL_PRESETS): Meal {
  const [name, grams, calories, protein, fat, carbs] = MEAL_PRESETS[key];
  return { id: id(), date, type, items: [{ name, grams, calories, protein, fat, carbs }] };
}

function buildMeals(): Meal[] {
  const meals: Meal[] = [];
  const plan: [number, (keyof typeof MEAL_PRESETS)[]][] = [];
  for (let d = 0; d <= 30; d++) {
    // vary protein adherence: some days low
    const lowProtein = [3, 5, 9, 12].includes(d);
    plan.push([
      d,
      lowProtein
        ? ["oatmeal", "salad", "beef", "snack"]
        : ["eggs", "chicken", "cottage", "shake"],
    ]);
  }
  for (const [d, keys] of plan) {
    if (d === 1 || d === 8) continue; // a couple of missed days for realism
    const types: Meal["type"][] = ["breakfast", "lunch", "dinner", "snack"];
    keys.forEach((k, i) => meals.push(mealFrom(dateStr(d), types[i], k)));
  }
  return meals;
}

const WORKOUT_PLAN: [number, Workout["type"], string, number, Workout["intensity"]][] = [
  [0, "strength", "Силовая — грудь + трицепс", 55, "high"],
  [2, "run", "Бег на улице", 35, "medium"],
  [3, "gym", "Спина + бицепс", 50, "high"],
  [5, "cardio", "Кардио + пресс", 40, "medium"],
  [7, "strength", "Ноги", 60, "high"],
  [9, "walk", "Прогулка 8 000 шагов", 70, "low"],
  [10, "boxing", "Бокс", 45, "high"],
  [12, "gym", "Плечи + руки", 50, "medium"],
  [14, "run", "Интервальный бег", 30, "high"],
  [16, "strength", "Грудь + спина", 55, "high"],
  [18, "football", "Футбол с друзьями", 80, "high"],
  [21, "gym", "Ноги + пресс", 60, "high"],
  [24, "cardio", "Велотренажёр", 45, "medium"],
  [27, "strength", "Верх тела", 55, "high"],
];

function buildWorkouts(): Workout[] {
  return WORKOUT_PLAN.map(([d, type, title, dur, intensity]) => ({
    id: id(),
    date: dateStr(d),
    type,
    title,
    durationMin: dur,
    intensity,
    caloriesBurned: estimateBurn(type, dur, 81),
    exercises:
      type === "strength" || type === "gym"
        ? [
            { name: "Жим", sets: 4, reps: 10, weight: 60 },
            { name: "Тяга", sets: 4, reps: 12, weight: 45 },
            { name: "Подъёмы", sets: 3, reps: 15, weight: 20 },
          ]
        : [],
  }));
}

function buildWeights(): WeightLog[] {
  // gentle downward trend 84 -> 81.2 with noise
  const out: WeightLog[] = [];
  for (let d = 30; d >= 0; d -= 2) {
    const t = (30 - d) / 30;
    const base = 84 - t * 2.8;
    const noise = Math.sin(d) * 0.25;
    out.push({
      id: id(),
      date: dateStr(d),
      weight: +(base + noise).toFixed(1),
      waist: +(88 - t * 3 + noise).toFixed(1),
      chest: +(102 - t * 1).toFixed(1),
      hips: +(98 - t * 1.5).toFixed(1),
      arm: +(36 + t * 0.3).toFixed(1),
      feeling: (3 + (d % 3 === 0 ? 1 : 0)) as 1 | 2 | 3 | 4 | 5,
    });
  }
  return out;
}

function buildWater(): WaterLog[] {
  const out: WaterLog[] = [];
  for (let d = 0; d <= 7; d++) {
    out.push({ date: dateStr(d), ml: 1500 + ((d * 317) % 1200) });
  }
  return out;
}

export const demoChallenges: Challenge[] = [
  { id: id(), title: "7 дней без пропуска", description: "Веди дневник 7 дней подряд", goal: 7, progress: 5, unit: "дней", icon: "🔥", active: true },
  { id: id(), title: "10 000 шагов", description: "Пройди 10 000 шагов за день", goal: 10000, progress: 7400, unit: "шагов", icon: "👟", active: true },
  { id: id(), title: "3 тренировки в неделю", description: "Сделай 3 тренировки", goal: 3, progress: 2, unit: "трен.", icon: "🏋️", active: true },
  { id: id(), title: "2 литра воды", description: "Пей 2 л воды каждый день", goal: 7, progress: 4, unit: "дней", icon: "💧", active: true },
  { id: id(), title: "Месяц прогресса", description: "30 дней в приложении", goal: 30, progress: 21, unit: "дней", icon: "🏆", active: false },
];

export function buildDemoData(): AppData {
  const profile = { ...demoProfile };
  return {
    profile,
    target: buildTarget(profile),
    meals: buildMeals(),
    workouts: buildWorkouts(),
    weights: buildWeights(),
    water: buildWater(),
    photos: [],
    challenges: demoChallenges,
  };
}
