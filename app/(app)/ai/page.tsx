"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { Chip, SectionTitle } from "@/components/ui";
import { analyzeWeek, AI_DISCLAIMER, type Insight } from "@/lib/ai";
import { weeklyReport } from "@/lib/ai-client";
import { dayNutrition, GOAL_LABEL, weekDelta } from "@/lib/calculations";
import { lastDays } from "@/lib/dates";

export default function AIPage() {
  const { data } = useStore();
  const isPremium = data.profile.plan !== "free";

  const local = useMemo(() => analyzeWeek(data), [data]);
  const [insight, setInsight] = useState<Insight>(local);
  const [source, setSource] = useState<"ai" | "local">("local");
  const [loading, setLoading] = useState(false);

  // компактная сводка недели для модели
  const summary = useMemo(() => {
    const days = lastDays(7);
    const daily = days.map((d) => {
      const n = dayNutrition(data.meals, d);
      return {
        date: d,
        calories: Math.round(n.calories),
        protein: Math.round(n.protein),
        fat: Math.round(n.fat),
        carbs: Math.round(n.carbs),
        workouts: data.workouts.filter((w) => w.date === d).length,
        loggedMeal: n.calories > 0,
      };
    });
    return {
      goal: GOAL_LABEL[data.profile.goal],
      currentWeight: data.profile.currentWeight,
      targetWeight: data.profile.targetWeight,
      dailyTargets: data.target,
      trainingDaysGoal: data.profile.trainingDaysPerWeek,
      weightDeltaWeek: weekDelta(data.weights),
      week: daily,
    };
  }, [data]);

  async function refresh() {
    setLoading(true);
    const r = await weeklyReport(summary, local);
    setInsight(r.insight);
    setSource(r.source);
    setLoading(false);
  }

  // авто-запрос живого разбора при заходе на страницу
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // this week vs last week
  const thisWeek = lastDays(7);
  const lastWeek = lastDays(14).slice(0, 7);
  const sum = (days: string[]) =>
    days.reduce(
      (a, d) => {
        const n = dayNutrition(data.meals, d);
        return {
          cal: a.cal + n.calories,
          protein: a.protein + n.protein,
          workouts: a.workouts + data.workouts.filter((w) => w.date === d).length,
        };
      },
      { cal: 0, protein: 0, workouts: 0 }
    );
  const tw = sum(thisWeek);
  const lw = sum(lastWeek);
  const compare = [
    { label: "Средние калории", now: Math.round(tw.cal / 7), prev: Math.round(lw.cal / 7), unit: "ккал" },
    { label: "Средний белок", now: Math.round(tw.protein / 7), prev: Math.round(lw.protein / 7), unit: "г" },
    { label: "Тренировки", now: tw.workouts, prev: lw.workouts, unit: "" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-800">AI-анализ прогресса</h1>
          <p className="mt-1 text-ink-muted">Понятный разбор твоей недели на основе твоих же данных.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/report" className="btn-ghost text-sm">
            <Icon.photo width={16} height={16} /> PDF-отчёт
          </Link>
          <button onClick={refresh} disabled={loading} className="btn-ghost text-sm disabled:opacity-60">
            <Icon.ai width={16} height={16} /> {loading ? "Анализирую…" : "Обновить разбор"}
          </button>
        </div>
      </div>

      {/* Headline */}
      <div className="card overflow-hidden bg-ink text-paper">
        <div className="flex flex-col gap-4 p-7 sm:flex-row sm:items-center">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-lime text-forest">
            <Icon.ai width={28} height={28} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone={insight.tone === "good" ? "good" : insight.tone === "warn" ? "warn" : "neutral"}>
                {insight.tone === "good" ? "Хороший прогресс" : insight.tone === "warn" ? "Нужна корректировка" : "Собираем данные"}
              </Chip>
              <span className="chip bg-paper/10 text-paper">
                {loading ? "⏳ анализ…" : source === "ai" ? "✨ Claude" : "офлайн-режим"}
              </span>
            </div>
            <p className="mt-2 font-display text-xl font-700 leading-snug">{insight.headline}</p>
          </div>
        </div>
      </div>

      {/* Bullets */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <SectionTitle>Что показывают данные</SectionTitle>
          <div className="space-y-3">
            {insight.bullets.map((b, i) => (
              <div key={i} className="flex items-start gap-3 rounded-2xl bg-paper-sunken p-4">
                <span className="text-xl">{b.icon}</span>
                <p className="text-sm font-semibold text-ink-soft">{b.text}</p>
                <span className="ml-auto">
                  <Chip tone={b.kind === "good" ? "good" : b.kind === "warn" ? "warn" : "neutral"}>
                    {b.kind === "good" ? "хорошо" : b.kind === "warn" ? "внимание" : "совет"}
                  </Chip>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="card p-6">
          <SectionTitle>Что изменить на следующей неделе</SectionTitle>
          <div className="space-y-3">
            {insight.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-3 rounded-2xl border border-lime/40 bg-lime/10 p-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-lime text-forest font-display text-sm font-700">{i + 1}</span>
                <p className="text-sm font-semibold text-ink-soft">{r}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly comparison */}
      <div className="card p-6">
        <SectionTitle hint="эта неделя vs прошлая">Сравнение недель</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-3">
          {compare.map((c) => {
            const diff = c.now - c.prev;
            return (
              <div key={c.label} className="rounded-2xl bg-paper-sunken p-4">
                <div className="text-sm font-semibold text-ink-muted">{c.label}</div>
                <div className="mt-1 font-display text-2xl font-800">{c.now} <span className="text-sm text-ink-muted">{c.unit}</span></div>
                <div className="mt-1 text-xs font-bold">
                  <span className={diff === 0 ? "text-ink-muted" : diff > 0 ? "text-lime-deep" : "text-coral"}>
                    {diff > 0 ? "▲" : diff < 0 ? "▼" : "="} {Math.abs(diff)} {c.unit}
                  </span>{" "}
                  <span className="text-ink-muted">к прошлой неделе</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!isPremium && (
        <div className="card flex flex-col items-start gap-3 bg-gradient-to-r from-lime/15 to-sky/10 p-6 sm:flex-row sm:items-center">
          <Icon.crown width={24} height={24} className="text-amber" />
          <div className="flex-1">
            <div className="font-display font-700">Глубокий AI-разбор и недельные PDF-отчёты — в Premium</div>
            <p className="text-sm text-ink-muted">Персональные планы, анализ еды по фото и экспорт отчёта для тренера или врача.</p>
          </div>
          <Link href="/premium" className="btn-accent shrink-0">Открыть Premium</Link>
        </div>
      )}

      <p className="text-xs text-ink-muted">{AI_DISCLAIMER}</p>
    </div>
  );
}
