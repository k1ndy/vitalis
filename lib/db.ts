import type { SupabaseClient } from "@supabase/supabase-js";
import { buildTarget } from "./calculations";
import { demoChallenges } from "./demo-data";
import type {
  AppData,
  Challenge,
  MacroTarget,
  Meal,
  Profile,
  ProgressPhoto,
  WaterLog,
  WeightLog,
  Workout,
} from "./types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type SB = SupabaseClient;
type Row = Record<string, any>;

const SIGNED_TTL = 60 * 60; // 1 час

// ---------- PROFILE MAPPING ----------
export function profileFromRow(r: Row, fallbackId: string): Profile {
  return {
    id: r.id ?? fallbackId,
    name: r.name ?? "Гость",
    sex: r.sex ?? "male",
    age: r.age ?? 28,
    heightCm: Number(r.height_cm ?? 175),
    startWeight: Number(r.start_weight ?? r.current_weight ?? 80),
    currentWeight: Number(r.current_weight ?? 80),
    targetWeight: Number(r.target_weight ?? 75),
    goal: r.goal ?? "maintain",
    activity: r.activity ?? "moderate",
    experience: r.experience ?? "beginner",
    trainingDaysPerWeek: r.training_days ?? 3,
    dietStyle: r.diet_style ?? "Обычное питание",
    restrictions: r.restrictions ?? "",
    remindersEnabled: r.reminders_on ?? true,
    accountType: r.account_type ?? "user",
    plan: r.plan ?? "free",
    onboardingComplete: r.onboarding_complete ?? false,
    createdAt: r.created_at ?? new Date().toISOString(),
  };
}

function profileToRow(p: Partial<Profile>): Row {
  const r: Row = {};
  const map: [keyof Profile, string][] = [
    ["name", "name"], ["sex", "sex"], ["age", "age"], ["heightCm", "height_cm"],
    ["startWeight", "start_weight"], ["currentWeight", "current_weight"],
    ["targetWeight", "target_weight"], ["goal", "goal"], ["activity", "activity"],
    ["experience", "experience"], ["trainingDaysPerWeek", "training_days"],
    ["dietStyle", "diet_style"], ["restrictions", "restrictions"],
    ["remindersEnabled", "reminders_on"], ["accountType", "account_type"],
    ["plan", "plan"], ["onboardingComplete", "onboarding_complete"],
  ];
  for (const [k, col] of map) if (p[k] !== undefined) r[col] = p[k];
  r.updated_at = new Date().toISOString();
  return r;
}

