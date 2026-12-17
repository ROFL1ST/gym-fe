import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  DIETARY_OPTIONS,
  EQUIPMENT_OPTIONS,
  type ActivityLevel,
  type FitnessGoal,
  type FitnessLevel,
  type Gender,
} from '../types/app';

export function ProfilePage() {
  const { api, profile, setProfileState, isDemo } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [age, setAge] = useState(profile?.age ?? 22);
  const [gender, setGender] = useState<Gender>(profile?.gender ?? 'male');
  const [heightCm, setHeightCm] = useState(profile?.height_cm ?? 170);
  const [weightKg, setWeightKg] = useState(profile?.weight_kg ?? 70);
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>(profile?.fitness_level ?? 'medium');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile?.activity_level ?? 'moderate');
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal>(profile?.fitness_goal ?? 'healthy');
  const [dietary, setDietary] = useState<string[]>(profile?.dietary_preferences ?? ['halal']);
  const [equipments, setEquipments] = useState<string[]>(profile?.home_equipments ?? ['mat']);

  const [saving, setSaving] = useState(false);
  const [warming, setWarming] = useState(false);
  const [warmupStatus, setWarmupStatus] = useState<{ nutrition: boolean; workout: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleItem = (list: string[], item: string, setter: (next: string[]) => void) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      const res = await api.saveProfile({
        full_name: fullName.trim() || 'Pengguna SmartGym',
        age,
        gender,
        weight_kg: weightKg,
        height_cm: heightCm,
        fitness_level: fitnessLevel,
        fitness_goal: fitnessGoal,
        activity_level: activityLevel,
        dietary_preferences: dietary,
        home_equipments: equipments,
      });
      setProfileState(res.profile);
      setNotice(
        res.ai_warning
          ? `Profil disimpan. Catatan: ${res.ai_warning}`
          : 'Profil, target kalori, dan daftar alat rumah berhasil diperbarui.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleWarmup = async () => {
    setWarming(true);
    try {
      const status = await api.warmup();
      setWarmupStatus(status);
    } catch {
      setWarmupStatus({ nutrition: false, workout: false });
    } finally {
      setWarming(false);
    }
  };

  const probs = profile?.nutrition_prediction?.probabilities ?? {};

  return (
    <div className="space-y-6">
      <header className="border-b border-[#2E2920] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase">Profil Tubuh &amp; Alat Rumah</h1>
          <p className="text-sm text-[#B5AA96] mt-1">
            Perubahan alat rumah langsung memengaruhi adaptasi gerakan saat mode Di Rumah aktif.
          </p>
        </div>

        <button
          type="button"
          disabled={warming}
          onClick={handleWarmup}
          className="min-h-[44px] px-4 py-2 bg-[#1E1C19] border border-[#2E2920] text-xs font-bold text-[#FFC24A] hover:border-[#FFC24A] disabled:opacity-60"
        >
          {warming ? 'Membangunkan AI Render...' : isDemo ? 'Cek Status Demo AI' : 'Bangunkan AI Service (Warm-up)'}
        </button>
      </header>

      {warmupStatus && (
        <div role="status" className="p-3.5 bg-[#151412] border border-[#2E2920] text-xs flex flex-wrap gap-4">
          <span>
            Nutrition AI: <strong className={warmupStatus.nutrition ? 'text-[#4CAF72]' : 'text-[#E0523A]'}>{warmupStatus.nutrition ? 'Aktif' : 'Belum merespons'}</strong>
          </span>
          <span>
            Workout AI: <strong className={warmupStatus.workout ? 'text-[#4CAF72]' : 'text-[#E0523A]'}>{warmupStatus.workout ? 'Aktif' : 'Belum merespons'}</strong>
          </span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3.5 bg-[#E0523A]/15 border border-[#E0523A] text-sm text-[#F4EFE2]">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="p-3.5 bg-[#4CAF72]/15 border border-[#4CAF72] text-sm text-[#F4EFE2]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 bg-[#151412] border border-[#2E2920] p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="prof-name" className="block text-sm font-semibold mb-1.5">Nama Lengkap</label>
              <input
                id="prof-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              />
            </div>

            <div>
              <label htmlFor="prof-age" className="block text-sm font-semibold mb-1.5">Umur</label>
              <input
                id="prof-age"
                type="number"
                min={12}
                max={95}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] tabular"
              />
            </div>

            <div>
              <label htmlFor="prof-gender" className="block text-sm font-semibold mb-1.5">Gender</label>
              <select
                id="prof-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="male">Pria</option>
                <option value="female">Wanita</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-height" className="block text-sm font-semibold mb-1.5">Tinggi Badan (cm)</label>
              <input
                id="prof-height"
                type="number"
                step="0.5"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] tabular"
              />
            </div>

            <div>
              <label htmlFor="prof-weight" className="block text-sm font-semibold mb-1.5">Berat Badan (kg)</label>
              <input
                id="prof-weight"
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] tabular"
              />
            </div>

            <div>
              <label htmlFor="prof-level" className="block text-sm font-semibold mb-1.5">Level Latihan</label>
              <select
                id="prof-level"
                value={fitnessLevel}
                onChange={(e) => setFitnessLevel(e.target.value as FitnessLevel)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="easy">Pemula</option>
                <option value="medium">Menengah</option>
                <option value="intermediate">Berpengalaman</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-goal" className="block text-sm font-semibold mb-1.5">Target Program</label>
              <select
                id="prof-goal"
                value={fitnessGoal}
                onChange={(e) => setFitnessGoal(e.target.value as FitnessGoal)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="lose">Defisit / Fat Loss</option>
                <option value="healthy">Maintenance</option>
                <option value="gain">Surplus / Bulking</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-activity" className="block text-sm font-semibold mb-1.5">Aktivitas Harian</label>
              <select
                id="prof-activity"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="sedentary">Banyak Duduk</option>
                <option value="light">Aktivitas Ringan</option>
                <option value="moderate">Aktivitas Sedang</option>
                <option value="active">Aktif</option>
                <option value="very_active">Sangat Aktif</option>
              </select>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Preferensi &amp; Pantangan Makanan</legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DIETARY_OPTIONS.map((opt) => {
                const checked = dietary.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`min-h-[44px] px-3 py-2 border flex items-center gap-2 text-xs font-semibold ${
                      checked
                        ? 'bg-[#FFC24A]/15 border-[#FFC24A] text-[#FFC24A]'
                        : 'bg-[#0B0B0B] border-[#2E2920] text-[#F4EFE2]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(dietary, opt.id, setDietary)}
                      className="accent-[#FFC24A]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Alat Latihan di Rumah</legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {EQUIPMENT_OPTIONS.map((opt) => {
                const checked = equipments.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`min-h-[44px] px-3 py-2 border flex items-center gap-2 text-xs font-semibold ${
                      checked
                        ? 'bg-[#FFC24A]/15 border-[#FFC24A] text-[#FFC24A]'
                        : 'bg-[#0B0B0B] border-[#2E2920] text-[#F4EFE2]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(equipments, opt.id, setEquipments)}
                      className="accent-[#FFC24A]"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[48px] px-5 py-3 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm hover:bg-[#FFD55A] disabled:opacity-60"
          >
            {saving ? 'Menyimpan & Menghitung Ulang...' : 'Simpan Perubahan Profil'}
          </button>
        </form>

        {/* Nutrition AI Readout */}
        <aside className="lg:col-span-4 bg-[#151412] border border-[#2E2920] p-6 space-y-5">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase">Hasil Nutrition AI</h2>
            <p className="text-xs text-[#B5AA96] mt-1">
              Klasifikasi otomatis berdasarkan tinggi, berat, usia, dan gender.
            </p>
          </div>

          <div className="bg-[#0B0B0B] border border-[#2E2920] p-4 space-y-2">
            <p className="text-xs text-[#B5AA96]">Prediksi Aktif</p>
            <p className="font-display text-3xl font-extrabold text-[#FFC24A]">
              {profile?.nutrition_prediction?.prediction ?? 'Maintenance'}
            </p>
            <p className="text-xs text-[#F4EFE2] tabular">
              Target Harian: <strong>{profile?.daily_calorie_target ?? 2000} kkal</strong>
            </p>
            <p className="text-xs text-[#B5AA96] tabular">
              P {profile?.protein_target_g ?? 0}g · K {profile?.carbs_target_g ?? 0}g · L {profile?.fat_target_g ?? 0}g
            </p>
          </div>

          {Object.keys(probs).length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#B5AA96]">Distribusi Probabilitas Model</p>
              {Object.entries(probs).map(([label, prob]) => {
                const pct = Math.round(prob * 100);
                return (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-xs tabular">
                      <span className="text-[#F4EFE2]">{label}</span>
                      <span className="text-[#FFC24A] font-bold">{pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#0B0B0B] border border-[#2E2920]">
                      <div className="h-full bg-[#FFC24A]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
