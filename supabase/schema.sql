-- ============================================================
--  Vitalis — Supabase schema + Row Level Security
--  Запусти в Supabase SQL Editor (или через `supabase db push`).
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- ENUMS ----------
do $$ begin
  create type goal_type        as enum ('lose','gain','maintain');
  create type activity_level    as enum ('sedentary','light','moderate','high','athlete');
  create type experience_level  as enum ('beginner','intermediate','advanced');
  create type sex_type          as enum ('male','female');
  create type account_type      as enum ('user','coach');
  create type plan_type         as enum ('free','premium','coach');
  create type meal_type         as enum ('breakfast','lunch','dinner','snack','drink');
  create type workout_type      as enum ('gym','run','walk','boxing','football','home','cardio','strength');
  create type intensity_type    as enum ('low','medium','high');
exception when duplicate_object then null; end $$;

-- ---------- PROFILES ----------
-- 1:1 с auth.users (Supabase Auth управляет таблицей users)
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  name            text not null default 'Гость',
  sex             sex_type not null default 'male',
  age             int  check (age between 10 and 100),
  height_cm       numeric(5,1),
  start_weight    numeric(5,1),
  current_weight  numeric(5,1),
  target_weight   numeric(5,1),
  goal            goal_type not null default 'maintain',
  activity        activity_level not null default 'moderate',
  experience      experience_level not null default 'beginner',
  training_days   int not null default 3 check (training_days between 0 and 7),
  diet_style      text,
  restrictions    text,
  reminders_on    boolean not null default true,
  account_type    account_type not null default 'user',
  plan            plan_type not null default 'free',
  onboarding_complete boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- idempotent: добавить колонку, если таблица уже существовала
alter table public.profiles add column if not exists onboarding_complete boolean not null default false;

-- ---------- GOALS / DAILY TARGETS ----------
create table if not exists public.goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  goal        goal_type not null,
  target_weight numeric(5,1),
  calories    int,
  protein     int,
  fat         int,
  carbs       int,
  water_ml    int,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- MEALS + ITEMS ----------
create table if not exists public.meals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null default current_date,
  type        meal_type not null,
  photo_url   text,
  note        text,
  created_at  timestamptz not null default now()
);

create table if not exists public.meal_items (
  id        uuid primary key default gen_random_uuid(),
  meal_id   uuid not null references public.meals(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  name      text not null,
  grams     numeric(7,1) not null default 0,
  calories  numeric(7,1) not null default 0,
  protein   numeric(6,1) not null default 0,
  fat       numeric(6,1) not null default 0,
  carbs     numeric(6,1) not null default 0
);

-- ---------- WORKOUTS + EXERCISES ----------
create table if not exists public.workouts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  date            date not null default current_date,
  type            workout_type not null,
  title           text,
  duration_min    int not null default 0,
  intensity       intensity_type not null default 'medium',
  calories_burned int not null default 0,
  created_at      timestamptz not null default now()
);

