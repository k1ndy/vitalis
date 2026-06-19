"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { Ring, ProgressBar, Chip, SectionTitle } from "@/components/ui";
import { dayNutrition, mealTotals } from "@/lib/calculations";
import { estimateFood } from "@/lib/ai-client";
import { todayKey, ruDate } from "@/lib/dates";
import { AI_DISCLAIMER } from "@/lib/ai";
import type { MealItem, MealType } from "@/lib/types";

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: "Завтрак",
  lunch: "Обед",
  dinner: "Ужин",
  snack: "Перекус",
  drink: "Напиток",
};
const MEAL_EMOJI: Record<MealType, string> = {
  breakfast: "🍳",
  lunch: "🍲",
  dinner: "🥗",
  snack: "🍎",
  drink: "🥤",
};

export default function NutritionPage() {
  const { data, addMeal, removeMeal } = useStore();
  const { meals, target } = data;
  const today = todayKey();
  const todayMeals = meals.filter((m) => m.date === today);
  const n = dayNutrition(meals, today);

  const [open, setOpen] = useState(false);
  const [type, setType] = useState<MealType>("breakfast");
  const [text, setText] = useState("");
  const [items, setItems] = useState<MealItem[]>([]);
  const [estimated, setEstimated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<"ai" | "local" | null>(null);

  async function runAI() {
    if (!text.trim() || loading) return;
    setLoading(true);
    const r = await estimateFood({ text });
    setItems(r.items);
    setSource(r.source);
    setEstimated(true);
    setLoading(false);
  }
  async function runPhoto(file: File) {
    if (loading) return;
    setLoading(true);
    setText("Фото блюда");
    const r = await estimateFood({ file });
    setItems(r.items);
    setSource(r.source);
    setEstimated(true);
    setLoading(false);
  }
  function updateGrams(i: number, grams: number) {
    setItems((prev) =>
      prev.map((it, idx) => {
        if (idx !== i) return it;
        const k = grams / it.grams;
        return {
          ...it,
          grams,
          calories: Math.round(it.calories * k),
          protein: +(it.protein * k).toFixed(1),
          fat: +(it.fat * k).toFixed(1),
          carbs: +(it.carbs * k).toFixed(1),
        };
      })
    );
  }
  function save() {
    if (!items.length) return;
    addMeal({ date: today, type, items, note: text });
    setItems([]);
    setText("");
    setEstimated(false);
    setOpen(false);
  }

  const draftTotals = items.reduce(
    (a, b) => ({ c: a.c + b.calories, p: a.p + b.protein, f: a.f + b.fat, cb: a.cb + b.carbs }),
    { c: 0, p: 0, f: 0, cb: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-800">Питание</h1>
          <p className="mt-1 text-ink-muted">{ruDate(today)} · {todayMeals.length} приём(ов) пищи</p>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="btn-accent">
          <Icon.plus width={18} height={18} /> Добавить приём пищи
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card flex items-center gap-5 p-6">
          <Ring value={n.calories} max={target.calories} size={130} label={Math.round(n.calories)} sub={`из ${target.calories} ккал`} />
          <div className="flex-1 space-y-2 text-sm">
            <div className="font-display text-lg font-700">Осталось {Math.max(0, target.calories - Math.round(n.calories))} ккал</div>
            <p className="text-ink-muted">{n.calories <= target.calories ? "Ты в пределах дневной нормы." : "Норма превышена — выбери лёгкий перекус."}</p>
          </div>
        </div>
        <div className="card p-6 lg:col-span-2">
          <SectionTitle hint="сегодня">Макронутриенты</SectionTitle>
          {[
            ["Белки", n.protein, target.protein, "#143A1E"],
            ["Жиры", n.fat, target.fat, "#F5B945"],
            ["Углеводы", n.carbs, target.carbs, "#9DE831"],
          ].map(([l, v, m, c]) => (
            <div key={l as string} className="mb-3 last:mb-0">
              <div className="mb-1 flex justify-between text-sm font-semibold">
                <span>{l}</span><span className="text-ink-muted">{Math.round(v as number)} / {m} г</span>
              </div>
              <ProgressBar value={v as number} max={m as number} color={c as string} />
            </div>
          ))}
        </div>
      </div>

      {/* Add form */}
      {open && (
        <div className="card animate-scale-in space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(MEAL_LABELS) as MealType[]).map((t) => (
              <button key={t} onClick={() => setType(t)}
                className={`chip ${type === t ? "bg-ink text-paper" : "bg-paper-sunken text-ink-muted"}`}>
                {MEAL_EMOJI[t]} {MEAL_LABELS[t]}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-line bg-paper-sunken p-4">
            <label className="label flex items-center gap-2"><Icon.ai width={16} height={16} /> Опиши, что ел — AI оценит калории и БЖУ</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input className="input" placeholder="напр. плов, салат, чай с сахаром" value={text} disabled={loading}
                onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && runAI()} />
              <button onClick={runAI} disabled={loading} className="btn-primary shrink-0 disabled:opacity-60">
                {loading ? "AI считает…" : "Оценить"}
              </button>
              <label className={`btn-ghost shrink-0 cursor-pointer ${loading ? "opacity-60 pointer-events-none" : ""}`}>
                <Icon.photo width={16} height={16} /> Фото
                <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) runPhoto(f); e.target.value = ""; }} />
              </label>
            </div>
          </div>

          {estimated && items.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Chip tone="accent"><Icon.spark width={13} height={13} /> {source === "ai" ? "AI-оценка (Claude)" : "Оценка"}</Chip>
                <span className="text-xs text-ink-muted">{source === "local" ? "Офлайн-режим · уточни вес порций" : "Уточни вес порций при необходимости"}</span>
              </div>
              {items.map((it, i) => (
                <div key={i} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-paper-card p-3">
                  <span className="flex-1 font-semibold">{it.name}</span>
                  <div className="flex items-center gap-1">
                    <input type="number" inputMode="numeric" value={it.grams || ""} onChange={(e) => updateGrams(i, e.target.value === "" ? 0 : +e.target.value)}
                      className="w-20 rounded-xl border border-line bg-paper-sunken px-2 py-1.5 text-center text-sm font-semibold" />
                    <span className="text-xs text-ink-muted">г</span>
                  </div>
                  <span className="w-20 text-right font-display font-700">{it.calories} ккал</span>
                  <span className="text-xs text-ink-muted">Б{Math.round(it.protein)} Ж{Math.round(it.fat)} У{Math.round(it.carbs)}</span>
                  <button onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))} className="text-ink-muted hover:text-coral">✕</button>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-2xl bg-ink p-4 text-paper">
                <span className="font-semibold">Итого</span>
                <span className="font-display font-700">{Math.round(draftTotals.c)} ккал · Б{Math.round(draftTotals.p)} Ж{Math.round(draftTotals.f)} У{Math.round(draftTotals.cb)}</span>
              </div>
              <button onClick={save} className="btn-accent w-full"><Icon.check width={18} height={18} /> Сохранить приём пищи</button>
            </div>
          )}
          <p className="text-xs text-ink-muted">{AI_DISCLAIMER}</p>
        </div>
      )}

      {/* Meals list */}
      <div className="space-y-4">
        {(Object.keys(MEAL_LABELS) as MealType[]).map((t) => {
          const list = todayMeals.filter((m) => m.type === t);
          if (!list.length) return null;
          return (
            <div key={t} className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-display font-700">{MEAL_EMOJI[t]} {MEAL_LABELS[t]}</h3>
                <span className="text-sm font-semibold text-ink-muted">
                  {list.reduce((a, m) => a + mealTotals(m).calories, 0)} ккал
                </span>
              </div>
              <div className="space-y-2">
                {list.flatMap((m) =>
                  m.items.map((it, idx) => (
                    <div key={m.id + idx} className="flex items-center gap-3 rounded-xl bg-paper-sunken px-3 py-2">
                      <span className="flex-1 text-sm font-semibold">{it.name} <span className="text-ink-muted">· {it.grams} г</span></span>
                      <span className="text-sm font-700">{it.calories} ккал</span>
                      <button onClick={() => removeMeal(m.id)} className="text-ink-muted hover:text-coral">✕</button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
        {!todayMeals.length && (
          <div className="card grid place-items-center gap-2 p-12 text-center">
            <span className="text-4xl">🍽️</span>
            <p className="font-display font-700">Сегодня пока пусто</p>
            <p className="text-sm text-ink-muted">Добавь первый приём пищи — AI оценит калории за секунду.</p>
          </div>
        )}
      </div>
    </div>
  );
}
