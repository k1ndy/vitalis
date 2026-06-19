export type Goal = "lose" | "gain" | "maintain";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "high" | "athlete";
export type Experience = "beginner" | "intermediate" | "advanced";
export type Sex = "male" | "female";
export type AccountType = "user" | "coach";
export type Plan = "free" | "premium" | "coach";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack" | "drink";
export type WorkoutType =
  | "gym"
  | "run"
  | "walk"
  | "boxing"
  | "football"
  | "home"
  | "cardio"
  | "strength";

export interface Profile {
  id: string;
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  startWeight: number;
  currentWeight: number;
  targetWeight: number;
  goal: Goal;
  activity: ActivityLevel;
  experience: Experience;
  trainingDaysPerWeek: number;
  dietStyle: string;
  restrictions: string;
  remindersEnabled: boolean;
  accountType: AccountType;
  plan: Plan;
  onboardingComplete?: boolean;
  createdAt: string;
}

export interface MacroTarget {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  water: number; // ml
}

export interface MealItem {
  name: string;
  grams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface Meal {
  id: string;
  date: string; // yyyy-mm-dd
  type: MealType;
  items: MealItem[];
  photoUrl?: string;
  note?: string;
}

export interface WorkoutExercise {
  name: string;
  sets?: number;
  reps?: number;
  weight?: number;
}

export interface Workout {
  id: string;
  date: string;
  type: WorkoutType;
  title: string;
  durationMin: number;
  intensity: "low" | "medium" | "high";
  caloriesBurned: number;
  exercises: WorkoutExercise[];
}

export interface WeightLog {
  id: string;
  date: string;
  weight: number;
  waist?: number;
  chest?: number;
  hips?: number;
  arm?: number;
  feeling?: 1 | 2 | 3 | 4 | 5;
}

export interface WaterLog {
  date: string;
  ml: number;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  url: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  goal: number;
  progress: number;
  unit: string;
  icon: string;
  active: boolean;
}

export interface AppData {
  profile: Profile;
  target: MacroTarget;
  meals: Meal[];
  workouts: Workout[];
  weights: WeightLog[];
  water: WaterLog[];
  photos: ProgressPhoto[];
  challenges: Challenge[];
}
