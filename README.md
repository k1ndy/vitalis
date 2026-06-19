# Vitalis — AI health & fitness ассистент

Современное web-приложение для контроля питания, тренировок, веса и прогресса с AI-анализом.
Не просто дневник: показывает, **есть ли прогресс**, **почему вес меняется** и **что делать дальше**.

> ⚕️ Vitalis не ставит медицинские диагнозы. Это не медицинская консультация — при проблемах со здоровьем обратитесь к врачу.

## ✨ Что внутри

- **Landing**, **Auth** (email/пароль + Google), **Onboarding** с расчётом стартовых норм (BMR → TDEE → калории/БЖУ/вода).
- **Dashboard**: графики веса/калорий/БЖУ, streak, прогресс к цели, средний вес за неделю, сравнение недель, календарь активности, вывод AI.
- **Питание**: приёмы пищи, фото, оценка калорий и БЖУ по тексту/фото («плов, салат, чай с сахаром» → калории).
- **Тренировки**: типы, упражнения/подходы/повторы/вес, шаблоны, расчёт сожжённых калорий.
- **Вес и замеры**: вес, талия/грудь/бёдра/рука, самочувствие, вода.
- **Фото прогресса**, **AI-анализ**, **Цели**, **Челленджи/геймификация**, **Профиль**, **Настройки**, **Premium**, **Панель тренера**.
- Полная локализация на русский. Freemium-модель (Free / Premium / Coach).

## 🧱 Стек

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Recharts · Supabase (Auth/Postgres/Storage) · Vercel.

## 🚀 Запуск

```bash
npm install
npm run dev
# http://localhost:3000
```

**Приложение запускается сразу** — без настройки бэкенда оно работает в демо-режиме
(данные хранятся в localStorage, заранее наполнены реалистичными примерами). Открой `/dashboard`.

## 🔌 Подключение Supabase (по желанию)

1. Создай проект на [supabase.com](https://supabase.com).
2. Выполни `supabase/schema.sql` в SQL Editor — создаст все таблицы, RLS-политики и триггер авто-создания профиля.
3. В разделе **Storage** создай приватные bucket'ы `meals` и `progress`, затем раскомментируй блок storage-политик в конце `schema.sql`.
4. Включи Google-провайдер в **Authentication → Providers**.
5. Скопируй `.env.example` → `.env.local` и впиши `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## 🗄️ База данных

`profiles, goals, meals, meal_items, workouts, workout_exercises, weight_logs, body_measurements,
water_logs, progress_photos, ai_reports, reminders, challenges, coach_clients, subscriptions`.

## 🔐 Безопасность

- **Row Level Security** на всех таблицах: пользователь видит только свои данные.
- Тренер видит данные клиента **только** при `status = 'accepted'` в `coach_clients` (функция `is_coach_of`).
- Приватные bucket'ы для фото, доступ по папке `<uid>/...`.
- Валидация и типобезопасность на уровне TypeScript + check-constraints в БД.
- Supabase использует параметризованные запросы (защита от SQL-инъекций), React экранирует вывод (защита от XSS).

## 🤖 AI (живой Claude + офлайн-fallback)

Реализован **живой AI через Claude API** (модель `claude-opus-4-8`):

- **Анализ еды по тексту и фото** — `POST /api/ai/estimate-food` ([route](app/api/ai/estimate-food/route.ts)).
  Текст («плов, салат, чай с сахаром») или фото (vision) → структурированный JSON с калориями и БЖУ
  через **structured outputs** (`output_config.format` + json_schema).
- **Недельный AI-отчёт** — `POST /api/ai/weekly-report` ([route](app/api/ai/weekly-report/route.ts)).
  Сводка недели → понятный разбор (`headline`, наблюдения, рекомендации) с **adaptive thinking**.

Клиентский слой [`lib/ai-client.ts`](lib/ai-client.ts) **грациозно откатывается** на локальную эвристику
([`lib/food-db.ts`](lib/food-db.ts), [`lib/ai.ts`](lib/ai.ts)), если `ANTHROPIC_API_KEY` не задан или запрос
не удался — приложение работает в обоих режимах. В UI видно, чем сгенерирован ответ («✨ Claude» или «офлайн-режим»).

Чтобы включить живой AI: добавь `ANTHROPIC_API_KEY=sk-ant-...` в `.env.local`.

## 💳 Платежи — Finik (Premium)

Монетизация через **Finik Acquiring** (Кыргызстан, оплата по QR). Premium — **299 сом / 30 дней**.

- Подпись запросов и проверка webhook — RSA-SHA256 по официальному алгоритму Finik, на встроенном
  `crypto` без внешних зависимостей ([lib/finik.ts](lib/finik.ts)).
- `POST /api/finik/create-payment` ([route](app/api/finik/create-payment/route.ts)) — создаёт платёж,
  фиксирует `pending` в таблице `payments`, возвращает URL страницы оплаты (из `302 Location`).
- `POST /api/finik/webhook` ([route](app/api/finik/webhook/route.ts)) — **источник правды**: проверяет
  подпись публичным ключом Finik, защищается от replay (±5 мин), идемпотентно активирует Premium
  (`subscriptions` + `profiles.plan`) через **service-role** клиент ([lib/supabase/admin.ts](lib/supabase/admin.ts)).
- Без ключей Finik кнопка «Оплатить» работает в **демо-режиме** (активирует Premium локально).

**Чтобы включить боевые платежи:**
1. Сгенерируй ключи: `openssl genrsa -out finik_private.pem 2048` и `openssl rsa -in finik_private.pem -pubout > finik_public.pem`.
2. Передай **публичный** ключ Finik, получи **API-ключ типа WEB** и `accountId` (см. инструкции Finik).
3. Пропиши в `.env.local`: `FINIK_ENV`, `FINIK_API_KEY`, `FINIK_ACCOUNT_ID`, `FINIK_PRIVATE_PEM`,
   а также `SUPABASE_SERVICE_ROLE_KEY` (для webhook).
4. Webhook должен быть доступен из интернета (`https://<домен>/api/finik/webhook`) — для локального теста
   используй туннель (ngrok/cloudflared).

> Точное поле сопоставления webhook → платёж (`additionalData`/`fields`) стоит подтвердить у Finik —
> в коде [lib/finik.ts](lib/finik.ts) отправляется `orderId`, webhook ищет наш `payment_id` среди `fields`/`id`/`transactionId`.

## 📦 Деплой на Vercel

Импортируй репозиторий в Vercel, добавь env-переменные Supabase — готово.

## 🗺️ Структура

```
app/                     # маршруты (App Router)
  page.tsx               # landing
  auth/  onboarding/
  (app)/                 # приватная зона с сайдбаром
    dashboard/ nutrition/ workouts/ weight/ photos/
    ai/ goals/ challenges/ profile/ settings/ premium/ coach/
components/               # icons, ui, charts, app-shell
lib/                      # calculations, ai, food-db, store, supabase, types
supabase/schema.sql       # схема + RLS
```
