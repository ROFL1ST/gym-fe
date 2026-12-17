import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExerciseVisual } from '../components/ExerciseVisual';
import { ArrowRightIcon, CheckMarkIcon } from '../components/Icons';
import { MuscleMap } from '../components/MuscleMap';
import { useAuth } from '../context/AuthContext';
import type { DailyMealPlan, LocationMode, MealSlot, ProgressSummary, WorkoutScheduleDay } from '../types/app';

function todayIsoWib(): string {
  return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Sarapan',
  lunch: 'Makan Siang',
  dinner: 'Makan Malam',
};

export function DashboardPage() {
  const { api, profile, isDemo } = useAuth();
  const [mealPlan, setMealPlan] = useState<DailyMealPlan | null>(null);
  const [todayWorkout, setTodayWorkout] = useState<WorkoutScheduleDay | null>(null);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [switchingMode, setSwitchingMode] = useState(false);
  const [failedMealImgs, setFailedMealImgs] = useState<Record<string, boolean>>({});

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mealRes, weekRes, progRes] = await Promise.all([
        api.getMeals(),
        api.getWorkoutWeek(),
        api.getProgressSummary(),
      ]);
      setMealPlan(mealRes.meal_plan);
      setSummary(progRes);
      const today = todayIsoWib();
      const match =
        weekRes.days.find((d) => d.date === today) ??
        weekRes.days.find((d) => d.status !== 'rest') ??
        weekRes.days[0] ??
        null;
      setTodayWorkout(match);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan harian.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleMeal = async (slot: MealSlot) => {
    if (!mealPlan) return;
    const nextVal = !mealPlan.meals[slot].is_completed;
    try {
      const res = await api.toggleMeal(mealPlan.id, slot, nextVal);
      setMealPlan(res.meal_plan);
      const prog = await api.getProgressSummary();
      setSummary(prog);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status makan.');
    }
  };

  const handleSwitchMode = async (mode: LocationMode) => {
    if (!todayWorkout || todayWorkout.location_mode === mode) return;
    setSwitchingMode(true);
    try {
      const res = await api.switchWorkoutMode(todayWorkout.id, mode);
      setTodayWorkout(res.day);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengganti mode latihan.');
    } finally {
      setSwitchingMode(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 bg-[#151412] border border-[#2E2920] p-6 flex items-center text-sm text-[#B5AA96]">
          Memuat ringkasan latihan dan menu harian...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="bg-[#151412] border border-[#E0523A] p-6 space-y-4">
        <p className="text-sm text-[#F4EFE2]">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="min-h-[44px] px-4 py-2 bg-[#FFC24A] text-[#0B0B0B] text-sm font-bold"
        >
          Coba Muat Ulang
        </button>
      </div>
    );
  }

  const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner'];
  const caloriesDone = mealPlan
    ? slots.filter((s) => mealPlan.meals[s].is_completed).reduce((sum, s) => sum + mealPlan.meals[s].calories, 0)
    : 0;
  const targetCalories = mealPlan?.target_calories ?? profile?.daily_calorie_target ?? 2000;
  const caloriePct = Math.min(100, Math.round((caloriesDone / Math.max(1, targetCalories)) * 100));

  const nextExercise =
    todayWorkout?.exercises.find((e) => !e.is_completed) ?? todayWorkout?.exercises[0] ?? null;
  const exercisesDoneCount = todayWorkout?.exercises.filter((e) => e.is_completed).length ?? 0;

  return (
    <div className="space-y-6">
      {/* Decision Banner */}
      <section className="surface-amber bg-[#E5A32B] text-[#0B0B0B] p-6 border border-[#6E4A0D]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase leading-none">
            Halo, {profile?.full_name || 'Pengguna'}
          </h1>
          <p className="text-sm text-[#3B2806] font-medium">
            Mode Nutrisi: <strong className="text-[#0B0B0B]">{profile?.nutrition_prediction?.prediction ?? 'Maintenance'}</strong>
            {isDemo ? ' · Data Simulasi Demo' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs font-semibold text-[#3B2806]">Kalori Tercapai Hari Ini</p>
            <p className="font-display text-3xl font-extrabold tabular">
              {caloriesDone} / {targetCalories} kkal
            </p>
            <div className="w-48 h-2 bg-[#6E4A0D]/30 mt-1.5">
              <div className="h-full bg-[#0B0B0B]" style={{ width: `${caloriePct}%` }} />
            </div>
          </div>

          <div className="border-l border-[#6E4A0D]/40 pl-6">
            <p className="text-xs font-semibold text-[#3B2806]">Konsistensi</p>
            <p className="font-display text-3xl font-extrabold tabular">
              {summary?.streak_days ?? 0} Hari
            </p>
          </div>
        </div>
      </section>

      {/* Main Decision Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Today's Workout Focus (Left 7 cols) */}
        <section className="lg:col-span-7 bg-[#151412] border border-[#2E2920] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2E2920] pb-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">
                Latihan Hari Ini
              </h2>
              <p className="text-xs text-[#B5AA96] mt-0.5">
                {todayWorkout ? `${todayWorkout.title} (${todayWorkout.date})` : 'Belum ada jadwal aktif'}
              </p>
            </div>

            {todayWorkout && todayWorkout.status !== 'rest' && (
              <div role="group" aria-label="Pilih lokasi latihan hari ini" className="inline-flex border border-[#2E2920] bg-[#0B0B0B] p-1">
                <button
                  type="button"
                  disabled={switchingMode}
                  onClick={() => handleSwitchMode('home')}
                  aria-pressed={todayWorkout.location_mode === 'home'}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-bold transition-colors ${
                    todayWorkout.location_mode === 'home'
                      ? 'bg-[#FFC24A] text-[#0B0B0B]'
                      : 'text-[#B5AA96] hover:text-[#F4EFE2]'
                  }`}
                >
                  Di Rumah
                </button>
                <button
                  type="button"
                  disabled={switchingMode}
                  onClick={() => handleSwitchMode('gym')}
                  aria-pressed={todayWorkout.location_mode === 'gym'}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-bold transition-colors ${
                    todayWorkout.location_mode === 'gym'
                      ? 'bg-[#FFC24A] text-[#0B0B0B]'
                      : 'text-[#B5AA96] hover:text-[#F4EFE2]'
                  }`}
                >
                  Ke Gym
                </button>
              </div>
            )}
          </div>

          {!todayWorkout ? (
            <div className="py-6 space-y-4">
              <p className="text-sm text-[#B5AA96]">
                Jadwal workout 7 hari belum dibuat. Buat sekarang dari Workout AI agar langsung siap dipakai di rumah atau gym.
              </p>
              <Link
                to="/app/workouts"
                className="min-h-[44px] px-5 py-2.5 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm inline-flex items-center gap-2"
              >
                <span>Buat Jadwal Workout</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          ) : todayWorkout.status === 'rest' ? (
            <div className="py-6 space-y-3">
              <p className="text-lg font-bold text-[#FFC24A]">{todayWorkout.title}</p>
              <p className="text-sm text-[#B5AA96]">
                Hari ini dijadwalkan pemulihan otot. Tetap penuhi target protein dan hidrasi harian.
              </p>
              <Link to="/app/workouts" className="text-sm font-semibold text-[#FFC24A] hover:underline inline-block pt-1">
                Lihat jadwal minggu ini
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-5 bg-[#0B0B0B] border border-[#2E2920] p-4 flex flex-col items-center">
                <MuscleMap activeMuscles={(todayWorkout.focus_muscle || '').split(',')} compact />
                <p className="text-xs text-[#FFC24A] font-semibold mt-2 tabular">
                  {exercisesDoneCount} / {todayWorkout.exercises.length} gerakan selesai
                </p>
              </div>

              <div className="sm:col-span-7 space-y-3">
                {nextExercise && (
                  <>
                    <p className="text-xs font-semibold text-[#B5AA96]">
                      {todayWorkout.status === 'completed' ? 'Sesi selesai' : 'Gerakan berikutnya'}
                    </p>
                    <ExerciseVisual
                      name={nextExercise.name}
                      muscleGroup={nextExercise.muscle_group}
                      target={nextExercise.target}
                      equipment={nextExercise.equipment}
                      size="sm"
                    />
                    <div>
                      <p className="text-base font-bold capitalize text-[#F4EFE2]">{nextExercise.name}</p>
                      <p className="text-xs text-[#FFC24A] tabular mt-0.5">
                        {nextExercise.sets} set x {nextExercise.reps} rep · Istirahat {nextExercise.rest_seconds} dtk
                      </p>
                    </div>
                  </>
                )}

                <Link
                  to="/app/workouts"
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#FFD55A] transition-colors"
                >
                  <span>Buka Semua Gerakan &amp; Timer</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Today's Meals Check-in (Right 5 cols) */}
        <section className="lg:col-span-5 bg-[#151412] border border-[#2E2920] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#2E2920] pb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">Menu Hari Ini</h2>
            <Link to="/app/meals" className="text-xs font-semibold text-[#FFC24A] hover:underline">
              Kelola &amp; Tukar
            </Link>
          </div>

          {!mealPlan ? (
            <div className="py-4 space-y-3">
              <p className="text-sm text-[#B5AA96]">Menu hari ini belum tersedia. Lengkapi profil atau buat rencana makan.</p>
              <Link
                to="/app/meals"
                className="min-h-[44px] px-4 py-2 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm inline-flex items-center"
              >
                Buka Menu Makanan
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#2E2920]">
              {slots.map((slot) => {
                const item = mealPlan.meals[slot];
                const showThumb = Boolean(item.image_url && !failedMealImgs[item.food_id]);
                return (
                  <li key={slot} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {showThumb && (
                        <div className="w-14 h-14 shrink-0 border border-[#2E2920] bg-[#0B0B0B] overflow-hidden">
                          <img
                            src={item.image_url!}
                            alt={item.name}
                            width={56}
                            height={56}
                            loading="lazy"
                            decoding="async"
                            onError={() => setFailedMealImgs((prev) => ({ ...prev, [item.food_id]: true }))}
                            className="w-full h-full object-cover object-center"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#FFC24A]">{SLOT_LABELS[slot]}</p>
                        <p className={`text-sm font-semibold mt-0.5 ${item.is_completed ? 'line-through text-[#B5AA96]' : 'text-[#F4EFE2]'}`}>
                          {item.name}
                        </p>
                        <p className="text-xs text-[#B5AA96] tabular mt-0.5">
                          {item.calories} kkal · P {item.protein_g}g · K {item.carbs_g}g · L {item.fat_g}g
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleMeal(slot)}
                      aria-label={`Tandai ${SLOT_LABELS[slot]} selesai`}
                      aria-pressed={item.is_completed}
                      className={`min-w-[44px] min-h-[44px] shrink-0 flex items-center justify-center border transition-colors ${
                        item.is_completed
                          ? 'bg-[#4CAF72] border-[#4CAF72] text-[#0B0B0B]'
                          : 'bg-[#0B0B0B] border-[#2E2920] text-[#B5AA96] hover:border-[#FFC24A]'
                      }`}
                    >
                      <CheckMarkIcon className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