// ---------- LOAD EVERYTHING ----------
export async function loadAppData(sb: SB, userId: string): Promise<AppData> {
  const [pf, gl, ml, mi, wo, ex, wl, bm, wa, ph, ch] = await Promise.all([
    sb.from("profiles").select("*").eq("id", userId).maybeSingle(),
    sb.from("goals").select("*").eq("user_id", userId).eq("active", true).order("created_at", { ascending: false }).limit(1),
    sb.from("meals").select("*").eq("user_id", userId).order("date", { ascending: false }),
    sb.from("meal_items").select("*").eq("user_id", userId),
    sb.from("workouts").select("*").eq("user_id", userId).order("date", { ascending: false }),
    sb.from("workout_exercises").select("*").eq("user_id", userId),
    sb.from("weight_logs").select("*").eq("user_id", userId).order("date", { ascending: true }),
    sb.from("body_measurements").select("*").eq("user_id", userId),
    sb.from("water_logs").select("*").eq("user_id", userId),
    sb.from("progress_photos").select("*").eq("user_id", userId).order("date", { ascending: false }),
    sb.from("challenges").select("*").or(`user_id.eq.${userId},user_id.is.null`),
  ]);

  const profile = profileFromRow(pf.data ?? {}, userId);

  const itemsByMeal = new Map<string, Row[]>();
  for (const it of mi.data ?? []) {
    const arr = itemsByMeal.get(it.meal_id) ?? [];
    arr.push(it);
    itemsByMeal.set(it.meal_id, arr);
  }
  const meals: Meal[] = (ml.data ?? []).map((m: Row) => ({
    id: m.id,
    date: m.date,
    type: m.type,
    photoUrl: m.photo_url ?? undefined,
    note: m.note ?? undefined,
    items: (itemsByMeal.get(m.id) ?? []).map((it) => ({
      name: it.name, grams: Number(it.grams), calories: Number(it.calories),
      protein: Number(it.protein), fat: Number(it.fat), carbs: Number(it.carbs),
    })),
  }));

  const exByWorkout = new Map<string, Row[]>();
  for (const e of ex.data ?? []) {
    const arr = exByWorkout.get(e.workout_id) ?? [];
    arr.push(e);
    exByWorkout.set(e.workout_id, arr);
  }
  const workouts: Workout[] = (wo.data ?? []).map((w: Row) => ({
    id: w.id, date: w.date, type: w.type, title: w.title ?? "",
    durationMin: w.duration_min, intensity: w.intensity, caloriesBurned: w.calories_burned,
    exercises: (exByWorkout.get(w.id) ?? []).map((e) => ({
      name: e.name, sets: e.sets ?? undefined, reps: e.reps ?? undefined,
      weight: e.weight != null ? Number(e.weight) : undefined,
    })),
  }));

  const measByDate = new Map<string, Row>();
  for (const m of bm.data ?? []) measByDate.set(m.date, m);
  const weights: WeightLog[] = (wl.data ?? []).map((w: Row) => {
    const m = measByDate.get(w.date);
    return {
      id: w.id, date: w.date, weight: Number(w.weight), feeling: w.feeling ?? undefined,
      waist: m?.waist != null ? Number(m.waist) : undefined,
      chest: m?.chest != null ? Number(m.chest) : undefined,
      hips: m?.hips != null ? Number(m.hips) : undefined,
      arm: m?.arm != null ? Number(m.arm) : undefined,
    };
  });

  const water: WaterLog[] = (wa.data ?? []).map((w: Row) => ({ date: w.date, ml: w.ml }));

  let photos: ProgressPhoto[] = [];
  const photoRows = ph.data ?? [];
  if (photoRows.length) {
    const paths = photoRows.map((p: Row) => p.storage_path);
    const { data: signed } = await sb.storage.from("progress").createSignedUrls(paths, SIGNED_TTL);
    photos = photoRows.map((p: Row, i: number) => ({
      id: p.id, date: p.date, url: signed?.[i]?.signedUrl ?? "",
    }));
  }

  const challRows = ch.data ?? [];
  const challenges: Challenge[] = challRows.length
    ? challRows.map((c: Row) => ({
        id: c.id, title: c.title, description: c.description ?? "",
        goal: c.goal, progress: c.progress, unit: c.unit ?? "", icon: c.icon ?? "🏆", active: c.active,
      }))
    : demoChallenges;

  const g = gl.data?.[0];
  const target: MacroTarget = g
    ? { calories: g.calories, protein: g.protein, fat: g.fat, carbs: g.carbs, water: g.water_ml }
    : buildTarget(profile);

  return { profile, target, meals, workouts, weights, water, photos, challenges };
}

// ---------- MUTATIONS ----------
export async function dbAddMeal(sb: SB, userId: string, m: Omit<Meal, "id">): Promise<Meal> {
  const { data: meal, error } = await sb
    .from("meals")
    .insert({ user_id: userId, date: m.date, type: m.type, photo_url: m.photoUrl, note: m.note })
    .select()
    .single();
  if (error) throw error;
  if (m.items.length) {
    const rows = m.items.map((it) => ({
      meal_id: meal.id, user_id: userId, name: it.name, grams: it.grams,
      calories: it.calories, protein: it.protein, fat: it.fat, carbs: it.carbs,
    }));
    const { error: e2 } = await sb.from("meal_items").insert(rows);
    if (e2) throw e2;
  }
  return { ...m, id: meal.id };
}

