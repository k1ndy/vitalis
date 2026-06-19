"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { ProgressBar, SectionTitle, Chip } from "@/components/ui";

interface Client {
  id: string;
  name: string;
  goal: string;
  progress: number;
  weightDelta: number;
  workouts: number;
  target: number;
  adherence: number;
  lastActive: string;
  flag?: "meal" | "workout";
}

const CLIENTS: Client[] = [
  { id: "1", name: "Мария К.", goal: "Похудение", progress: 72, weightDelta: -3.2, workouts: 4, target: 4, adherence: 92, lastActive: "сегодня" },
  { id: "2", name: "Дамир А.", goal: "Набор массы", progress: 45, weightDelta: 1.8, workouts: 3, target: 5, adherence: 64, lastActive: "вчера", flag: "workout" },
  { id: "3", name: "Алия С.", goal: "Поддержание", progress: 88, weightDelta: 0.2, workouts: 3, target: 3, adherence: 95, lastActive: "сегодня" },
  { id: "4", name: "Тимур Е.", goal: "Похудение", progress: 30, weightDelta: -0.4, workouts: 1, target: 4, adherence: 41, lastActive: "3 дня назад", flag: "meal" },
];

export default function CoachPage() {
  const [active, setActive] = useState<Client>(CLIENTS[0]);
  const [comment, setComment] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-800">Панель тренера</h1>
          <p className="mt-1 text-ink-muted">{CLIENTS.length} клиента · наблюдай за прогрессом и давай рекомендации.</p>
        </div>
        <button className="btn-accent"><Icon.plus width={18} height={18} /> Добавить клиента</button>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* List */}
        <div className="card p-4 lg:col-span-2">
          <SectionTitle hint="клиенты">Мои клиенты</SectionTitle>
          <div className="space-y-2">
            {CLIENTS.map((c) => (
              <button key={c.id} onClick={() => setActive(c)}
                className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${active.id === c.id ? "bg-ink text-paper" : "bg-paper-sunken hover:bg-line"}`}>
                <span className={`grid h-10 w-10 place-items-center rounded-2xl font-display font-700 ${active.id === c.id ? "bg-lime text-forest" : "bg-paper-card text-ink"}`}>{c.name.charAt(0)}</span>
                <div className="flex-1">
                  <div className="font-display text-sm font-700">{c.name}</div>
                  <div className={`text-xs font-semibold ${active.id === c.id ? "text-paper/60" : "text-ink-muted"}`}>{c.goal} · {c.lastActive}</div>
                </div>
                {c.flag && <span className="text-base" title={c.flag === "meal" ? "Пропускает питание" : "Пропускает тренировки"}>⚠️</span>}
                <span className={`font-display text-sm font-700 ${active.id === c.id ? "text-lime" : "text-ink"}`}>{c.progress}%</span>
              </button>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div className="card space-y-5 p-6 lg:col-span-3">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-3xl bg-lime font-display text-xl font-800 text-forest">{active.name.charAt(0)}</span>
            <div>
              <h2 className="font-display text-xl font-800">{active.name}</h2>
              <p className="text-sm text-ink-muted">Цель: {active.goal}</p>
            </div>
            {active.flag && <Chip tone="warn">{active.flag === "meal" ? "Пропускает питание" : "Пропускает тренировки"}</Chip>}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Прогресс", `${active.progress}%`],
              ["Δ вес", `${active.weightDelta > 0 ? "+" : ""}${active.weightDelta} кг`],
              ["Тренировки", `${active.workouts}/${active.target}`],
              ["Дисциплина", `${active.adherence}%`],
            ].map(([l, v]) => (
              <div key={l} className="rounded-2xl bg-paper-sunken p-3 text-center">
                <div className="font-display text-lg font-700">{v}</div>
                <div className="text-[11px] font-semibold text-ink-muted">{l}</div>
              </div>
            ))}
          </div>

          <div>
            <div className="mb-1 flex justify-between text-sm font-semibold"><span>Соблюдение режима</span><span className="text-ink-muted">{active.adherence}%</span></div>
            <ProgressBar value={active.adherence} max={100} color={active.adherence > 70 ? "#9DE831" : "#FF6A4D"} />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <button className="btn-ghost text-sm"><Icon.workout width={16} height={16} /> Назначить тренировку</button>
            <button className="btn-ghost text-sm"><Icon.ai width={16} height={16} /> Отправить рекомендацию</button>
          </div>

          <div>
            <label className="label">Комментарий клиенту</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input className="input" placeholder="напр. Отличная неделя! Добавь белок на ужин." value={comment} onChange={(e) => setComment(e.target.value)} />
              <button onClick={() => setComment("")} className="btn-primary shrink-0">Отправить</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
