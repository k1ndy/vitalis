"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icons";
import { useStore } from "@/lib/store";
import { computeStreak, level } from "@/lib/calculations";

const NAV = [
  { href: "/dashboard", label: "Обзор", icon: Icon.dashboard },
  { href: "/nutrition", label: "Питание", icon: Icon.meal },
  { href: "/workouts", label: "Тренировки", icon: Icon.workout },
  { href: "/weight", label: "Вес и замеры", icon: Icon.weight },
  { href: "/photos", label: "Фото прогресса", icon: Icon.photo },
  { href: "/ai", label: "AI-анализ", icon: Icon.ai },
  { href: "/goals", label: "Цели", icon: Icon.target },
  { href: "/challenges", label: "Челленджи", icon: Icon.trophy },
  { href: "/coach", label: "Тренер", icon: Icon.coach },
];

const SECONDARY = [
  { href: "/profile", label: "Профиль", icon: Icon.user },
  { href: "/settings", label: "Настройки", icon: Icon.settings },
  { href: "/premium", label: "Premium", icon: Icon.crown },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  const streak = computeStreak(data.meals, data.workouts, data.weights);
  const xp = data.meals.length * 8 + data.workouts.length * 20 + data.weights.length * 6;
  const lvl = level(xp);

  const link = (item: (typeof NAV)[number]) => {
    const active = pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setOpen(false)}
        className={`nav-link ${active ? "nav-link-active" : ""}`}
      >
        <item.icon width={19} height={19} />
        {item.label}
      </Link>
    );
  };

  return (
    <div className="relative z-[2] mx-auto flex min-h-screen max-w-[1400px]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[264px] shrink-0 border-r border-line bg-paper/95 backdrop-blur-md transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col p-4">
          <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2 pt-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-lime">
              <Icon.logo width={20} height={20} />
            </span>
            <span className="font-display text-xl font-700 tracking-tight">Vitalis</span>
          </Link>

          {/* level + streak */}
          <div className="card mb-5 p-3.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-ink-muted">Уровень {lvl.level}</div>
                <div className="mt-1 flex items-center gap-1.5 font-display text-sm font-700 text-coral">
                  <Icon.flame width={16} height={16} /> {streak} дн. подряд
                </div>
              </div>
              <span className="font-display text-2xl">🔥</span>
            </div>
            <div className="mt-2.5 h-2 w-full rounded-full bg-paper-sunken">
              <div className="h-full rounded-full bg-lime" style={{ width: `${lvl.progress}%` }} />
            </div>
          </div>

          <nav className="flex flex-col gap-1 overflow-y-auto">
            {NAV.map(link)}
            <div className="my-3 h-px bg-line" />
            {SECONDARY.map(link)}
          </nav>

          <div className="mt-auto pt-4">
            <Link href="/premium" className="btn-accent w-full text-sm">
              <Icon.crown width={16} height={16} /> Открыть Premium
            </Link>
          </div>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-paper/80 px-5 py-3 backdrop-blur-md lg:px-8">
          <button
            className="btn-ghost px-3 py-2 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Меню"
          >
            <span className="block h-0.5 w-5 bg-ink shadow-[0_6px_0_#10130F,0_-6px_0_#10130F]" />
          </button>
          <div className="hidden text-sm font-semibold text-ink-muted sm:block">
            Привет, {data.profile.name}! Внеси сегодняшние данные за пару минут 👋
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost px-3 py-2" aria-label="Уведомления">
              <Icon.bell width={18} height={18} />
            </button>
            <Link href="/profile" className="flex items-center gap-2 rounded-full border border-line bg-paper-card py-1.5 pl-1.5 pr-3.5 hover:bg-paper-sunken">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-lime font-display text-sm font-700 text-forest">
                {data.profile.name.charAt(0)}
              </span>
              <span className="text-sm font-700">{data.profile.name}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
