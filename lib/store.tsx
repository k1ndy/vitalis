"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buildTarget } from "./calculations";
import { buildDemoData } from "./demo-data";
import { createClient } from "./supabase/client";
import {
  dbAddMeal,
  dbAddPhoto,
  dbAddWater,
  dbAddWeight,
  dbAddWorkout,
  dbRemoveMeal,
  dbRemoveWorkout,
  dbUpdateProfile,
  loadAppData,
} from "./db";
import type { AppData, Meal, Profile, Workout, WeightLog } from "./types";

const KEY = "vitalis:data:v1";
const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);

interface StoreCtx {
  data: AppData;
  ready: boolean;
  /** true, когда данные синхронизируются с Supabase (а не demo/localStorage) */
  online: boolean;
  error: string | null;
  addMeal: (m: Omit<Meal, "id">) => Promise<void>;
  removeMeal: (id: string) => Promise<void>;
  addWorkout: (w: Omit<Workout, "id">) => Promise<void>;
  removeWorkout: (id: string) => Promise<void>;
  addWeight: (w: Omit<WeightLog, "id">) => Promise<void>;
  addWater: (ml: number) => Promise<void>;
  addPhoto: (file: File) => Promise<void>;
  updateProfile: (p: Partial<Profile>) => Promise<void>;
  signOut: () => Promise<void>;
  reset: () => Promise<void>;
}

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const online = !!supabase;

  const [data, setData] = useState<AppData>(() => buildDemoData());
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);

  // initial load
  useEffect(() => {
    let active = true;
    (async () => {
      if (online && supabase) {
        try {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            userIdRef.current = user.id;
            const loaded = await loadAppData(supabase, user.id);
            if (active) setData(loaded);
          }
        } catch (e) {
          console.error("Vitalis: не удалось загрузить данные из Supabase", e);
          if (active) setError("Не удалось загрузить данные. Проверь схему БД (supabase/schema.sql).");
        }
      } else {
        try {
          const raw = localStorage.getItem(KEY);
          if (raw && active) setData(JSON.parse(raw));
        } catch {
          /* ignore */
        }
      }
      if (active) setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [online, supabase]);

  // persist demo mode to localStorage
  useEffect(() => {
    if (ready && !online) localStorage.setItem(KEY, JSON.stringify(data));
  }, [data, ready, online]);

  const api = useMemo<StoreCtx>(() => {
    const sb = supabase;
    const guard = async (fn: () => Promise<void>) => {
      try {
        await fn();
      } catch (e) {
        console.error("Vitalis:", e);
        setError(e instanceof Error ? e.message : "Ошибка сохранения");
      }
    };

    return {
      data,
      ready,
      online,
      error,

      addMeal: (m) =>
        guard(async () => {
          if (online && sb && userIdRef.current) {
            const saved = await dbAddMeal(sb, userIdRef.current, m);
            setData((d) => ({ ...d, meals: [saved, ...d.meals] }));
          } else {
            setData((d) => ({ ...d, meals: [{ ...m, id: uid() }, ...d.meals] }));
          }
        }),

      removeMeal: (id) =>
        guard(async () => {
          if (online && sb) await dbRemoveMeal(sb, id);
          setData((d) => ({ ...d, meals: d.meals.filter((x) => x.id !== id) }));
        }),

      addWorkout: (w) =>
        guard(async () => {
          if (online && sb && userIdRef.current) {
            const saved = await dbAddWorkout(sb, userIdRef.current, w);
            setData((d) => ({ ...d, workouts: [saved, ...d.workouts] }));
          } else {
            setData((d) => ({ ...d, workouts: [{ ...w, id: uid() }, ...d.workouts] }));
          }
        }),

      removeWorkout: (id) =>
        guard(async () => {
          if (online && sb) await dbRemoveWorkout(sb, id);
          setData((d) => ({ ...d, workouts: d.workouts.filter((x) => x.id !== id) }));
        }),

      addWeight: (w) =>
        guard(async () => {
          let saved: WeightLog = { ...w, id: uid() };
          if (online && sb && userIdRef.current) {
            saved = await dbAddWeight(sb, userIdRef.current, w);
          }
          setData((d) => ({
            ...d,
            weights: [...d.weights.filter((x) => x.date !== w.date), saved].sort((a, b) => a.date.localeCompare(b.date)),
            profile: { ...d.profile, currentWeight: w.weight },
          }));
        }),

      addWater: (ml) =>
        guard(async () => {
          const t = today();
          let total = ml;
          if (online && sb && userIdRef.current) {
            total = await dbAddWater(sb, userIdRef.current, t, ml);
          } else {
            const existing = data.water.find((w) => w.date === t);
            total = (existing?.ml ?? 0) + ml;
          }
          setData((d) => {
            const has = d.water.find((w) => w.date === t);
            const water = has
              ? d.water.map((w) => (w.date === t ? { ...w, ml: total } : w))
              : [...d.water, { date: t, ml: total }];
            return { ...d, water };
          });
        }),

      addPhoto: (file) =>
        guard(async () => {
          const t = today();
          if (online && sb && userIdRef.current) {
            const saved = await dbAddPhoto(sb, userIdRef.current, file, t);
            setData((d) => ({ ...d, photos: [saved, ...d.photos] }));
          } else {
            const url = URL.createObjectURL(file);
            setData((d) => ({ ...d, photos: [{ id: uid(), date: t, url }, ...d.photos] }));
          }
        }),

      updateProfile: (p) =>
        guard(async () => {
          const profile = { ...data.profile, ...p };
          const target = buildTarget(profile);
          setData((d) => ({ ...d, profile, target }));
          if (online && sb && userIdRef.current) {
            await dbUpdateProfile(sb, userIdRef.current, p, target, profile.goal, profile.targetWeight);
          }
        }),

      signOut: async () => {
        if (online && sb) await sb.auth.signOut();
        else localStorage.removeItem(KEY);
      },

      reset: async () => {
        if (online && sb && userIdRef.current) {
          const loaded = await loadAppData(sb, userIdRef.current);
          setData(loaded);
        } else {
          setData(buildDemoData());
        }
      },
    };
  }, [data, ready, online, error, supabase]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
