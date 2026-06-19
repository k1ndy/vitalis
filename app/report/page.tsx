"use client";

import Link from "next/link";
import { StoreProvider, useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { WeightChart } from "@/components/charts";
import {
  GOAL_LABEL,
  computeStreak,
  dayNutrition,
  goalProgress,
  weekAverage,
  weekDelta,
} from "@/lib/calculations";
import { analyzeWeek, AI_DISCLAIMER } from "@/lib/ai";
import { lastDays, ruDate, shortLabel, todayKey } from "@/lib/dates";

function Report() {
  const { data } = useStore();
  const { profile, target, meals, workouts, weights } = data;

  const days7 = lastDays(7);
  const todayN = days7.map((d) => dayNutrition(meals, d));
  const logged = todayN.filter((n) => n.calories > 0);
  const avgCal = logged.length ? Math.round(logged.reduce((a, n) => a + n.calories, 0) / logged.length) : 0;
  const avgProtein = logged.length ? Math.round(logged.reduce((a, n) => a + n.protein, 0) / logged.length) : 0;
  const avgFat = logged.length ? Math.round(logged.reduce((a, n) => a + n.fat, 0) / logged.length) : 0;
  const avgCarbs = logged.length ? Math.round(logged.reduce((a, n) => a + n.carbs, 0) / logged.length) : 0;

  const weekWorkouts = workouts.filter((w) => days7.includes(w.date));
  const burn = weekWorkouts.reduce((a, w) => a + w.caloriesBurned, 0);
  const streak = computeStreak(meals, workouts, weights);
  const progress = goalProgress(profile);
  const avgW = weekAverage(weights);
  const delta = weekDelta(weights);
  const insight = analyzeWeek(data);

  const series = lastDays(14)
    .map((d) => {
      const w = weights.find((x) => x.date === d);
      return w ? { date: shortLabel(d), weight: w.weight, target: profile.targetWeight } : null;
    })
    .filter(Boolean) as { date: string; weight: number; target: number }[];

  const rangeStart = ruDate(days7[0]);
  const rangeEnd = ruDate(todayKey());

  const stats: [string, string][] = [
    ["Текущий вес", `${profile.currentWeight} кг`],
    ["Δ за неделю", delta != null ? `${delta > 0 ? "+" : ""}${delta} кг` : "—"],
    ["Средний вес", avgW != null ? `${avgW} кг` : "—"],
    ["Прогресс к цели", `${progress}%`],
    ["Тренировки", `${weekWorkouts.length} / ${profile.trainingDaysPerWeek}`],
    ["Серия дней", `${streak} 🔥`],
  ];

  return (
    <div className="relative z-[2] mx-auto max-w-3xl px-4 py-8">
      {/* Toolbar */}
      <div className="no-print mb-6 flex items-center justify-between gap-3">
        <Link href="/ai" className="btn-ghost text-sm">← Назад</Link>
        <div className="flex items-center gap-2">
          {profile.plan === "free" && (
            <span className="chip bg-amber/15 text-amber">PDF без вотермарки — в Premium</span>
          )}
          <button onClick={() => window.print()} className="btn-accent text-sm">
            <Icon.photo width={16} height={16} /> Скачать PDF
          </button>
        </div>
      </div>

      {/* Sheet */}
      <div className="print-sheet card p-8">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-line pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-ink text-lime">
                <Icon.logo width={18} height={18} />
              </span>
              <span className="font-display text-lg font-700">Vitalis</span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-800">Недельный отчёт</h1>
            <p className="text-sm text-ink-muted">{rangeStart} — {rangeEnd}</p>
          </div>
          <div className="text-right text-sm">
            <div className="font-display font-700">{profile.name}</div>
            <div className="text-ink-muted">Цель: {GOAL_LABEL[profile.goal]}</div>
            <div className="text-ink-muted">{profile.heightCm} см · {profile.age} лет</div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {stats.map(([l, v]) => (
            <div key={l} className="print-card rounded-2xl bg-paper-sunken p-4 text-center">
              <div className="font-display text-xl font-800">{v}</div>
              <div className="text-[11px] font-semibold text-ink-muted">{l}</div>
            </div>
          ))}
        </div>

        {/* Weight chart */}
        <div className="print-card mt-6">
          <h2 className="mb-2 font-display font-700">Динамика веса (14 дней)</h2>
          {series.length > 1 ? (
            <WeightChart data={series} />
          ) : (
            <p className="text-sm text-ink-muted">Недостаточно данных для графика.</p>
          )}
        </div>

        {/* Nutrition */}
        <div className="print-card mt-6">
          <h2 className="mb-2 font-display font-700">Питание — среднее за неделю</h2>
          <div className="grid grid-cols-4 gap-3">
            {[
              ["Калории", `${avgCal}`, `цель ${target.calories}`],
              ["Белки", `${avgProtein} г`, `цель ${target.protein}`],
              ["Жиры", `${avgFat} г`, `цель ${target.fat}`],
              ["Углеводы", `${avgCarbs} г`, `цель ${target.carbs}`],
            ].map(([l, v, sub]) => (
              <div key={l} className="rounded-2xl border border-line p-3 text-center">
                <div className="font-display text-lg font-700">{v}</div>
                <div className="text-[11px] font-semibold text-ink">{l}</div>
                <div className="text-[10px] text-ink-muted">{sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Workouts */}
        <div className="print-card mt-6">
          <h2 className="mb-2 font-display font-700">Тренировки ({weekWorkouts.length}) · сожжено ~{burn} ккал</h2>
          {weekWorkouts.length ? (
            <div className="space-y-1.5">
              {weekWorkouts
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((w) => (
                  <div key={w.id} className="flex items-center justify-between rounded-xl bg-paper-sunken px-3 py-2 text-sm">
                    <span className="font-semibold">{w.title}</span>
                    <span className="text-ink-muted">{ruDate(w.date)} · {w.durationMin} мин · {w.caloriesBurned} ккал</span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">За неделю тренировок не было.</p>
          )}
        </div>

        {/* AI insight */}
        <div className="print-card mt-6 rounded-2xl border border-lime/40 bg-lime/5 p-5">
          <div className="flex items-center gap-2">
            <Icon.ai width={18} height={18} className="text-forest" />
            <h2 className="font-display font-700">Вывод AI</h2>
          </div>
          <p className="mt-2 font-semibold text-ink-soft">{insight.headline}</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {insight.bullets.map((b, i) => (
              <li key={i} className="flex gap-2">
                <span>{b.icon}</span>
                <span className="text-ink-soft">{b.text}</span>
              </li>
            ))}
          </ul>
          {insight.recommendations.length > 0 && (
            <div className="mt-3">
              <div className="text-sm font-700">Рекомендации:</div>
              <ol className="mt-1 list-inside list-decimal space-y-1 text-sm text-ink-soft">
                {insight.recommendations.map((r, i) => <li key={i}>{r}</li>)}
              </ol>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 border-t border-line pt-4 text-[11px] text-ink-muted">
          <p>{AI_DISCLAIMER}</p>
          <p className="mt-1">Сформировано в Vitalis · {ruDate(todayKey())}</p>
        </div>
      </div>
    </div>
  );
}

export default function ReportPage() {
  return (
    <StoreProvider>
      <Report />
    </StoreProvider>
  );
}
