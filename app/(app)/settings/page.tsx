"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { SectionTitle } from "@/components/ui";
import type { AccountType } from "@/lib/types";

const REMINDERS = [
  { key: "weigh", emoji: "⚖️", label: "Взвеситься утром", time: "08:00" },
  { key: "meal", emoji: "🍽️", label: "Добавить приём пищи", time: "13:00, 19:00" },
  { key: "water", emoji: "💧", label: "Выпить воду", time: "каждые 2 ч" },
  { key: "workout", emoji: "🏋️", label: "Тренировка", time: "18:00" },
  { key: "photo", emoji: "📸", label: "Фото прогресса", time: "вс, 10:00" },
];

export default function SettingsPage() {
  const router = useRouter();
  const { data, updateProfile, reset, signOut } = useStore();
  const { profile } = data;

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }
  const [reminders, setReminders] = useState<Record<string, boolean>>(
    Object.fromEntries(REMINDERS.map((r) => [r.key, profile.remindersEnabled]))
  );
  const [tg, setTg] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-800">Настройки</h1>
        <p className="mt-1 text-ink-muted">Уведомления, тип аккаунта и интеграции.</p>
      </div>

      {/* Account type */}
      <div className="card p-6">
        <SectionTitle>Тип аккаунта</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          {([["user", "Пользователь", "Личный дневник и прогресс"], ["coach", "Тренер", "Панель клиентов и назначения"]] as [AccountType, string, string][]).map(([v, t, d]) => (
            <button key={v} onClick={() => updateProfile({ accountType: v })}
              className={`rounded-2xl border p-4 text-left transition ${profile.accountType === v ? "border-lime bg-lime/10 ring-2 ring-lime/40" : "border-line bg-paper-card hover:bg-paper-sunken"}`}>
              <div className="font-display font-700">{t}</div>
              <div className="text-sm text-ink-muted">{d}</div>
            </button>
          ))}
        </div>
        {profile.accountType === "coach" && (
          <Link href="/coach" className="btn-ghost mt-4 text-sm"><Icon.coach width={16} height={16} /> Открыть панель тренера</Link>
        )}
      </div>

      {/* Reminders */}
      <div className="card p-6">
        <SectionTitle hint="напоминания">Уведомления</SectionTitle>
        <div className="space-y-2">
          {REMINDERS.map((r) => (
            <label key={r.key} className="flex cursor-pointer items-center gap-3 rounded-2xl bg-paper-sunken p-4">
              <span className="text-xl">{r.emoji}</span>
              <div className="flex-1">
                <div className="font-semibold">{r.label}</div>
                <div className="text-xs font-semibold text-ink-muted">{r.time}</div>
              </div>
              <input type="checkbox" checked={reminders[r.key]} onChange={(e) => setReminders((p) => ({ ...p, [r.key]: e.target.checked }))} className="h-5 w-5 accent-lime-deep" />
            </label>
          ))}
        </div>
      </div>

      {/* Telegram */}
      <div className="card p-6">
        <SectionTitle hint="быстрый ввод">Telegram-бот</SectionTitle>
        <p className="mb-3 text-sm text-ink-muted">Пиши боту «съел гречку с курицей», «вес 72.5», «тренировка грудь 45 минут» — данные попадут в приложение.</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input className="input" placeholder="@username в Telegram" value={tg} onChange={(e) => setTg(e.target.value)} />
          <button className="btn-primary shrink-0">Подключить</button>
        </div>
        <p className="mt-2 text-xs text-ink-muted">Доступно в Premium.</p>
      </div>

      {/* Danger */}
      <div className="card p-6">
        <SectionTitle>Данные</SectionTitle>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => reset()} className="btn-ghost text-sm">{profile.plan && data.profile.onboardingComplete ? "Обновить данные" : "Сбросить демо-данные"}</button>
          <button onClick={handleSignOut} className="btn-ghost text-sm">Выйти</button>
        </div>
      </div>
    </div>
  );
}
