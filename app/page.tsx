import Link from "next/link";
import { Icon } from "@/components/icons";

const FEATURES = [
  { icon: Icon.ai, title: "AI-анализ прогресса", text: "Понятный вывод раз в неделю: почему вес меняется, хватает ли белка и что улучшить." },
  { icon: Icon.meal, title: "Еда по фото и тексту", text: "Напиши «плов, салат, чай с сахаром» — AI оценит калории и БЖУ за секунду." },
  { icon: Icon.workout, title: "Дневник тренировок", text: "Зал, бег, бокс, кардио. Шаблоны, подходы, повторения и сожжённые калории." },
  { icon: Icon.weight, title: "Вес и замеры", text: "Графики веса, талии, груди и бёдер. Видно реальный тренд, а не случайные скачки." },
  { icon: Icon.trophy, title: "Геймификация", text: "Streak, уровни, бейджи и челленджи, которые держат мотивацию каждый день." },
  { icon: Icon.coach, title: "Режим тренера", text: "Тренер видит прогресс клиентов, назначает тренировки и оставляет комментарии." },
];

const STEPS = [
  ["01", "Внеси данные за 1–2 минуты", "Еда, тренировка, вес и вода. Можно через приложение или Telegram-бота."],
  ["02", "Смотри живой dashboard", "Графики, streak, прогресс к цели и сравнение недель — всё в одном экране."],
  ["03", "Получай вывод AI", "Что идёт хорошо, где ошибка и что изменить на следующей неделе."],
];