export async function dbRemoveMeal(sb: SB, id: string) {
  const { error } = await sb.from("meals").delete().eq("id", id);
  if (error) throw error;
}

export async function dbAddWorkout(sb: SB, userId: string, w: Omit<Workout, "id">): Promise<Workout> {
  const { data: workout, error } = await sb
    .from("workouts")
    .insert({
      user_id: userId, date: w.date, type: w.type, title: w.title,
      duration_min: w.durationMin, intensity: w.intensity, calories_burned: w.caloriesBurned,
    })
    .select()
    .single();
  if (error) throw error;
  if (w.exercises.length) {
    const rows = w.exercises.map((e) => ({
      workout_id: workout.id, user_id: userId, name: e.name, sets: e.sets, reps: e.reps, weight: e.weight,
    }));
    const { error: e2 } = await sb.from("workout_exercises").insert(rows);
    if (e2) throw e2;
  }
  return { ...w, id: workout.id };
}

export async function dbRemoveWorkout(sb: SB, id: string) {
  const { error } = await sb.from("workouts").delete().eq("id", id);
  if (error) throw error;
}

export async function dbAddWeight(sb: SB, userId: string, w: Omit<WeightLog, "id">): Promise<WeightLog> {
  const { data: row, error } = await sb
    .from("weight_logs")
    .upsert({ user_id: userId, date: w.date, weight: w.weight, feeling: w.feeling }, { onConflict: "user_id,date" })
    .select()
    .single();
  if (error) throw error;
  if (w.waist != null || w.chest != null || w.hips != null || w.arm != null) {
    await sb
      .from("body_measurements")
      .upsert({ user_id: userId, date: w.date, waist: w.waist, chest: w.chest, hips: w.hips, arm: w.arm }, { onConflict: "user_id,date" });
  }
  await sb.from("profiles").update({ current_weight: w.weight, updated_at: new Date().toISOString() }).eq("id", userId);
  return { ...w, id: row.id };
}

export async function dbAddWater(sb: SB, userId: string, date: string, ml: number): Promise<number> {
  const { data: existing } = await sb.from("water_logs").select("ml").eq("user_id", userId).eq("date", date).maybeSingle();
  const total = (existing?.ml ?? 0) + ml;
  const { error } = await sb.from("water_logs").upsert({ user_id: userId, date, ml: total }, { onConflict: "user_id,date" });
  if (error) throw error;
  return total;
}

export async function dbAddPhoto(sb: SB, userId: string, file: File, date: string): Promise<ProgressPhoto> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await sb.storage.from("progress").upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data: row, error: e2 } = await sb
    .from("progress_photos")
    .insert({ user_id: userId, date, storage_path: path })
    .select()
    .single();
  if (e2) throw e2;
  const { data: signed } = await sb.storage.from("progress").createSignedUrl(path, SIGNED_TTL);
  return { id: row.id, date, url: signed?.signedUrl ?? "" };
}

export async function dbUpdateProfile(
  sb: SB,
  userId: string,
  patch: Partial<Profile>,
  target?: MacroTarget,
  goal?: Profile["goal"],
  targetWeight?: number
): Promise<void> {
  const { error } = await sb.from("profiles").upsert({ id: userId, ...profileToRow(patch) }, { onConflict: "id" });
  if (error) throw error;
  if (target) {
    await sb.from("goals").update({ active: false }).eq("user_id", userId).eq("active", true);
    await sb.from("goals").insert({
      user_id: userId, goal: goal ?? "maintain", target_weight: targetWeight,
      calories: target.calories, protein: target.protein, fat: target.fat, carbs: target.carbs,
      water_ml: target.water, active: true,
    });
  }
}
