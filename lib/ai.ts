import { dayNutrition, GOAL_LABEL } from "./calculations";
import type { AppData } from "./types";

export interface Insight {
  headline: string;
  tone: "good" | "warn" | "neutral";
  bullets: { icon: string; text: string; kind: "good" | "warn" | "tip" }[];
  recommendations: string[];
}

export const AI_DISCLAIMER =
  "Это не медицинская консультация. При проблемах со здоровьем обратитесь к врачу.";

function last7Dates(): string[] {
  const out: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

/** Deterministic, explainable "AI" analysis built from the user's own data.
 *  In production this is where a Claude API call would generate the narrative;
 *  the structure below is exactly what we'd feed/receive. */
export function analyzeWeek(data: AppData): Insight {
  const { profile, target, meals, workouts, weights } = data;
  const days = last7Dates();

  const dailyCals = days.map((d) => dayNutrition(meals, d).calories);
  const loggedDays = dailyCals.filter((c) => c > 0).length;
  const avgCals = loggedDays ? Math.round(dailyCals.reduce((a, b) => a + b, 0) / loggedDays) : 0;

  const proteinDays = days.filter((d) => dayNutrition(meals, d).protein >= target.protein * 0.85);
  const lowProteinDays = loggedDays - proteinDays.length;

  const weekWorkouts = workouts.filter((w) => days.includes(w.date)).length;

  const sortedW = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const weekWeights = sortedW.filter((w) => days.includes(w.date));
  let weightDelta: number | null = null;
  if (weekWeights.length >= 2) {
    weightDelta = +(weekWeights[weekWeights.length - 1].weight - weekWeights[0].weight).toFixed(1);
  }

  const bullets: Insight["bullets"] = [];
  const recommendations: string[] = [];

  // --- weight narrative ---
  let tone: Insight["tone"] = "neutral";
  let headline = "Продолжай вести дневник — данных пока мало для точного вывода.";

  if (weightDelta !== null) {
    const goingRightWay =
      (profile.goal === "lose" && weightDelta < 0) ||
      (profile.goal === "gain" && weightDelta > 0) ||
      (profile.goal === "maintain" && Math.abs(weightDelta) < 0.4);

    if (profile.goal === "lose") {
      if (weightDelta <= -0.3 && weightDelta >= -1.0) {
        headline = `За 7 дней вес снизился на ${Math.abs(weightDelta)} кг — это здоровый темп.`;
        tone = "good";
      } else if (weightDelta < -1.0) {
        headline = `Вес упал на ${Math.abs(weightDelta)} кг — это быстро, не урезай калории сильнее.`;
        tone = "warn";
        recommendations.push("Добавь 100–150 ккал, чтобы сохранить мышцы и энергию.");
      } else if (weightDelta >= 0) {
        headline = "Вес стоит или вырос — похоже, есть небольшой профицит калорий.";
        tone = "warn";
        recommendations.push("Урежь ~150 ккал в день и проверь скрытые калории в напитках и соусах.");
      }
    } else if (profile.goal === "gain") {
      if (weightDelta >= 0.2 && weightDelta <= 0.6) {
        headline = `Вес вырос на ${weightDelta} кг — отличный темп для чистого набора.`;
        tone = "good";
      } else if (weightDelta <= 0) {
        headline = "Вес не растёт — для набора нужен стабильный профицит калорий.";
        tone = "warn";
        recommendations.push("Добавь 200–250 ккал и перекус с углеводами после тренировки.");
      }
    } else {
      headline = goingRightWay
        ? "Вес стабилен — ты хорошо удерживаешь форму."
        : `Вес сдвинулся на ${weightDelta} кг — слегка подкорректируй питание.`;
      tone = goingRightWay ? "good" : "warn";
    }

    bullets.push({
      icon: weightDelta <= 0 ? "↓" : "↑",
      text: `Изменение веса за неделю: ${weightDelta > 0 ? "+" : ""}${weightDelta} кг`,
      kind: goingRightWay ? "good" : "warn",
    });
  }

  // --- calories ---
  if (avgCals) {
    const diff = avgCals - target.calories;
    const within = Math.abs(diff) <= target.calories * 0.08;
    bullets.push({
      icon: "🔥",
      text: `Средние калории: ${avgCals} ккал (цель ${target.calories}). ${
        within ? "В пределах нормы." : diff > 0 ? "Профицит." : "Дефицит."
      }`,
      kind: within ? "good" : "tip",
    });
    if (!within && diff > 0 && profile.goal === "lose") {
      recommendations.push(`Сократи порции примерно на ${diff} ккал в день.`);
    }
  }

  // --- protein ---
  if (loggedDays) {
    if (lowProteinDays >= 3) {
      bullets.push({
        icon: "🥩",
        text: `Белка было мало ${lowProteinDays} дн. из ${loggedDays}.`,
        kind: "warn",
      });
      recommendations.push("Добавь яйца, курицу, творог, рыбу или бобовые, чтобы добрать белок.");
    } else {
      bullets.push({
        icon: "🥩",
        text: "Белок в норме большую часть недели — так и держи.",
        kind: "good",
      });
    }
  }

  // --- workouts ---
  bullets.push({
    icon: "🏋️",
    text: `Тренировок за неделю: ${weekWorkouts} из ${profile.trainingDaysPerWeek} запланированных.`,
    kind: weekWorkouts >= profile.trainingDaysPerWeek ? "good" : "tip",
  });
  if (weekWorkouts < profile.trainingDaysPerWeek) {
    recommendations.push(
      `Добавь ещё ${profile.trainingDaysPerWeek - weekWorkouts} тренировку — даже 30 минут считаются.`
    );
  }

  // --- plateau check ---
  if (weightDelta !== null && Math.abs(weightDelta) < 0.2 && profile.goal !== "maintain") {
    recommendations.push(
      "Вес встал: попробуй изменить нагрузку, добавить шаги и пересчитать калории под новый вес."
    );
  }

  if (!recommendations.length) {
    recommendations.push(`Ты двигаешься к цели «${GOAL_LABEL[profile.goal]}». Продолжай в том же ритме!`);
  }

  return { headline, tone, bullets, recommendations };
}

/** Short daily nudges for the dashboard recommendation strip. */
export function dailyTips(data: AppData): string[] {
  const today = new Date().toISOString().slice(0, 10);
  const todayCals = dayNutrition(data.meals, today).calories;
  const water = data.water.find((w) => w.date === today)?.ml ?? 0;
  const tips: string[] = [];

  const left = data.target.calories - todayCals;
  if (left > 200) tips.push(`Осталось ${left} ккал на сегодня — хватит на полноценный ужин с белком.`);
  else if (left < -150) tips.push("Сегодня калорий уже многовато — выбери лёгкий перекус или прогулку.");

  if (water < data.target.water) {
    const glasses = Math.ceil((data.target.water - water) / 250);
    tips.push(`Выпей ещё ~${glasses} стакан(а) воды до конца дня.`);
  }

  const didWorkoutToday = data.workouts.some((w) => w.date === today);
  if (!didWorkoutToday) tips.push("Сегодня без тренировки — 20–30 минут кардио или прогулка зайдут отлично.");
  else tips.push("Тренировка сделана — добавь белок в следующий приём пищи для восстановления.");

  return tips.slice(0, 3);
}
