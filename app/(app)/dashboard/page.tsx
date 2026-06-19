"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { Ring, StatCard, ProgressBar, Chip, SectionTitle } from "@/components/ui";
import { CaloriesChart, MacroChart, WeightChart } from "@/components/charts";
import {
  computeStreak,
  dayNutrition,
  goalProgress,
  weekAverage,
  weekDelta,
  GOAL_LABEL,
} from "@/lib/calculations";
import { analyzeWeek, dailyTips, AI_DISCLAIMER } from "@/lib/ai";
import { lastDays, shortLabel, todayKey, weekday } from "@/lib/dates";

export default function Dashboard() {
  const { data } = useStore();
  const { profile, target, meals, workouts, weights, water } = data;
  const today = todayKey();

  const todayN = dayNutrition(meals, today);
  const streak = computeStreak(meals, workouts, weights);
  const progress = goalProgress(profile);
  const avg = weekAverage(weights);
  const delta = weekDelta(weights);
  const todayWater = water.find((w) => w.date === today)?.ml ?? 0;
  const insight = analyzeWeek(data);
  const tips = dailyTips(data);

  const days14 = lastDays(14);
  const weightSeries = days14
    .map((d) => {
      const w = weights.find((x) => x.date === d);
      return w ? { date: shortLabel(d), weight: w.weight, target: profile.targetWeight } : null;
    })
    .filter(Boolean) as { date: string; weight: number; target: number }[];

  const days7 = lastDays(7);
  const calSeries = days7.map((d) => ({ date: weekday(d), calories: dayNutrition(meals, d).calories }));
  const macroSeries = days7.map((d) => {
    const n = dayNutrition(meals, d);
    return { date: weekday(d), Белки: Math.round(n.protein), Жиры: Math.round(n.fat), Углеводы: Math.round(n.carbs) };
  });

  const weekWorkouts = workouts.filter((w) => days7.includes(w.date)).length;
  const days30 = lastDays(35);
  const activeSet = new Set([
    ...meals.map((m) => m.date),
    ...workouts.map((w) => w.date),
    ...weights.map((w) => w.date),
  ]);

  const goalDir = profile.goal === "lose" ? "good" : "neutral";
  const deltaTone = delta == null ? "neutral" : (profile.goal === "lose" ? (delta < 0 ? "good" : "warn") : delta > 0 ? "good" : "warn");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-800">Обзор</h1>
          <p className="mt-1 text-ink-muted">Цель: <b className="text-ink">{GOAL_LABEL[profile.goal]}</b> · {profile.targetWeight} кг</p>
        </div>
        <div className="flex gap-2">
          <Link href="/nutrition" className="btn-accent text-sm"><Icon.plus width={16} height={16} /> Добавить еду</Link>
          <Link href="/weight" className="btn-ghost text-sm"><Icon.weight width={16} height={16} /> Взвеситься</Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Icon.flame width={16} height={16} />} label="Калории сегодня" value={Math.round(todayN.calories)} unit={`/ ${target.calories}`}
          trend={{ text: todayN.calories <= target.calories ? "В пределах нормы" : "Превышение", tone: todayN.calories <= target.calories ? "good" : "warn" }} />
        <StatCard icon={<Icon.weight width={16} height={16} />} label="Текущий вес" value={profile.currentWeight} unit="кг"
          accent="#4CB7E8"
          trend={delta != null ? { text: `${delta > 0 ? "+" : ""}${delta} кг за неделю`, tone: deltaTone as "good" | "warn" | "neutral" } : undefined} />
        <StatCard icon={<Icon.workout width={16} height={16} />} label="Тренировок" value={weekWorkouts} unit={`/ ${profile.trainingDaysPerWeek} в нед.`}
          accent="#FF6A4D"
          trend={{ text: weekWorkouts >= profile.trainingDaysPerWeek ? "План выполнен" : "Можно добавить", tone: weekWorkouts >= profile.trainingDaysPerWeek ? "good" : "neutral" }} />
        <StatCard icon={<Icon.flame width={16} height={16} />} label="Streak" value={streak} unit="дней подряд"
          accent="#F5B945" trend={{ text: "Не теряй серию 🔥", tone: "neutral" }} />
      </div>

      {/* AI insight banner */}
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink text-lime">
            <Icon.ai width={24} height={24} />
          </span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-display font-700">Вывод AI за неделю</span>
              <Chip tone={insight.tone === "good" ? "good" : insight.tone === "warn" ? "warn" : "neutral"}>
                {insight.tone === "good" ? "Хороший прогресс" : insight.tone === "warn" ? "Нужна корректировка" : "Собираем данные"}
              </Chip>
            </div>
            <p className="mt-1 text-ink-soft">{insight.headline}</p>
          </div>
          <Link href="/ai" className="btn-ghost shrink-0 text-sm">Подробный разбор <Icon.arrow width={16} height={16} /></Link>
        </div>
      </div>

      {/* Charts grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <SectionTitle hint="Последние 14 дней">График веса</SectionTitle>
          {weightSeries.length > 1 ? <WeightChart data={weightSeries} /> : <Empty text="Добавь несколько взвешиваний, чтобы увидеть тренд" />}
          <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-ink-muted">
            <span className="flex items-center gap-1.5"><i className="h-2 w-4 rounded-full bg-lime-deep" /> Вес</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-4 rounded-full bg-coral" /> Цель</span>
          </div>
        </div>

        {/* Goal + macros rings */}
        <div className="card flex flex-col items-center justify-center p-6">
          <SectionTitle>Прогресс к цели</SectionTitle>
          <Ring value={progress} max={100} size={150} label={`${progress}%`} sub={`${GOAL_LABEL[profile.goal]}`} />
          <div className="mt-4 grid w-full grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-paper-sunken p-3">
              <div className="font-display text-xl font-700">{avg ?? "—"}</div>
              <div className="text-[11px] font-semibold text-ink-muted">средний вес/нед</div>
            </div>
            <div className="rounded-2xl bg-paper-sunken p-3">
              <div className="font-display text-xl font-700">{Math.abs(profile.currentWeight - profile.targetWeight).toFixed(1)}</div>
              <div className="text-[11px] font-semibold text-ink-muted">кг до цели</div>
            </div>
          </div>
        </div>
      </div>

      {/* Macros today */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6">
          <SectionTitle hint="сегодня">Баланс БЖУ</SectionTitle>
          {[
            ["Белки", todayN.protein, target.protein, "#143A1E"],
            ["Жиры", todayN.fat, target.fat, "#F5B945"],
            ["Углеводы", todayN.carbs, target.carbs, "#9DE831"],
          ].map(([l, v, m, c]) => (
            <div key={l as string} className="mb-3.5 last:mb-0">
              <div className="mb-1 flex justify-between text-sm font-semibold">
                <span>{l}</span>
                <span className="text-ink-muted">{Math.round(v as number)} / {m} г</span>
              </div>
              <ProgressBar value={v as number} max={m as number} color={c as string} />
            </div>
          ))}
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-sky/10 p-3">
            <span className="flex items-center gap-2 text-sm font-semibold"><Icon.water width={18} height={18} className="text-sky" /> Вода</span>
            <span className="font-display font-700">{(todayWater / 1000).toFixed(1)} / {(target.water / 1000).toFixed(1)} л</span>
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <SectionTitle hint="Последние 7 дней">Калории по дням</SectionTitle>
          <CaloriesChart data={calSeries} target={target.calories} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <SectionTitle hint="Последние 7 дней">Белки · Жиры · Углеводы</SectionTitle>
          <MacroChart data={macroSeries} />
          <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-ink-muted">
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-forest" /> Белки</span>
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-amber" /> Жиры</span>
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-lime" /> Углеводы</span>
          </div>
        </div>

        {/* Activity calendar */}
        <div className="card p-6">
          <SectionTitle hint="5 недель">Активность</SectionTitle>
          <div className="grid grid-cols-7 gap-1.5">
            {days30.map((d) => {
              const active = activeSet.has(d);
              const isToday = d === today;
              return (
                <div key={d} title={d}
                  className={`aspect-square rounded-md transition ${active ? "bg-lime" : "bg-paper-sunken"} ${isToday ? "ring-2 ring-ink" : ""}`} />
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Меньше</span>
            <div className="flex gap-1">
              {["bg-paper-sunken", "bg-lime/40", "bg-lime/70", "bg-lime"].map((c) => (
                <i key={c} className={`h-3 w-3 rounded-sm ${c}`} />
              ))}
            </div>
            <span>Больше</span>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="card p-6">
        <SectionTitle hint="на сегодня">Умные рекомендации</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          {tips.map((t, i) => (
            <div key={i} className="flex items-start gap-3 rounded-2xl bg-paper-sunken p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-lime/30 text-forest"><Icon.spark width={16} height={16} /></span>
              <p className="text-sm font-semibold text-ink-soft">{t}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-ink-muted">{AI_DISCLAIMER}</p>
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="grid h-[200px] place-items-center rounded-2xl bg-paper-sunken text-sm font-semibold text-ink-muted">
      {text}
    </div>
  );
}
