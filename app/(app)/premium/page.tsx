"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { Chip } from "@/components/ui";
import type { Plan } from "@/lib/types";

const PLANS: { id: Plan; name: string; price: string; feats: string[]; accent?: boolean }[] = [
  { id: "free", name: "Бесплатно", price: "0 сом", feats: ["Дневник питания", "Дневник тренировок", "Вес и замеры", "Базовый dashboard", "До 4 фото прогресса"] },
  { id: "premium", name: "Premium", price: "299 сом / 30 дней", accent: true, feats: ["Всё из бесплатного", "AI-анализ питания и рекомендации", "Анализ еды по фото", "Недельные отчёты и PDF-экспорт", "Расширенная статистика", "Персональные планы", "Telegram-бот", "Фото прогресса без лимита"] },
  { id: "coach", name: "Тренер", price: "1 990 сом / мес", feats: ["Панель клиентов", "Отчёты по каждому клиенту", "Назначение тренировок", "Комментарии и рекомендации", "Групповые челленджи"] },
];

export default function PremiumPage() {
  const { data, updateProfile } = useStore();
  const current = data.profile.plan;
  const [paying, setPaying] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("status") === "success") {
      setBanner("Оплата получена! Premium активируется после подтверждения от Finik (обычно за несколько секунд).");
    }
  }, []);

  async function payPremium() {
    if (paying) return;
    setPaying(true);
    try {
      const res = await fetch("/api/finik/create-payment", { method: "POST" });
      if (res.ok) {
        const { paymentUrl } = (await res.json()) as { paymentUrl: string };
        window.location.href = paymentUrl; // на страницу оплаты Finik
        return;
      }
    } catch {
      /* fallback ниже */
    }
    // Finik не настроен или demo-режим → активируем Premium локально
    await updateProfile({ plan: "premium" });
    setPaying(false);
    setBanner("Оплата Finik не настроена — Premium активирован в демо-режиме.");
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Chip tone="accent"><Icon.crown width={14} height={14} /> Premium</Chip>
        <h1 className="mt-3 font-display text-3xl font-800 sm:text-4xl">Раскрой весь потенциал Vitalis</h1>
        <p className="mx-auto mt-2 max-w-lg text-ink-muted">AI-анализ, еда по фото, недельные отчёты и персональные планы — чтобы дойти до цели быстрее.</p>
      </div>

      {banner && (
        <div className="card flex items-center gap-3 border-lime/40 bg-lime/10 p-4">
          <Icon.check width={20} height={20} className="text-lime-deep" />
          <p className="text-sm font-semibold text-ink-soft">{banner}</p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.id} className={`card relative flex flex-col p-7 ${p.accent ? "ring-2 ring-lime shadow-lift" : ""}`}>
            {p.accent && <span className="absolute right-6 top-6"><Chip tone="good">Популярно</Chip></span>}
            <h3 className="font-display text-xl font-700">{p.name}</h3>
            <div className="mt-2 font-display text-3xl font-800">{p.price}</div>
            <ul className="mt-5 flex-1 space-y-2.5">
              {p.feats.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-ink-soft">
                  <Icon.check width={17} height={17} className="mt-0.5 shrink-0 text-lime-deep" /> {f}
                </li>
              ))}
            </ul>
            {current === p.id ? (
              <button disabled className="btn-ghost mt-6 w-full opacity-60">Текущий тариф</button>
            ) : p.id === "premium" ? (
              <button onClick={payPremium} disabled={paying} className="btn-accent mt-6 w-full disabled:opacity-60">
                {paying ? "Переход к оплате…" : "Оплатить 299 сом"}
              </button>
            ) : (
              <button onClick={() => updateProfile({ plan: p.id })} className="btn-ghost mt-6 w-full">
                Перейти на {p.name}
              </button>
            )}
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-ink-muted">
        Оплата проходит через Finik (QR, Кыргызстан). Premium активируется автоматически по подтверждению платежа.
        Vitalis не ставит медицинские диагнозы.
      </p>
    </div>
  );
}
