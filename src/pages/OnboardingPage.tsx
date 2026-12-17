import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  DIETARY_OPTIONS,
  EQUIPMENT_OPTIONS,
  type ActivityLevel,
  type FitnessGoal,
  type FitnessLevel,
  type Gender,
} from '../types/app';

export function OnboardingPage() {
  const { api, setProfileState } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState(21);
  const [gender, setGender] = useState<Gender>('male');
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(70);
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>('medium');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [goalMode, setGoalMode] = useState<'auto' | FitnessGoal>('auto');
  const [dietary, setDietary] = useState<string[]>(['halal']);
  const [equipments, setEquipments] = useState<string[]>(['mat']);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (list: string[], item: string, setter: (next: string[]) => void) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim()) {
      setError('Nama lengkap wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.saveProfile({
        full_name: fullName.trim(),
        age,
        gender,
        weight_kg: weightKg,
        height_cm: heightCm,
        fitness_level: fitnessLevel,
        fitness_goal: goalMode === 'auto' ? undefined : goalMode,
        activity_level: activityLevel,
        dietary_preferences: dietary,
        home_equipments: equipments,
      });
      setProfileState(res.profile);
      navigate('/app');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan profil tubuh.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4EFE2] py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-[#151412] border border-[#2E2920] p-6 sm:p-8">
        <div className="border-b border-[#2E2920] pb-5 mb-6">
          <span className="font-display text-2xl font-extrabold text-[#FFC24A]">SmartGym</span>
          <h1 className="font-display text-4xl font-extrabold uppercase mt-2">
            Lengkapi Profil Tubuh &amp; Alat Rumah
          </h1>
          <p className="text-sm text-[#B5AA96] mt-1">
            Data ini dikirim ke Nutrition AI untuk menghitung target kalori harianmu dan menentukan opsi latihan di rumah.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-6 p-3.5 bg-[#E0523A]/15 border border-[#E0523A] text-sm text-[#F4EFE2]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="ob-name" className="block text-sm font-semibold mb-1.5">
                Nama Panggilan / Lengkap
              </label>
              <input
                id="ob-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama Kamu"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] placeholder:text-[#7D7465]"
              />
            </div>

            <div>
              <label htmlFor="ob-age" className="block text-sm font-semibold mb-1.5">
                Umur (tahun)
              </label>
              <input
                id="ob-age"
                type="number"
                min={12}
                max={95}
                required
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] tabular"
              />
            </div>

            <div>
              <label htmlFor="ob-gender" className="block text-sm font-semibold mb-1.5">
                Gender
              </label>
              <select
                id="ob-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="male">Pria</option>
                <option value="female">Wanita</option>
              </select>
            </div>

            <div>
              <label htmlFor="ob-height" className="block text-sm font-semibold mb-1.5">
                Tinggi Badan (cm)
              </label>
              <input
                id="ob-height"
                type="number"
                min={100}
                max={240}
                step="0.5"
                required
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] tabular"
              />
            </div>

            <div>
              <label htmlFor="ob-weight" className="block text-sm font-semibold mb-1.5">
                Berat Badan (kg)
              </label>
              <input
                id="ob-weight"
                type="number"
                min={30}
                max={250}
                step="0.1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] tabular"
              />
            </div>

            <div>
              <label htmlFor="ob-level" className="block text-sm font-semibold mb-1.5">
                Level Pengalaman Latihan
              </label>
              <select
                id="ob-level"
                value={fitnessLevel}
                onChange={(e) => setFitnessLevel(e.target.value as FitnessLevel)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="easy">Pemula (Baru mulai)</option>
                <option value="medium">Menengah (Rutin 1-3x/minggu)</option>
                <option value="intermediate">Berpengalaman (Rutin 4x+/minggu)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ob-activity" className="block text-sm font-semibold mb-1.5">
                Aktivitas Harian
              </label>
              <select
                id="ob-activity"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="sedentary">Banyak Duduk (Kuliah/Kantor)</option>
                <option value="light">Aktivitas Ringan (1-2 hari gerak)</option>
                <option value="moderate">Aktivitas Sedang (3-4 hari gerak)</option>
                <option value="active">Aktif (5+ hari latihan)</option>
                <option value="very_active">Sangat Aktif</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ob-goal" className="block text-sm font-semibold mb-1.5">
                Target Program
              </label>
              <select
                id="ob-goal"
                value={goalMode}
                onChange={(e) => setGoalMode(e.target.value as 'auto' | FitnessGoal)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2]"
              >
                <option value="auto">Otomatis dari Prediksi Nutrition AI</option>
                <option value="lose">Defisit / Turun Lemak</option>
                <option value="healthy">Maintenance / Jaga Kondisi</option>
                <option value="gain">Surplus / Naik Massa Otot</option>
              </select>
            </div>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold">Preferensi &amp; Pantangan Makanan</legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {DIETARY_OPTIONS.map((opt) => {
                const checked = dietary.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`min-h-[44px] px-3 py-2 border flex items-center gap-2.5 text-sm font-medium transition-colors ${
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

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold">Alat Latihan yang Dimiliki di Rumah</legend>
            <p className="text-xs text-[#B5AA96]">
              Kosongkan jika hanya latihan bodyweight tanpa alat.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {EQUIPMENT_OPTIONS.map((opt) => {
                const checked = equipments.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`min-h-[44px] px-3 py-2 border flex items-center gap-2.5 text-sm font-medium transition-colors ${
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
            disabled={submitting}
            className="w-full min-h-[48px] px-6 py-3 bg-[#FFC24A] text-[#0B0B0B] font-bold text-base hover:bg-[#FFD55A] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Menghitung prediksi Nutrition AI...' : 'Simpan Profil & Buat Rencana'}
          </button>
        </form>
      </div>
    </div>
  );
}
