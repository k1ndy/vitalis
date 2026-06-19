"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { Chip, SectionTitle, StatCard } from "@/components/ui";
import { estimateBurn } from "@/lib/calculations";
import { lastDays, ruDate, todayKey } from "@/lib/dates";
import type { Workout, WorkoutExercise, WorkoutType } from "@/lib/types";

const TYPES: { v: WorkoutType; t: string; emoji: string }[] = [
  { v: "gym", t: "Зал", emoji: "🏋️" },
  { v: "strength", t: "Силовая", emoji: "💪" },
  { v: "cardio", t: "Кардио", emoji: "🚴" },
  { v: "run", t: "Бег", emoji: "🏃" },
  { v: "walk", t: "Ходьба", emoji: "🚶" },
  { v: "boxing", t: "Бокс", emoji: "🥊" },
  { v: "football", t: "Футбол", emoji: "⚽" },
  { v: "home", t: "Дома", emoji: "🏠" },
];

const TEMPLATES: { title: string; type: WorkoutType; dur: number; ex: WorkoutExercise[] }[] = [
  { title: "Грудь + трицепс", type: "strength", dur: 55, ex: [{ name: "Жим лёжа", sets: 4, reps: 10, weight: 60 }, { name: "Отжимания на брусьях", sets: 3, reps: 12 }, { name: "Разводка гантелей", sets: 3, reps: 14, weight: 14 }] },
  { title: "Спина + бицепс", type: "strength", dur: 55, ex: [{ name: "Подтягивания", sets: 4, reps: 8 }, { name: "Тяга штанги", sets: 4, reps: 10, weight: 50 }, { name: "Подъём на бицепс", sets: 3, reps: 12, weight: 16 }] },
  { title: "Ноги", type: "strength", dur: 60, ex: [{ name: "Приседания", sets: 4, reps: 10, weight: 70 }, { name: "Выпады", sets: 3, reps: 12, weight: 20 }, { name: "Икры", sets: 4, reps: 18, weight: 40 }] },
  { title: "Интервальное кардио", type: "cardio", dur: 30, ex: [{ name: "Бег/велотренажёр интервалы", sets: 8, reps: 1 }] },
];

const INTENSITY = [
  { v: "low", t: "Лёгкая" },
  { v: "medium", t: "Средняя" },
  { v: "high", t: "Высокая" },
] as const;

