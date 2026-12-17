export type Gender = 'male' | 'female';
export type FitnessLevel = 'easy' | 'medium' | 'intermediate';
export type FitnessGoal = 'gain' | 'lose' | 'healthy';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type LocationMode = 'home' | 'gym';
export type MealSlot = 'breakfast' | 'lunch' | 'dinner';

export interface NutritionPrediction {
  prediction: string;
  class_index: number;
  probabilities: Record<string, number>;
  warnings: string[];
  source?: 'live' | 'fallback';
}

export interface UserProfile {
  user_id: string;
  full_name: string;
  age: number;
  gender: Gender;
  weight_kg: number;
  height_cm: number;
  fitness_level: FitnessLevel;
  fitness_goal: FitnessGoal;
  activity_level: ActivityLevel;
  dietary_preferences: string[];
  home_equipments: string[];
  nutrition_prediction: NutritionPrediction | null;
  daily_calorie_target: number;
  protein_target_g: number;
  carbs_target_g: number;
  fat_target_g: number;
  updated_at?: string;
}

export interface MealPlanItem {
  food_id: string;
  name: string;
  portion_label: string;
  multiplier: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  ingredients: string[];
  prep_note: string;
  image_url?: string | null;
  is_completed: boolean;
}

export interface DailyMeals {
  breakfast: MealPlanItem;
  lunch: MealPlanItem;
  dinner: MealPlanItem;
}

export interface DailyMealPlan {
  id: string;
  user_id: string;
  plan_date: string;
  nutrition_mode: string;
  target_calories: number;
  total_calories: number;
  meals: DailyMeals;
}

export interface WorkoutDayExercise {
  name: string;
  target: string;
  muscle_group: string;
  equipment: string;
  sets: number;
  reps: number;
  rest_seconds: number;
  progression_note: string;
  is_completed: boolean;
  adapted_from?: string;
  actual_weight_kg?: number | null;
}

export interface WorkoutScheduleDay {
  id: string;
  week_start: string;
  date: string;
  title: string;
  focus_muscle: string | null;
  status: 'pending' | 'completed' | 'rest';
  location_mode: LocationMode;
  raw_exercises: Omit<WorkoutDayExercise, 'is_completed' | 'adapted_from' | 'actual_weight_kg'>[];
  exercises: WorkoutDayExercise[];
}

export interface AdherenceDay {
  date: string;
  meals_completed: number;
  meals_total: number;
  calories_completed: number;
  target_calories: number;
  workout_status: string | null;
  exercises_completed: number;
  exercises_total: number;
}

export interface WeightLog {
  id?: string;
  logged_date: string;
  weight_kg: number;
}

export interface ProgressSummary {
  today: AdherenceDay;
  streak_days: number;
  adherence_7d: AdherenceDay[];
  weight_logs: WeightLog[];
}

export const EQUIPMENT_OPTIONS = [
  { id: 'dumbbell', label: 'Dumbbell' },
  { id: 'resistance_band', label: 'Resistance Band' },
  { id: 'pull_up_bar', label: 'Pull-up Bar' },
  { id: 'kettlebell', label: 'Kettlebell' },
  { id: 'mat', label: 'Matras' },
  { id: 'bench', label: 'Bench Lipat' },
] as const;

export const DIETARY_OPTIONS = [
  { id: 'halal', label: 'Halal' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'no_seafood', label: 'Tanpa Seafood' },
  { id: 'no_nuts', label: 'Tanpa Kacang' },
  { id: 'no_dairy', label: 'Tanpa Susu' },
  { id: 'low_carb', label: 'Rendah Karbohidrat' },
] as const;
