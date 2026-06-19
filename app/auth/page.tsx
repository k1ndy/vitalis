"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      // Demo mode — no backend configured
      router.push(mode === "signup" ? "/onboarding" : "/dashboard");
      return;
    }
    try {
      if (mode === "signup") {
        const { data: res, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (res.session) {
          router.push("/onboarding");
        } else {
          setNotice("Мы отправили письмо для подтверждения. Подтверди email и войди.");
        }
      } else {
        const { data: res, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const { data: prof } = await supabase
          .from("profiles")
          .select("onboarding_complete")
          .eq("id", res.user.id)
          .maybeSingle();
        router.push(prof?.onboarding_complete ? "/dashboard" : "/onboarding");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось войти");
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    const supabase = createClient();
    if (!supabase) {
      router.push("/onboarding");
      return;
    }
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/dashboard` },
    });
  }

  return (
    <div className="relative z-[2] grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-paper lg:flex">
        <div className="absolute -right-20 top-1/3 h-80 w-80 animate-float rounded-full bg-lime/20 blur-3xl" />
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-700">
          <Icon.logo width={22} height={22} className="text-lime" /> Vitalis
        </Link>
        <div className="relative">
          <h2 className="font-display text-4xl font-800 leading-tight">
            Твой прогресс <br /> под контролем
          </h2>
          <p className="mt-4 max-w-sm text-paper/70">
            Питание, тренировки и вес в одном месте. AI подскажет, что менять, чтобы дойти до цели.
          </p>
          <div className="mt-8 flex gap-3">
            {["🔥 Streak", "🥗 AI-анализ", "🏋️ Тренировки"].map((t) => (
              <span key={t} className="chip bg-paper/10 text-paper">{t}</span>
            ))}
          </div>
        </div>
        <p className="text-xs text-paper/40">Не медицинская консультация. При проблемах со здоровьем обратитесь к врачу.</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-fade-up">
          <Link href="/" className="mb-8 flex items-center gap-2 font-display text-lg font-700 lg:hidden">
            <Icon.logo width={20} height={20} /> Vitalis
          </Link>
          <h1 className="font-display text-3xl font-800">
            {mode === "signin" ? "С возвращением 👋" : "Создай аккаунт"}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {mode === "signin" ? "Войди, чтобы продолжить прогресс." : "Пара минут — и стартовый план готов."}
          </p>

          <button onClick={google} className="btn-ghost mt-6 w-full">
            <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2-1.9 3.3-4.7 3.3-7.9Z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2.1v2.8A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.6-2.8Z"/><path fill="#EA4335" d="M12 4.8c1.6 0 3 .6 4.2 1.7l3.1-3.1A11 11 0 0 0 2.1 7.1l3.6 2.8C6.6 6.8 9.1 4.8 12 4.8Z"/></svg>
            Продолжить с Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold text-ink-muted">
            <div className="h-px flex-1 bg-line" /> или <div className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" required placeholder="you@mail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="label">Пароль</label>
              <input className="input" type="password" required minLength={6} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="text-sm font-semibold text-coral">{error}</p>}
            {notice && <p className="rounded-2xl bg-lime/15 px-4 py-3 text-sm font-semibold text-forest">{notice}</p>}
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? "Минутку…" : mode === "signin" ? "Войти" : "Создать аккаунт"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-muted">
            {mode === "signin" ? "Нет аккаунта? " : "Уже есть аккаунт? "}
            <button
              className="font-700 text-lime-deep hover:underline"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            >
              {mode === "signin" ? "Зарегистрироваться" : "Войти"}
            </button>
          </p>
          <p className="mt-6 text-center text-xs text-ink-muted">
            Без бэкенда форма работает в демо-режиме и ведёт в приложение.
          </p>
        </div>
      </div>
    </div>
  );
}
