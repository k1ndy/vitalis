"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { SectionTitle, Chip } from "@/components/ui";
import { ACTIVITY_LABEL, bmr, tdee, GOAL_LABEL } from "@/lib/calculations";
import type { ActivityLevel, Experience, Profile } from "@/lib/types";

export default function ProfilePage() {
  const { data, updateProfile } = useStore();
  const { profile } = data;
  const [form, setForm] = useState<Profile>(profile);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setForm((p) => ({ ...p, [k]: v }));
  const dirty = JSON.stringify(form) !== JSON.stringify(profile);
  const bmiVal = (form.currentWeight / (form.heightCm / 100) ** 2).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-800">Профиль</h1>
        <p className="mt-1 text-ink-muted">Эти данные используются для расчёта норм и рекомендаций.</p>
      </div>

      <div className="card flex flex-wrap items-center gap-5 p-6">
        <span className="grid h-20 w-20 place-items-center rounded-3xl bg-lime font-display text-3xl font-800 text-forest">{profile.name.charAt(0)}</span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-800">{profile.name}</h2>
            <Chip tone={profile.plan === "free" ? "neutral" : "accent"}>{profile.plan === "free" ? "Free" : profile.plan === "premium" ? "Premium" : "Coach"}</Chip>
          </div>
          <p className="text-sm text-ink-muted">Цель: {GOAL_LABEL[profile.goal]} · {ACTIVITY_LABEL[profile.activity]}</p>
        </div>
        <div className="flex gap-3">
          {[["BMR", bmr(profile.sex, profile.currentWeight, profile.heightCm, profile.age)], ["TDEE", tdee(profile)], ["ИМТ", bmiVal]].map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-paper-sunken px-4 py-3 text-center">
              <div className="font-display text-lg font-700">{v}</div>
              <div className="text-[11px] font-semibold text-ink-muted">{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card space-y-5 p-6">
        <SectionTitle>Личные данные</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Имя"><input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} /></Field>
          <Field label="Возраст"><input className="input" type="number" inputMode="numeric" value={form.age || ""} onChange={(e) => set("age", e.target.value === "" ? 0 : +e.target.value)} /></Field>
          <Field label="Рост, см"><input className="input" type="number" inputMode="numeric" value={form.heightCm || ""} onChange={(e) => set("heightCm", e.target.value === "" ? 0 : +e.target.value)} /></Field>
          <Field label="Текущий вес, кг"><input className="input" type="number" inputMode="decimal" value={form.currentWeight || ""} onChange={(e) => set("currentWeight", e.target.value === "" ? 0 : +e.target.value)} /></Field>
          <Field label="Желаемый вес, кг"><input className="input" type="number" inputMode="decimal" value={form.targetWeight || ""} onChange={(e) => set("targetWeight", e.target.value === "" ? 0 : +e.target.value)} /></Field>
          <Field label="Пол">
            <select className="input" value={form.sex} onChange={(e) => set("sex", e.target.value as Profile["sex"])}>
              <option value="male">Мужчина</option><option value="female">Женщина</option>
            </select>
          </Field>
          <Field label="Активность">
            <select className="input" value={form.activity} onChange={(e) => set("activity", e.target.value as ActivityLevel)}>
              {Object.entries(ACTIVITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Опыт тренировок">
            <select className="input" value={form.experience} onChange={(e) => set("experience", e.target.value as Experience)}>
              <option value="beginner">Начинающий</option><option value="intermediate">Средний</option><option value="advanced">Продвинутый</option>
            </select>
          </Field>
          <Field label="Тренировок в неделю"><input className="input" type="number" inputMode="numeric" value={form.trainingDaysPerWeek || ""} onChange={(e) => set("trainingDaysPerWeek", e.target.value === "" ? 0 : +e.target.value)} /></Field>
          <div className="sm:col-span-2 lg:col-span-3">
            <Field label="Ограничения по еде или здоровью"><input className="input" value={form.restrictions} onChange={(e) => set("restrictions", e.target.value)} /></Field>
          </div>
        </div>
        {dirty && <button onClick={() => updateProfile(form)} className="btn-accent"><Icon.check width={18} height={18} /> Сохранить изменения</button>}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><span className="label">{label}</span>{children}</div>;
}
