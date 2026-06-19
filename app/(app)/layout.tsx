"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { StoreProvider, useStore } from "@/lib/store";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/icons";

function FullLoader() {
  return (
    <div className="relative z-[2] grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-3 animate-fade-up">
        <span className="grid h-12 w-12 animate-float place-items-center rounded-2xl bg-ink text-lime">
          <Icon.logo width={24} height={24} />
        </span>
        <p className="text-sm font-semibold text-ink-muted">Загружаем твой прогресс…</p>
      </div>
    </div>
  );
}

function Gate({ children }: { children: React.ReactNode }) {
  const { ready, online, data, error } = useStore();
  const router = useRouter();

  // В онлайн-режиме профиль из БД — источник правды: не прошёл онбординг → на онбординг.
  useEffect(() => {
    if (ready && online && data.profile.onboardingComplete === false) {
      router.replace("/onboarding");
    }
  }, [ready, online, data.profile.onboardingComplete, router]);

  const needsOnboarding = online && data.profile.onboardingComplete === false;
  if (!ready || needsOnboarding) return <FullLoader />;

  return (
    <AppShell>
      {error && (
        <div className="mb-4 rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-sm font-semibold text-coral">
          {error}
        </div>
      )}
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <Gate>{children}</Gate>
    </StoreProvider>
  );
}
