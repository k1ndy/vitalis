"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { StoreProvider, useStore } from "@/lib/store";
import { buildTarget } from "@/lib/calculations";
import type { ActivityLevel, Goal, Profile, Sex } from "@/lib/types";

type Draft = Pick<
  Profile,
  | "name" | "goal" | "currentWeight" | "targetWeight" | "heightCm" | "age"
  | "sex" | "activity" | "trainingDaysPerWeek" | "dietStyle" | "restrictions" | "remindersEnabled"
>;

const GOALS: { v: Goal; t: string; d: string; emoji: string }[] = [
  { v: "lose", t: "Похудеть", d: "Снизить вес и процент жира", emoji: "🔥" },
  { v: "gain", t: "Набрать массу", d: "Нарастить мышцы", emoji: "💪" },
  { v: "maintain", t: "Поддерживать форму", d: "Удержать вес и здоровье", emoji: "⚖️" },
];

const ACTIVITIES: { v: ActivityLevel; t: string }[] = [
  { v: "sedentary", t: "Почти не двигаюсь" },
  { v: "light", t: "Лёгкая активность" },
  { v: "moderate", t: "Умеренная активность" },
  { v: "high", t: "Высокая активность" },
  { v: "athlete", t: "Спортсмен" },
];

const DIETS = ["Обычное питание", "Высокобелковое", "Вегетарианское", "Кето / низкоуглеводное", "Без ограничений"];

const STEP_TITLES = ["Цель", "Параметры", "Активность", "Тренировки", "Питание", "Готово"];