export default function Landing() {
  return (
    <div className="relative z-[2] overflow-hidden">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-lime">
            <Icon.logo width={20} height={20} />
          </span>
          <span className="font-display text-xl font-700">Vitalis</span>
        </div>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-ink-soft md:flex">
          <a href="#features" className="hover:text-ink">Возможности</a>
          <a href="#how" className="hover:text-ink">Как работает</a>
          <a href="#pricing" className="hover:text-ink">Тарифы</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/auth" className="btn-ghost px-4 py-2.5 text-sm">Войти</Link>
          <Link href="/onboarding" className="btn-accent px-4 py-2.5 text-sm">Начать бесплатно</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-10 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="animate-fade-up">
            <span className="chip bg-lime/25 text-forest">
              <Icon.spark width={14} height={14} /> Персональный AI health-ассистент
            </span>
            <h1 className="mt-5 font-display text-[2.6rem] font-800 leading-[1.05] tracking-tight sm:text-6xl">
              Видишь <span className="text-lime-deep">реальный</span> прогресс, а не просто цифры
            </h1>
            <p className="mt-5 max-w-md text-lg text-ink-soft">
              Вноси питание, тренировки и вес за пару минут в день. Vitalis покажет, что
              работает, почему вес растёт или падает и что делать дальше.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/onboarding" className="btn-primary px-6 py-3.5 text-base">
                Создать профиль <Icon.arrow width={18} height={18} />
              </Link>
              <Link href="/dashboard" className="btn-ghost px-6 py-3.5 text-base">
                Посмотреть демо
              </Link>
            </div>
            <div className="mt-7 flex items-center gap-5 text-sm font-semibold text-ink-muted">
              <span className="flex items-center gap-1.5"><Icon.check width={16} height={16} className="text-lime-deep" /> Без карты</span>
              <span className="flex items-center gap-1.5"><Icon.check width={16} height={16} className="text-lime-deep" /> Русский интерфейс</span>
              <span className="flex items-center gap-1.5"><Icon.check width={16} height={16} className="text-lime-deep" /> Telegram-бот</span>
            </div>
          </div>

          {/* Hero card preview */}
          <div className="relative animate-scale-in">
            <div className="absolute -inset-4 -z-10 rounded-xl3 bg-gradient-to-tr from-lime/30 to-sky/20 blur-2xl" />
            <div className="card overflow-hidden p-5 shadow-lift">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-ink-muted">Прогресс к цели</div>
                  <div className="font-display text-3xl font-700">68%</div>
                </div>
                <span className="chip bg-lime/20 text-forest">−2.8 кг за месяц</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  ["1 920", "ккал", "#9DE831"],
                  ["146 г", "белок", "#143A1E"],
                  ["6", "дней 🔥", "#FF6A4D"],
                ].map(([v, l, c]) => (
                  <div key={l} className="rounded-2xl bg-paper-sunken p-3">
                    <div className="font-display text-lg font-700" style={{ color: c as string }}>{v}</div>
                    <div className="text-[11px] font-semibold text-ink-muted">{l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex h-28 items-end gap-1.5 rounded-2xl bg-paper-sunken p-3">
                {[40, 55, 48, 70, 62, 84, 78, 92, 75, 88, 96, 82].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-md bg-lime" style={{ height: `${h}%`, opacity: 0.5 + i / 24 }} />
                ))}
              </div>
              <div className="mt-4 flex items-start gap-3 rounded-2xl bg-ink p-4 text-paper">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-lime text-forest">
                  <Icon.ai width={18} height={18} />
                </span>
                <p className="text-sm leading-snug">
                  За 7 дней вес снизился на <b className="text-lime">0.7 кг</b> — хороший темп. Белка было мало 4 дня, добавь яйца и творог.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl font-700 sm:text-4xl">Всё для контроля результата</h2>
        <p className="mt-3 max-w-lg text-ink-soft">Один продукт вместо пяти приложений: питание, тренировки, вес, аналитика и AI-рекомендации.</p>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card group p-6 transition-transform hover:-translate-y-1">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime/20 text-forest transition-colors group-hover:bg-ink group-hover:text-lime">
                <f.icon width={22} height={22} />
              </span>
              <h3 className="mt-4 font-display text-lg font-700">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-16">
        <div className="rounded-xl3 bg-ink p-8 text-paper lg:p-12">
          <h2 className="font-display text-3xl font-700 sm:text-4xl">Как это работает</h2>
          <div className="mt-9 grid gap-8 md:grid-cols-3">
            {STEPS.map(([n, t, d]) => (
              <div key={n}>
                <div className="font-display text-5xl font-800 text-lime">{n}</div>
                <h3 className="mt-3 font-display text-xl font-700">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center font-display text-3xl font-700 sm:text-4xl">Простые тарифы</h2>
        <div className="mt-9 grid gap-5 lg:grid-cols-3">
          {[
            { name: "Бесплатно", price: "0 ₸", feats: ["Дневник питания", "Дневник тренировок", "Вес и замеры", "Базовый dashboard"], cta: "Начать", accent: false },
            { name: "Premium", price: "2 990 ₸/мес", feats: ["Всё из бесплатного", "AI-анализ и рекомендации", "Еда по фото", "Недельные отчёты + PDF", "Telegram-бот"], cta: "Попробовать", accent: true },
            { name: "Тренер", price: "7 900 ₸/мес", feats: ["Панель клиентов", "Отчёты по каждому", "Назначение тренировок", "Групповые челленджи"], cta: "Для тренеров", accent: false },
          ].map((p) => (
            <div key={p.name} className={`card relative p-7 ${p.accent ? "ring-2 ring-lime shadow-lift" : ""}`}>
              {p.accent && <span className="absolute right-6 top-6 chip bg-lime text-forest">Популярно</span>}
              <h3 className="font-display text-xl font-700">{p.name}</h3>
              <div className="mt-2 font-display text-3xl font-800">{p.price}</div>
              <ul className="mt-5 space-y-2.5">
                {p.feats.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-ink-soft">
                    <Icon.check width={17} height={17} className="mt-0.5 shrink-0 text-lime-deep" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/onboarding" className={`${p.accent ? "btn-accent" : "btn-ghost"} mt-6 w-full`}>{p.cta}</Link>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-xl text-center text-xs text-ink-muted">
          Vitalis не ставит медицинские диагнозы. Это не медицинская консультация — при проблемах со здоровьем обратитесь к врачу.
        </p>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row">
          <div className="flex items-center gap-2 font-display font-700">
            <Icon.logo width={18} height={18} /> Vitalis
          </div>
          <p className="text-sm text-ink-muted">© 2026 Vitalis. Сделано для тех, кто хочет результат.</p>
        </div>
      </footer>
    </div>
  );
}
