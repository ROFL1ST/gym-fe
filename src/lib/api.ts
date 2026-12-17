import type {
  ActivityLevel,
  DailyMealPlan,
  FitnessGoal,
  FitnessLevel,
  Gender,
  LocationMode,
  MealSlot,
  ProgressSummary,
  UserProfile,
  WeightLog,
  WorkoutScheduleDay,
} from '../types/app';
import { demoStore } from './demoStore';
import { supabase } from './supabase';

const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000').replace(/\/+$/, '');

export interface ProfilePayload {
  full_name: string;
  age: number;
  gender: Gender;
  weight_kg: number;
  height_cm: number;
  fitness_level: FitnessLevel;
  fitness_goal?: FitnessGoal;
  activity_level: ActivityLevel;
  dietary_preferences: string[];
  home_equipments: string[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  const token = session?.access_token;

  if (!token) {
    throw new Error('Sesi masuk tidak ditemukan. Silakan masuk ulang.');
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init?.headers || {}),
      },
    });
  } catch {
    throw new Error('Backend server belum terjangkau. Pastikan server BE berjalan.');
  }

  const body = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(body.error || `Permintaan gagal (${response.status}).`);
  }
  return body;
}

export function createApiClient(isDemo: boolean) {
  return {
    async warmup(): Promise<{ nutrition: boolean; workout: boolean }> {
      if (isDemo) return { nutrition: true, workout: true };
      const res = await fetch(`${API_URL}/api/warmup`, { method: 'POST' });
      const data = (await res.json()) as { status: { nutrition: boolean; workout: boolean } };
      return data.status;
    },

    async getProfile(): Promise<UserProfile | null> {
      if (isDemo) return demoStore.getProfile();
      const data = await request<{ profile: UserProfile | null }>('/api/profile');
      return data.profile;
    },

    async saveProfile(payload: ProfilePayload): Promise<{ profile: UserProfile; ai_warning?: string | null }> {
      if (isDemo) return { profile: demoStore.saveProfile(payload), ai_warning: null };
      return request<{ profile: UserProfile; ai_warning?: string | null }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    },

    async getMeals(date?: string): Promise<{ meal_plan: DailyMealPlan | null; warnings?: string[] }> {
      if (isDemo) return { meal_plan: demoStore.getMeals(date), warnings: [] };
      const q = date ? `?date=${encodeURIComponent(date)}` : '';
      return request<{ meal_plan: DailyMealPlan | null; warnings?: string[] }>(`/api/meals${q}`);
    },

    async generateMeals(date?: string): Promise<{ meal_plan: DailyMealPlan; warnings?: string[] }> {
      if (isDemo) return { meal_plan: demoStore.generateMeals(date), warnings: [] };
      return request<{ meal_plan: DailyMealPlan; warnings?: string[] }>('/api/meals/generate', {
        method: 'POST',
        body: JSON.stringify({ date }),
      });
    },

    async swapMeal(planId: string, slot: MealSlot): Promise<{ meal_plan: DailyMealPlan; warnings?: string[] }> {
      if (isDemo) return { meal_plan: demoStore.swapMealSlot(planId, slot), warnings: [] };
      return request<{ meal_plan: DailyMealPlan; warnings?: string[] }>(`/api/meals/${planId}/swap`, {
        method: 'PATCH',
        body: JSON.stringify({ slot }),
      });
    },

    async toggleMeal(planId: string, slot: MealSlot, isCompleted: boolean): Promise<{ meal_plan: DailyMealPlan }> {
      if (isDemo) return { meal_plan: demoStore.toggleMealSlot(planId, slot, isCompleted) };
      return request<{ meal_plan: DailyMealPlan }>(`/api/meals/${planId}/toggle`, {
        method: 'PATCH',
        body: JSON.stringify({ slot, is_completed: isCompleted }),
      });
    },

    async getWorkoutWeek(): Promise<{ week_start: string | null; days: WorkoutScheduleDay[] }> {
      if (isDemo) return demoStore.getWorkoutWeek();
      return request<{ week_start: string | null; days: WorkoutScheduleDay[] }>('/api/workouts/week');
    },

    async generateWorkoutWeek(
      locationMode: LocationMode,
    ): Promise<{ week_start: string; days: WorkoutScheduleDay[]; ai_source?: 'live' | 'fallback'; ai_warning?: string | null }> {
      if (isDemo) return { ...demoStore.generateWorkoutWeek(locationMode), ai_source: 'live', ai_warning: null };
      return request<{ week_start: string; days: WorkoutScheduleDay[]; ai_source?: 'live' | 'fallback'; ai_warning?: string | null }>('/api/workouts/generate', {
        method: 'POST',
        body: JSON.stringify({ location_mode: locationMode }),
      });
    },

    async switchWorkoutMode(dayId: string, locationMode: LocationMode): Promise<{ day: WorkoutScheduleDay }> {
      if (isDemo) return { day: demoStore.switchDayMode(dayId, locationMode) };
      return request<{ day: WorkoutScheduleDay }>(`/api/workouts/day/${dayId}/mode`, {
        method: 'PATCH',
        body: JSON.stringify({ location_mode: locationMode }),
      });
    },

    async toggleExercise(dayId: string, exerciseIndex: number, isCompleted: boolean): Promise<{ day: WorkoutScheduleDay }> {
      if (isDemo) return { day: demoStore.toggleExercise(dayId, exerciseIndex, isCompleted) };
      return request<{ day: WorkoutScheduleDay }>(`/api/workouts/day/${dayId}/toggle-exercise`, {
        method: 'PATCH',
        body: JSON.stringify({ exercise_index: exerciseIndex, is_completed: isCompleted }),
      });
    },

    async logExerciseWeight(
      dayId: string,
      exerciseIndex: number,
      actualWeightKg: number | null,
    ): Promise<{ day: WorkoutScheduleDay }> {
      if (isDemo) return { day: demoStore.logExerciseWeight(dayId, exerciseIndex, actualWeightKg) };
      return request<{ day: WorkoutScheduleDay }>(`/api/workouts/day/${dayId}/exercise-weight`, {
        method: 'PATCH',
        body: JSON.stringify({ exercise_index: exerciseIndex, actual_weight_kg: actualWeightKg }),
      });
    },

    async completeWorkoutDay(dayId: string): Promise<{ day: WorkoutScheduleDay }> {
      if (isDemo) return { day: demoStore.completeWorkoutDay(dayId) };
      return request<{ day: WorkoutScheduleDay }>(`/api/workouts/day/${dayId}/complete`, {
        method: 'POST',
      });
    },

    async getProgressSummary(): Promise<ProgressSummary> {
      if (isDemo) return demoStore.getProgressSummary();
      return request<ProgressSummary>('/api/progress/summary');
    },

    async logWeight(weightKg: number): Promise<{ weight_log: WeightLog }> {
      if (isDemo) return { weight_log: demoStore.logWeight(weightKg) };
      return request<{ weight_log: WeightLog }>('/api/progress/weight', {
        method: 'POST',
        body: JSON.stringify({ weight_kg: weightKg }),
      });
    },
  };
}