function Wizard() {
  const router = useRouter();
  const { updateProfile, data } = useStore();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>({
    name: "",
    goal: "lose",
    currentWeight: 80,
    targetWeight: 74,
    heightCm: 178,
    age: 28,
    sex: "male",
    activity: "moderate",
    trainingDaysPerWeek: 3,
    dietStyle: "Обычное питание",
    restrictions: "",
    remindersEnabled: true,
  });

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const target = buildTarget({ ...d, currentWeight: d.currentWeight, goal: d.goal });
  const last = STEP_TITLES.length - 1;

  const [saving, setSaving] = useState(false);
  async function finish() {
    setSaving(true);
    await updateProfile({
      ...d,
      name: d.name || "Гость",
      startWeight: d.currentWeight,
      onboardingComplete: true,
    });
    router.push("/dashboard");
  }

  return (
    <div className="relative z-[2] flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-5">
        <Link href="/" className="flex items-center gap-2 font-display font-700">
          <Icon.logo width={20} height={20} /> Vitalis
        </Link>
        <span className="text-sm font-semibold text-ink-muted">Шаг {Math.min(step + 1, last)} из {last}</span>
      </header>

      {/* progress */}
      <div className="mx-auto w-full max-w-2xl px-5">
        <div className="h-2 w-full rounded-full bg-paper-sunken">
          <div className="h-full rounded-full bg-lime transition-all duration-500" style={{ width: `${(step / last) * 100}%` }} />
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 py-8">
        <div key={step} className="animate-fade-up flex-1">
          {step === 0 && (
            <Step title="Какая у тебя цель?" sub="Подберём калории и план под неё.">
              <input className="input mb-5" placeholder="Как тебя зовут?" value={d.name} onChange={(e) => set("name", e.target.value)} />
              <div className="grid gap-3">
                {GOALS.map((g) => (
                  <button key={g.v} onClick={() => set("goal", g.v)}
                    className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${d.goal === g.v ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "border-line bg-paper-card hover:bg-paper-sunken"}`}>
                    <span className="text-3xl">{g.emoji}</span>
                    <div>
                      <div className="font-display font-700">{g.t}</div>
                      <div className="text-sm text-ink-muted">{g.d}</div>
                    </div>
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 1 && (
            <Step title="Твои параметры" sub="Нужны для расчёта нормы калорий.">
              <div className="mb-4 flex gap-2">
                {(["male", "female"] as Sex[]).map((s) => (
                  <button key={s} onClick={() => set("sex", s)}
                    className={`flex-1 rounded-2xl border py-3 font-semibold transition ${d.sex === s ? "border-lime bg-lime/10" : "border-line bg-paper-card"}`}>
                    {s === "male" ? "Мужчина" : "Женщина"}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Текущий вес, кг"><input className="input" type="number" inputMode="decimal" value={d.currentWeight || ""} onChange={(e) => set("currentWeight", e.target.value === "" ? 0 : +e.target.value)} /></Field>
                <Field label="Желаемый вес, кг"><input className="input" type="number" inputMode="decimal" value={d.targetWeight || ""} onChange={(e) => set("targetWeight", e.target.value === "" ? 0 : +e.target.value)} /></Field>
                <Field label="Рост, см"><input className="input" type="number" inputMode="numeric" value={d.heightCm || ""} onChange={(e) => set("heightCm", e.target.value === "" ? 0 : +e.target.value)} /></Field>
                <Field label="Возраст"><input className="input" type="number" inputMode="numeric" value={d.age || ""} onChange={(e) => set("age", e.target.value === "" ? 0 : +e.target.value)} /></Field>
              </div>
            </Step>
          )}

          {step === 2 && (
            <Step title="Уровень активности" sub="Как проходит твой обычный день?">
              <div className="grid gap-3">
                {ACTIVITIES.map((a) => (
                  <button key={a.v} onClick={() => set("activity", a.v)}
                    className={`rounded-2xl border p-4 text-left font-semibold transition ${d.activity === a.v ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "border-line bg-paper-card hover:bg-paper-sunken"}`}>
                    {a.t}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 3 && (
            <Step title="Сколько раз в неделю готов тренироваться?" sub="Под это построим план нагрузки.">
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
                {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                  <button key={n} onClick={() => set("trainingDaysPerWeek", n)}
                    className={`aspect-square rounded-2xl border font-display text-xl font-700 transition ${d.trainingDaysPerWeek === n ? "border-lime bg-lime text-forest" : "border-line bg-paper-card hover:bg-paper-sunken"}`}>
                    {n}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 4 && (
            <Step title="Питание и напоминания" sub="Учтём предпочтения в рекомендациях.">
              <Field label="Стиль питания">
                <div className="flex flex-wrap gap-2">
                  {DIETS.map((s) => (
                    <button key={s} onClick={() => set("dietStyle", s)}
                      className={`chip ${d.dietStyle === s ? "bg-ink text-paper" : "bg-paper-sunken text-ink-muted"}`}>{s}</button>
                  ))}
                </div>
              </Field>
              <div className="mt-4">
                <Field label="Ограничения по еде или здоровью (необязательно)">
                  <input className="input" placeholder="Напр. без лактозы, аллергия на орехи" value={d.restrictions} onChange={(e) => set("restrictions", e.target.value)} />
                </Field>
              </div>
              <label className="mt-5 flex cursor-pointer items-center justify-between rounded-2xl border border-line bg-paper-card p-4">
                <span className="flex items-center gap-3 font-semibold"><Icon.bell width={18} height={18} /> Получать напоминания</span>
                <input type="checkbox" checked={d.remindersEnabled} onChange={(e) => set("remindersEnabled", e.target.checked)} className="h-5 w-5 accent-lime-deep" />
              </label>
            </Step>
          )}

          {step === 5 && (
            <Step title="Твой стартовый план готов 🎉" sub="Можно скорректировать позже в настройках.">
              <div className="card p-6">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    ["Калории", target.calories, "ккал", "#9DE831"],
                    ["Белки", target.protein, "г", "#143A1E"],
                    ["Жиры", target.fat, "г", "#F5B945"],
                    ["Углеводы", target.carbs, "г", "#FF6A4D"],
                  ].map(([l, v, u, c]) => (
                    <div key={l as string} className="rounded-2xl bg-paper-sunken p-4 text-center">
                      <div className="font-display text-2xl font-800" style={{ color: c as string }}>{v}</div>
                      <div className="text-xs font-semibold text-ink-muted">{l} · {u}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-sky/10 p-3 text-sm font-semibold text-ink-soft">
                  <Icon.water width={18} height={18} className="text-sky" /> Вода: {(target.water / 1000).toFixed(1)} л в день
                </div>
              </div>
              <p className="mt-4 text-center text-xs text-ink-muted">
                Это не медицинская консультация. При проблемах со здоровьем обратитесь к врачу.
              </p>
            </Step>
          )}
        </div>

        {/* nav */}
        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <button onClick={() => setStep((s) => s - 1)} className="btn-ghost flex-1">Назад</button>
          )}
          {step < last ? (
            <button onClick={() => setStep((s) => s + 1)} className="btn-primary flex-[2]">
              Далее <Icon.arrow width={18} height={18} />
            </button>
          ) : (
            <button onClick={finish} disabled={saving} className="btn-accent flex-[2] disabled:opacity-60">
              {saving ? "Сохраняем…" : "Перейти в приложение"} <Icon.arrow width={18} height={18} />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

function Step({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-2xl font-800 sm:text-3xl">{title}</h1>
      <p className="mb-6 mt-2 text-ink-muted">{sub}</p>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <StoreProvider>
      <Wizard />
    </StoreProvider>
  );
}
