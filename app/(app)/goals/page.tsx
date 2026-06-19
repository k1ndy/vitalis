"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { Ring, SectionTitle } from "@/components/ui";
import { GOAL_LABEL, goalProgress, tdee } from "@/lib/calculations";
import type { Goal } from "@/lib/types";

const GOALS: { v: Goal; emoji: string }[] = [
  { v: "lose", emoji: "🔥" },
  { v: "gain", emoji: "💪" },
  { v: "maintain", emoji: "⚖️" },
];

export default function GoalsPage() {
  const { data, updateProfile } = useStore();
  const { profile, target } = data;
  const [goal, setGoal] = useState<Goal>(profile.goal);
  const [targetWeight, setTargetWeight] = useState(profile.targetWeight);
  const progress = goalProgress(profile);
  const maintenance = tdee(profile);

  function apply() {
    updateProfile({ goal, targetWeight });
  }
  const dirty = goal !== profile.goal || targetWeight !== profile.targetWeight;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-800">Цели</h1>
        <p className="mt-1 text-ink-muted">Меняешь цель — Vitalis пересчитает калории и БЖУ автоматически.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card flex flex-col items-center justify-center p-6">
          <SectionTitle>Прогресс</SectionTitle>
          <Ring value={progress} max={100} size={160} label={`${progress}%`} sub={GOAL_LABEL[profile.goal]} />
          <div className="mt-4 text-center text-sm text-ink-muted">
            {profile.startWeight} кг → <b className="text-ink">{profile.currentWeight} кг</b> → {profile.targetWeight} кг
          </div>
        </div>

        <div className="card space-y-5 p-6 lg:col-span-2">
          <div>
            <label className="label">Моя цель</label>
            <div className="grid gap-3 sm:grid-cols-3">
              {GOALS.map((g) => (
                <button key={g.v} onClick={() => setGoal(g.v)}
                  className={`rounded-2xl border p-4 text-center transition ${goal === g.v ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "border-line bg-paper-card hover:bg-paper-sunken"}`}>
                  <div className="text-2xl">{g.emoji}</div>
                  <div className="mt-1 font-display text-sm font-700">{GOAL_LABEL[g.v]}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Желаемый вес, кг</label>
              <input className="input" type="number" inputMode="decimal" value={targetWeight || ""} onChange={(e) => setTargetWeight(e.target.value === "" ? 0 : +e.target.value)} />
            </div>
            <div className="grid content-end">
              <div className="rounded-2xl bg-paper-sunken p-3 text-sm">
                Поддержка веса: <b>{maintenance} ккал</b> в день
              </div>
            </div>
          </div>
          {dirty && (
            <button onClick={apply} className="btn-accent"><Icon.check width={18} height={18} /> Сохранить и пересчитать</button>
          )}
        </div>
      </div>

      <div className="card p-6">
        <SectionTitle hint="дневной ориентир">Твои нормы</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Калории", target.calories, "ккал", "#9DE831"],
            ["Белки", target.protein, "г", "#143A1E"],
            ["Жиры", target.fat, "г", "#F5B945"],
            ["Углеводы", target.carbs, "г", "#FF6A4D"],
            ["Вода", (target.water / 1000).toFixed(1), "л", "#4CB7E8"],
          ].map(([l, v, u, c]) => (
            <div key={l as string} className="rounded-2xl bg-paper-sunken p-4 text-center">
              <div className="font-display text-2xl font-800" style={{ color: c as string }}>{v}</div>
              <div className="text-xs font-semibold text-ink-muted">{l} · {u}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