export default function WorkoutsPage() {
  const { data, addWorkout, removeWorkout } = useStore();
  const { workouts, profile } = data;
  const today = todayKey();
  const week = lastDays(7);
  const weekCount = workouts.filter((w) => week.includes(w.date)).length;
  const weekBurn = workouts.filter((w) => week.includes(w.date)).reduce((a, w) => a + w.caloriesBurned, 0);

  const [open, setOpen] = useState(false);
  const [type, setType] = useState<WorkoutType>("strength");
  const [title, setTitle] = useState("");
  const [dur, setDur] = useState(45);
  const [intensity, setIntensity] = useState<Workout["intensity"]>("medium");
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);

  function applyTemplate(t: (typeof TEMPLATES)[number]) {
    setType(t.type); setTitle(t.title); setDur(t.dur); setExercises(t.ex); setOpen(true);
  }
  function addExercise() {
    setExercises((p) => [...p, { name: "", sets: 3, reps: 10 }]);
  }
  function save() {
    addWorkout({
      date: today, type, title: title || TYPES.find((x) => x.v === type)!.t,
      durationMin: dur, intensity, caloriesBurned: estimateBurn(type, dur, profile.currentWeight),
      exercises: exercises.filter((e) => e.name),
    });
    setTitle(""); setExercises([]); setDur(45); setOpen(false);
  }

  const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  const liveBurn = estimateBurn(type, dur, profile.currentWeight);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-800">Тренировки</h1>
          <p className="mt-1 text-ink-muted">{weekCount} из {profile.trainingDaysPerWeek} запланированных на этой неделе</p>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="btn-accent"><Icon.plus width={18} height={18} /> Добавить тренировку</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Icon.workout width={16} height={16} />} label="За неделю" value={weekCount} unit="трен." accent="#FF6A4D" />
        <StatCard icon={<Icon.flame width={16} height={16} />} label="Сожжено за неделю" value={weekBurn} unit="ккал" accent="#F5B945" />
        <StatCard icon={<Icon.target width={16} height={16} />} label="Цель в неделю" value={profile.trainingDaysPerWeek} unit="трен." accent="#4CB7E8" />
      </div>

      {/* Templates */}
      <div className="card p-6">
        <SectionTitle hint="нажми, чтобы заполнить">Готовые шаблоны</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TEMPLATES.map((t) => (
            <button key={t.title} onClick={() => applyTemplate(t)}
              className="rounded-2xl border border-line bg-paper-sunken p-4 text-left transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="font-display font-700">{t.title}</div>
              <div className="mt-1 text-xs font-semibold text-ink-muted">{t.dur} мин · {t.ex.length} упражнений</div>
            </button>
          ))}
        </div>
      </div>

      {/* Add form */}
      {open && (
        <div className="card animate-scale-in space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button key={t.v} onClick={() => setType(t.v)}
                className={`chip ${type === t.v ? "bg-ink text-paper" : "bg-paper-sunken text-ink-muted"}`}>{t.emoji} {t.t}</button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="label">Название</label>
              <input className="input" placeholder="напр. Грудь + трицепс" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="label">Длительность, мин</label>
              <input className="input" type="number" inputMode="numeric" value={dur || ""} onChange={(e) => setDur(e.target.value === "" ? 0 : +e.target.value)} />
            </div>
            <div>
              <label className="label">Интенсивность</label>
              <div className="flex gap-2">
                {INTENSITY.map((i) => (
                  <button key={i.v} onClick={() => setIntensity(i.v)}
                    className={`flex-1 rounded-2xl border py-3 text-sm font-semibold transition ${intensity === i.v ? "border-lime bg-lime/10" : "border-line"}`}>{i.t}</button>
                ))}
              </div>
            </div>
            <div className="grid content-center rounded-2xl bg-paper-sunken p-4 text-center">
              <div className="font-display text-2xl font-800 text-coral">~{liveBurn}</div>
              <div className="text-xs font-semibold text-ink-muted">ккал сгорит</div>
            </div>
          </div>

          {/* Exercises */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="label mb-0">Упражнения</span>
              <button onClick={addExercise} className="text-sm font-700 text-lime-deep">+ упражнение</button>
            </div>
            {exercises.map((ex, i) => (
              <div key={i} className="grid grid-cols-12 gap-2">
                <input className="input col-span-6 py-2" placeholder="Название" value={ex.name}
                  onChange={(e) => setExercises((p) => p.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x))} />
                <input className="input col-span-2 py-2 text-center" type="number" placeholder="подх." value={ex.sets ?? ""}
                  onChange={(e) => setExercises((p) => p.map((x, idx) => idx === i ? { ...x, sets: +e.target.value } : x))} />
                <input className="input col-span-2 py-2 text-center" type="number" placeholder="повт." value={ex.reps ?? ""}
                  onChange={(e) => setExercises((p) => p.map((x, idx) => idx === i ? { ...x, reps: +e.target.value } : x))} />
                <input className="input col-span-2 py-2 text-center" type="number" placeholder="кг" value={ex.weight ?? ""}
                  onChange={(e) => setExercises((p) => p.map((x, idx) => idx === i ? { ...x, weight: +e.target.value } : x))} />
              </div>
            ))}
          </div>
          <button onClick={save} className="btn-accent w-full"><Icon.check width={18} height={18} /> Сохранить тренировку</button>
        </div>
      )}

      {/* History */}
      <div className="card p-6">
        <SectionTitle hint="последние">История тренировок</SectionTitle>
        <div className="space-y-2">
          {sorted.map((w) => {
            const meta = TYPES.find((t) => t.v === w.type);
            return (
              <div key={w.id} className="flex items-center gap-4 rounded-2xl bg-paper-sunken p-4">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-paper-card text-xl">{meta?.emoji}</span>
                <div className="flex-1">
                  <div className="font-display font-700">{w.title}</div>
                  <div className="text-xs font-semibold text-ink-muted">{ruDate(w.date)} · {w.durationMin} мин · {meta?.t}</div>
                </div>
                <Chip tone={w.intensity === "high" ? "warn" : "neutral"}>🔥 {w.caloriesBurned} ккал</Chip>
                <button onClick={() => removeWorkout(w.id)} className="text-ink-muted hover:text-coral">✕</button>
              </div>
            );
          })}
          {!sorted.length && <p className="py-8 text-center text-sm text-ink-muted">Тренировок пока нет — добавь первую.</p>}
        </div>
      </div>
    </div>
  );
}