create table if not exists public.workout_exercises (
  id          uuid primary key default gen_random_uuid(),
  workout_id  uuid not null references public.workouts(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  sets        int,
  reps        int,
  weight      numeric(6,1)
);

-- ---------- WEIGHT + MEASUREMENTS ----------
create table if not exists public.weight_logs (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users(id) on delete cascade,
  date      date not null default current_date,
  weight    numeric(5,1) not null,
  feeling   int check (feeling between 1 and 5),
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create table if not exists public.body_measurements (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users(id) on delete cascade,
  date      date not null default current_date,
  waist     numeric(5,1),
  chest     numeric(5,1),
  hips      numeric(5,1),
  arm       numeric(5,1),
  unique (user_id, date)
);

do $$ begin
  alter table public.body_measurements add constraint body_measurements_user_date_key unique (user_id, date);
exception when duplicate_table then null; when duplicate_object then null; end $$;

-- ---------- WATER ----------
create table if not exists public.water_logs (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date    date not null default current_date,
  ml      int not null default 0,
  unique (user_id, date)
);

-- ---------- PROGRESS PHOTOS ----------
create table if not exists public.progress_photos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null default current_date,
  storage_path text not null,           -- путь в Supabase Storage (bucket: progress)
  created_at  timestamptz not null default now()
);

-- ---------- AI REPORTS ----------
create table if not exists public.ai_reports (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  period      text not null default 'week',
  headline    text,
  payload     jsonb,                     -- { bullets, recommendations, tone }
  created_at  timestamptz not null default now()
);

-- ---------- REMINDERS ----------
create table if not exists public.reminders (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users(id) on delete cascade,
  kind      text not null,              -- weigh|meal|water|workout|photo
  time      text,
  enabled   boolean not null default true
);

-- ---------- CHALLENGES ----------
create table if not exists public.challenges (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade, -- null = глобальный челлендж
  title       text not null,
  description text,
  goal        int not null,
  progress    int not null default 0,
  unit        text,
  icon        text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- COACH ↔ CLIENT ----------
create table if not exists public.coach_clients (
  id          uuid primary key default gen_random_uuid(),
  coach_id    uuid not null references auth.users(id) on delete cascade,
  client_id   uuid not null references auth.users(id) on delete cascade,
  status      text not null default 'pending',   -- pending|accepted|revoked
  created_at  timestamptz not null default now(),
  unique (coach_id, client_id)
);

-- ---------- SUBSCRIPTIONS ----------
create table if not exists public.subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  plan        plan_type not null default 'free',
  status      text not null default 'active',
  started_at  timestamptz not null default now(),
  expires_at  timestamptz
);

-- ---------- PAYMENTS (Finik) ----------
create table if not exists public.payments (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users(id) on delete cascade,
  payment_id           uuid not null unique,          -- наш PaymentId, отправленный в Finik
  amount               int not null,
  currency             text not null default 'KGS',
  status               text not null default 'pending', -- pending|succeeded|failed
  plan                 plan_type not null default 'premium',
  period_days          int not null default 30,
  finik_transaction_id text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- ============================================================
--  ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles          enable row level security;
alter table public.goals             enable row level security;
alter table public.meals             enable row level security;
alter table public.meal_items        enable row level security;
alter table public.workouts          enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.weight_logs       enable row level security;
alter table public.body_measurements enable row level security;
alter table public.water_logs        enable row level security;
alter table public.progress_photos   enable row level security;
alter table public.ai_reports        enable row level security;
alter table public.reminders         enable row level security;
alter table public.challenges        enable row level security;
alter table public.coach_clients     enable row level security;
alter table public.subscriptions     enable row level security;
alter table public.payments          enable row level security;

-- helper: проверяет, что текущий пользователь — тренер клиента (доступ выдан)
create or replace function public.is_coach_of(target uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.coach_clients
    where coach_id = auth.uid() and client_id = target and status = 'accepted'
  );
$$;

-- Универсальные политики «только свои данные» для всех таблиц с user_id.
do $$
declare t text;
begin
  foreach t in array array[
    'goals','meals','meal_items','workouts','workout_exercises',
    'weight_logs','body_measurements','water_logs','progress_photos',
    'ai_reports','reminders','subscriptions','payments'
  ] loop
    execute format('drop policy if exists own_select on public.%I;', t);
    execute format('drop policy if exists own_modify on public.%I;', t);
    -- SELECT: свои строки ИЛИ строки клиента, давшего доступ тренеру
    execute format($f$
      create policy own_select on public.%I for select using (
        user_id = auth.uid() or public.is_coach_of(user_id)
      );$f$, t);
    -- INSERT/UPDATE/DELETE: только свои
    execute format($f$
      create policy own_modify on public.%I for all
        using (user_id = auth.uid())
        with check (user_id = auth.uid());$f$, t);
  end loop;
end $$;

-- profiles: видит свой профиль; тренер видит профили своих клиентов
drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_modify on public.profiles;
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_coach_of(id));
create policy profiles_modify on public.profiles for all
  using (id = auth.uid()) with check (id = auth.uid());

-- challenges: глобальные (user_id is null) видны всем; личные — только владельцу
drop policy if exists challenges_select on public.challenges;
drop policy if exists challenges_modify on public.challenges;
create policy challenges_select on public.challenges for select
  using (user_id is null or user_id = auth.uid());
create policy challenges_modify on public.challenges for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- coach_clients: обе стороны видят связь; создаёт/правит тренер, клиент может принять/отозвать
drop policy if exists cc_select on public.coach_clients;
drop policy if exists cc_insert on public.coach_clients;
drop policy if exists cc_update on public.coach_clients;
create policy cc_select on public.coach_clients for select
  using (coach_id = auth.uid() or client_id = auth.uid());
create policy cc_insert on public.coach_clients for insert
  with check (coach_id = auth.uid());
create policy cc_update on public.coach_clients for update
  using (coach_id = auth.uid() or client_id = auth.uid());

-- ============================================================
--  АВТО-СОЗДАНИЕ ПРОФИЛЯ ПРИ РЕГИСТРАЦИИ
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
--  STORAGE (фото еды и прогресса) — приватные bucket'ы
--  Создаём bucket'ы и политики прямо из SQL. Пользователь работает
--  только со своей папкой <uid>/...  (приватность фото).
-- ============================================================
insert into storage.buckets (id, name, public)
values ('meals', 'meals', false), ('progress', 'progress', false)
on conflict (id) do nothing;

drop policy if exists "own_photos_read"   on storage.objects;
drop policy if exists "own_photos_write"  on storage.objects;
drop policy if exists "own_photos_delete" on storage.objects;

create policy "own_photos_read" on storage.objects for select
  using (bucket_id in ('meals','progress') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own_photos_write" on storage.objects for insert
  with check (bucket_id in ('meals','progress') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own_photos_delete" on storage.objects for delete
  using (bucket_id in ('meals','progress') and (storage.foldername(name))[1] = auth.uid()::text);
