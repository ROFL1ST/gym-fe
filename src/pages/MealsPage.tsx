import { useCallback, useEffect, useState } from 'react';
import { CheckMarkIcon, RefreshActionIcon, SwapActionIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import type { DailyMealPlan, MealSlot } from '../types/app';

const SLOT_META: Record<MealSlot, { title: string; window: string }> = {
  breakfast: { title: 'Sarapan', window: 'Pagi (06.30 - 09.00)' },
  lunch: { title: 'Makan Siang', window: 'Siang (12.00 - 14.00)' },
  dinner: { title: 'Makan Malam', window: 'Malam (18.30 - 20.30)' },
};

export function MealsPage() {
  const { api, profile } = useAuth();
  const [plan, setPlan] = useState<DailyMealPlan | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const loadMeals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getMeals();
      setPlan(res.meal_plan);
      setWarnings(res.warnings ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat menu makanan harian.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadMeals();
  }, [loadMeals]);

  const handleRegenerateAll = async () => {
    setBusyAction('all');
    setError(null);
    try {
      const res = await api.generateMeals();
      setPlan(res.meal_plan);
      setWarnings(res.warnings ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyusun ulang menu.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSwapSlot = async (slot: MealSlot) => {
    if (!plan) return;
    setBusyAction(`swap-${slot}`);
    setError(null);
    try {
      const res = await api.swapMeal(plan.id, slot);
      setPlan(res.meal_plan);
      setWarnings(res.warnings ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menukar menu.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleSlot = async (slot: MealSlot) => {
    if (!plan) return;
    const nextVal = !plan.meals[slot].is_completed;
    setBusyAction(`toggle-${slot}`);
    try {
      const res = await api.toggleMeal(plan.id, slot, nextVal);
      setPlan(res.meal_plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status makan.');
    } finally {
      setBusyAction(null);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#151412] border border-[#2E2920] p-6 text-sm text-[#B5AA96]">
        Menyusun rekomendasi Sarapan, Makan Siang, dan Makan Malam Indonesia sesuai target kalorimu...
      </div>
    );
  }

  if (error && !plan) {
    return (
      <div role="alert" className="bg-[#151412] border border-[#E0523A] p-6 space-y-4">
        <p className="text-sm text-[#F4EFE2]">{error}</p>
        <button
          type="button"
          onClick={loadMeals}
          className="min-h-[44px] px-4 py-2 bg-[#FFC24A] text-[#0B0B0B] text-sm font-bold"
        >
          Muat Ulang Menu
        </button>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="bg-[#151412] border border-[#2E2920] p-6 space-y-3">
        <h1 className="font-display text-3xl font-extrabold uppercase">Rekomendasi Menu Harian</h1>
        <p className="text-sm text-[#B5AA96]">
          Menu makanan belum tersedia karena profil tubuh belum dilengkapi.
        </p>
      </div>
    );
  }

  const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner'];
  const totalProtein = slots.reduce((s, k) => s + plan.meals[k].protein_g, 0);
  const totalCarbs = slots.reduce((s, k) => s + plan.meals[k].carbs_g, 0);
  const totalFat = slots.reduce((s, k) => s + plan.meals[k].fat_g, 0);
  const eatenCalories = slots
    .filter((k) => plan.meals[k].is_completed)
    .reduce((s, k) => s + plan.meals[k].calories, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#2E2920] pb-5">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase">Menu Makanan Harian</h1>
          <p className="text-sm text-[#B5AA96] mt-1">
            Mode Nutrition AI: <strong className="text-[#FFC24A]">{plan.nutrition_mode}</strong> · Tanggal{' '}
            <span className="tabular">{plan.plan_date}</span>
          </p>
        </div>

        <button
          type="button"
          disabled={busyAction !== null}
          onClick={handleRegenerateAll}
          className="min-h-[44px] px-4 py-2.5 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#FFD55A] disabled:opacity-60 transition-colors"
        >
          <RefreshActionIcon className="w-4 h-4" />
          <span>{busyAction === 'all' ? 'Menyusun Ulang...' : 'Acak Ulang Menu Hari Ini'}</span>
        </button>
      </header>

      {error && (
        <div role="alert" className="p-3.5 bg-[#E0523A]/15 border border-[#E0523A] text-sm text-[#F4EFE2]">
          {error}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="p-3.5 bg-[#FFC24A]/10 border border-[#FFC24A]/50 text-xs text-[#FFC24A] space-y-1">
          {warnings.map((w) => (
            <p key={w}>{w}</p>
          ))}
        </div>
      )}

      {/* Daily Totals Bar */}
      <section aria-label="Ringkasan kalori dan makro harian" className="bg-[#151412] border border-[#2E2920] grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[#2E2920]">
        <div className="p-4">
          <p className="text-xs text-[#B5AA96]">Terkonsumsi / Target</p>
          <p className="font-display text-2xl font-extrabold tabular text-[#FFC24A] mt-0.5">
            {eatenCalories} / {plan.target_calories} kkal
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-[#B5AA96]">Total Rencana Menu</p>
          <p className="font-display text-2xl font-extrabold tabular mt-0.5">{plan.total_calories} kkal</p>
        </div>
        <div className="p-4">
          <p className="text-xs text-[#B5AA96]">Protein</p>
          <p className="font-display text-2xl font-extrabold tabular mt-0.5">
            {totalProtein}g <span className="text-xs font-normal text-[#B5AA96]">/ {profile?.protein_target_g ?? '-'}g</span>
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-[#B5AA96]">Karbohidrat</p>
          <p className="font-display text-2xl font-extrabold tabular mt-0.5">
            {totalCarbs}g <span className="text-xs font-normal text-[#B5AA96]">/ {profile?.carbs_target_g ?? '-'}g</span>
          </p>
        </div>
        <div className="p-4 col-span-2 lg:col-span-1">
          <p className="text-xs text-[#B5AA96]">Lemak</p>
          <p className="font-display text-2xl font-extrabold tabular mt-0.5">
            {totalFat}g <span className="text-xs font-normal text-[#B5AA96]">/ {profile?.fat_target_g ?? '-'}g</span>
          </p>
        </div>
      </section>

      {/* 3 Meal Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {slots.map((slot) => {
          const item = plan.meals[slot];
          const meta = SLOT_META[slot];
          const isSwapping = busyAction === `swap-${slot}`;
          const imgKey = `${slot}-${item.food_id}`;
          const showPhoto = Boolean(item.image_url && !failedImages[imgKey]);

          return (
            <article
              key={slot}
              className={`bg-[#151412] border flex flex-col justify-between transition-colors ${
                item.is_completed ? 'border-[#4CAF72]/70' : 'border-[#2E2920]'
              }`}
            >
              <div>
                {showPhoto ? (
                  <div className="w-full h-44 bg-[#0B0B0B] border-b border-[#2E2920] overflow-hidden">
                    <img
                      src={item.image_url!}
                      alt={item.name}
                      width={640}
                      height={420}
                      loading="lazy"
                      decoding="async"
                      onError={() => setFailedImages((prev) => ({ ...prev, [imgKey]: true }))}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ) : (
                  <div className="w-full h-24 bg-[#0B0B0B] border-b border-[#2E2920] flex items-center justify-center text-xs text-[#B5AA96]">
                    Foto menu belum tersedia
                  </div>
                )}

                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3 border-b border-[#2E2920] pb-3">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold uppercase text-[#FFC24A]">
                        {meta.title}
                      </h2>
                      <p className="text-xs text-[#B5AA96]">{meta.window}</p>
                    </div>
                    <span className="font-display text-2xl font-extrabold tabular text-[#F4EFE2]">
                      {item.calories} kkal
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#F4EFE2] leading-snug">{item.name}</h3>
                    <p className="text-xs text-[#FFC24A] mt-1">{item.portion_label}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-[#0B0B0B] border border-[#2E2920] p-2.5 text-center tabular">
                    <div>
                      <p className="text-[11px] text-[#B5AA96]">Protein</p>
                      <p className="text-sm font-bold text-[#F4EFE2]">{item.protein_g}g</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#B5AA96]">Karbo</p>
                      <p className="text-sm font-bold text-[#F4EFE2]">{item.carbs_g}g</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#B5AA96]">Lemak</p>
                      <p className="text-sm font-bold text-[#F4EFE2]">{item.fat_g}g</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#B5AA96]">Bahan utama:</p>
                    <p className="text-xs text-[#F4EFE2] leading-relaxed">
                      {item.ingredients.join(', ')}
                    </p>
                  </div>

                  <p className="text-xs text-[#B5AA96] leading-relaxed border-t border-[#2E2920] pt-3">
                    {item.prep_note}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleToggleSlot(slot)}
                  aria-pressed={item.is_completed}
                  className={`flex-1 min-h-[44px] px-3 py-2 text-xs font-bold border inline-flex items-center justify-center gap-2 transition-colors ${
                    item.is_completed
                      ? 'bg-[#4CAF72] border-[#4CAF72] text-[#0B0B0B]'
                      : 'bg-[#0B0B0B] border-[#2E2920] text-[#F4EFE2] hover:border-[#FFC24A]'
                  }`}
                >
                  <CheckMarkIcon className="w-4 h-4" />
                  <span>{item.is_completed ? 'Sudah Dimakan' : 'Tandai Selesai'}</span>
                </button>

                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleSwapSlot(slot)}
                  className="min-h-[44px] px-3.5 py-2 text-xs font-bold bg-[#1E1C19] border border-[#2E2920] text-[#FFC24A] hover:border-[#FFC24A] inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <SwapActionIcon className="w-4 h-4" />
                  <span>{isSwapping ? 'Menukar...' : 'Tukar'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
