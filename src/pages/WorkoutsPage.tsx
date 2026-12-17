import { useCallback, useEffect, useState } from 'react';
import { ExerciseVisual } from '../components/ExerciseVisual';
import { CheckMarkIcon, RefreshActionIcon, TimerRingIcon } from '../components/Icons';
import { MuscleMap } from '../components/MuscleMap';
import { useAuth } from '../context/AuthContext';
import { EQUIPMENT_OPTIONS, type LocationMode, type WorkoutScheduleDay } from '../types/app';

function todayIsoWib(): string {
  return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function shortDayLabel(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00Z`);
  return date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function WorkoutsPage() {
  const { api, profile } = useAuth();
  const [days, setDays] = useState<WorkoutScheduleDay[]>([]);
  const [selectedDayId, setSelectedDayId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [weightDrafts, setWeightDrafts] = useState<Record<string, string>>({});

  // Live rest countdown timer
  const [timerExerciseIdx, setTimerExerciseIdx] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (timerExerciseIdx === null || secondsLeft <= 0) {
      if (secondsLeft <= 0 && timerExerciseIdx !== null) {
        setTimerExerciseIdx(null);
      }
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerExerciseIdx, secondsLeft]);

  const loadWeek = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getWorkoutWeek();
      setDays(res.days);
      const today = todayIsoWib();
      const defaultDay = res.days.find((d) => d.date === today) ?? res.days[0] ?? null;
      setSelectedDayId((prev) => (prev && res.days.some((d) => d.id === prev) ? prev : defaultDay?.id ?? null));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat jadwal latihan.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadWeek();
  }, [loadWeek]);

  const selectedDay = days.find((d) => d.id === selectedDayId) ?? days[0] ?? null;

  const updateDayInList = (updated: WorkoutScheduleDay) => {
    setDays((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
  };

  const handleGenerateWeek = async (mode: LocationMode = selectedDay?.location_mode ?? 'home') => {
    setGenerating(true);
    setError(null);
    setAiNotice(null);
    try {
      const res = await api.generateWorkoutWeek(mode);
      setDays(res.days);
      setAiNotice(res.ai_warning ?? null);
      const today = todayIsoWib();
      const defaultDay = res.days.find((d) => d.date === today) ?? res.days[0] ?? null;
      setSelectedDayId(defaultDay?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat jadwal baru dari Workout AI.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSwitchMode = async (mode: LocationMode) => {
    if (!selectedDay || selectedDay.location_mode === mode) return;
    setBusyAction('mode');
    setError(null);
    try {
      const res = await api.switchWorkoutMode(selectedDay.id, mode);
      updateDayInList(res.day);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengganti mode latihan.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleExercise = async (index: number) => {
    if (!selectedDay) return;
    const nextVal = !selectedDay.exercises[index].is_completed;
    setBusyAction(`ex-${index}`);
    try {
      const res = await api.toggleExercise(selectedDay.id, index, nextVal);
      updateDayInList(res.day);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status gerakan.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCompleteDay = async () => {
    if (!selectedDay) return;
    setBusyAction('complete');
    try {
      const res = await api.completeWorkoutDay(selectedDay.id);
      updateDayInList(res.day);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyelesaikan sesi latihan.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveWeight = async (index: number) => {
    if (!selectedDay) return;
    const ex = selectedDay.exercises[index];
    if (!ex) return;
    const key = `${selectedDay.id}-${index}-${ex.name}`;
    const raw = (
      key in weightDrafts
        ? weightDrafts[key]
        : ex.actual_weight_kg != null
          ? String(ex.actual_weight_kg)
          : ''
    ).trim();

    let parsedWeight: number | null = null;
    if (raw !== '') {
      const numeric = Number(raw);
      if (!Number.isFinite(numeric) || numeric < 0 || numeric > 500) {
        setError('Masukkan beban latihan yang valid antara 0 dan 500 kg.');
        return;
      }
      parsedWeight = numeric;
    }

    setBusyAction(`weight-${index}`);
    setError(null);
    try {
      const res = await api.logExerciseWeight(selectedDay.id, index, parsedWeight);
      updateDayInList(res.day);
      setWeightDrafts((prev) => ({ ...prev, [key]: parsedWeight != null ? String(parsedWeight) : '' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan catatan beban.');
    } finally {
      setBusyAction(null);
    }
  };

  const ownedEquipmentNames = (profile?.home_equipments ?? [])
    .map((id) => EQUIPMENT_OPTIONS.find((e) => e.id === id)?.label ?? id)
    .join(', ');

  if (loading) {
    return (
      <div className="bg-[#151412] border border-[#2E2920] p-6 text-sm text-[#B5AA96]">
        Memuat jadwal latihan mingguan dan visual gerakan...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#2E2920] pb-5">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase">Jadwal Workout 7 Hari</h1>
          <p className="text-sm text-[#B5AA96] mt-1">
            Alat di rumah kamu: <strong className="text-[#F4EFE2]">{ownedEquipmentNames || 'Bodyweight saja'}</strong>
          </p>
        </div>

        <button
          type="button"
          disabled={generating}
          onClick={() => handleGenerateWeek(selectedDay?.location_mode ?? 'home')}
          className="min-h-[44px] px-4 py-2.5 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#FFD55A] disabled:opacity-60 transition-colors"
        >
          <RefreshActionIcon className="w-4 h-4" />
          <span>{generating ? 'Menghubungi Workout AI (maks 60 dtk)...' : 'Buat Jadwal 7 Hari Baru'}</span>
        </button>
      </header>

      {error && (
        <div role="alert" className="p-3.5 bg-[#E0523A]/15 border border-[#E0523A] text-sm text-[#F4EFE2]">
          {error}
        </div>
      )}

      {aiNotice && (
        <div role="status" className="p-3.5 bg-[#E5A32B]/15 border border-[#E5A32B]/60 text-sm text-[#FFC24A]">
          {aiNotice}
        </div>
      )}

      {days.length === 0 ? (
        <section className="bg-[#151412] border border-[#2E2920] p-8 space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase">Belum Ada Jadwal Mingguan</h2>
          <p className="text-sm text-[#B5AA96] max-w-xl">
            Tekan tombol di bawah untuk memanggil Workout AI. Jika server Render baru bangun dari sleep, proses pertama membutuhkan sekitar 25-40 detik sebelum tersimpan otomatis ke database.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={generating}
              onClick={() => handleGenerateWeek('home')}
              className="min-h-[44px] px-5 py-2.5 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm"
            >
              {generating ? 'Membuat Jadwal...' : 'Buat Jadwal (Mode Rumah)'}
            </button>
            <button
              type="button"
              disabled={generating}
              onClick={() => handleGenerateWeek('gym')}
              className="min-h-[44px] px-5 py-2.5 border border-[#2E2920] text-[#F4EFE2] font-bold text-sm hover:border-[#FFC24A]"
            >
              Buat Jadwal (Mode Gym)
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 7-Day Selector Strip */}
          <div role="tablist" aria-label="Pilih hari latihan dalam seminggu" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {days.map((day) => {
              const active = selectedDay?.id === day.id;
              const isCompleted = day.status === 'completed';
              const isRest = day.status === 'rest';
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedDayId(day.id);
                    setTimerExerciseIdx(null);
                    setSecondsLeft(0);
                  }}
                  className={`min-h-[72px] p-3 text-left border flex flex-col justify-between transition-colors ${
                    active
                      ? 'bg-[#FFC24A] text-[#0B0B0B] border-[#FFC24A]'
                      : isRest
                        ? 'bg-[#0B0B0B] text-[#B5AA96] border-[#2E2920]'
                        : 'bg-[#151412] text-[#F4EFE2] border-[#2E2920] hover:border-[#FFC24A]'
                  }`}
                >
                  <span className={`text-[11px] font-semibold tabular ${active ? 'text-[#3B2806]' : 'text-[#B5AA96]'}`}>
                    {shortDayLabel(day.date)}
                  </span>
                  <span className="text-xs font-bold leading-tight line-clamp-2 mt-1">
                    {day.title}
                  </span>
                  <span className={`text-[10px] font-bold mt-1 uppercase ${
                    active
                      ? 'text-[#0B0B0B]'
                      : isCompleted
                        ? 'text-[#4CAF72]'
                        : isRest
                          ? 'text-[#7D7465]'
                          : 'text-[#FFC24A]'
                  }`}>
                    {isCompleted ? 'Selesai' : isRest ? 'Istirahat' : `${day.exercises.length} gerakan`}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedDay && (
            <div className="space-y-6">
              {/* Day Header + Muscle Map + Home/Gym Switch */}
              <section className="bg-[#151412] border border-[#2E2920] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-4 bg-[#0B0B0B] border border-[#2E2920] p-4 flex flex-col items-center">
                  <MuscleMap activeMuscles={(selectedDay.focus_muscle || '').split(',')} />
                  <p className="text-xs font-semibold text-[#FFC24A] mt-2">
                    Fokus otot: {selectedDay.focus_muscle || 'Pemulihan'}
                  </p>
                </div>

                <div className="lg:col-span-8 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#B5AA96] tabular">{selectedDay.date}</p>
                      <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase mt-0.5">
                        {selectedDay.title}
                      </h2>
                    </div>

                    {selectedDay.status !== 'rest' && (
                      <div role="group" aria-label="Pilih lokasi latihan hari ini" className="inline-flex border border-[#2E2920] bg-[#0B0B0B] p-1">
                        <button
                          type="button"
                          disabled={busyAction === 'mode'}
                          onClick={() => handleSwitchMode('home')}
                          aria-pressed={selectedDay.location_mode === 'home'}
                          className={`min-h-[44px] px-4 py-2 text-xs font-bold transition-colors ${
                            selectedDay.location_mode === 'home'
                              ? 'bg-[#FFC24A] text-[#0B0B0B]'
                              : 'text-[#B5AA96] hover:text-[#F4EFE2]'
                          }`}
                        >
                          Latihan di Rumah
                        </button>
                        <button
                          type="button"
                          disabled={busyAction === 'mode'}
                          onClick={() => handleSwitchMode('gym')}
                          aria-pressed={selectedDay.location_mode === 'gym'}
                          className={`min-h-[44px] px-4 py-2 text-xs font-bold transition-colors ${
                            selectedDay.location_mode === 'gym'
                              ? 'bg-[#FFC24A] text-[#0B0B0B]'
                              : 'text-[#B5AA96] hover:text-[#F4EFE2]'
                          }`}
                        >
                          Ke Gym Hari Ini
                        </button>
                      </div>
                    )}
                  </div>

                  {selectedDay.status === 'rest' ? (
                    <p className="text-sm text-[#B5AA96] leading-relaxed">
                      Hari pemulihan aktif. Otot membutuhkan waktu istirahat untuk tumbuh dan memulihkan tenaga. Kamu bisa jalan santai 20 menit dan menjaga asupan protein harian.
                    </p>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#2E2920] pt-4">
                      <p className="text-sm text-[#B5AA96] tabular">
                        Selesai: <strong className="text-[#F4EFE2]">{selectedDay.exercises.filter((e) => e.is_completed).length}</strong> dari {selectedDay.exercises.length} gerakan
                      </p>

                      <button
                        type="button"
                        disabled={busyAction === 'complete' || selectedDay.status === 'completed'}
                        onClick={handleCompleteDay}
                        className={`min-h-[44px] px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 transition-colors ${
                          selectedDay.status === 'completed'
                            ? 'bg-[#4CAF72] text-[#0B0B0B]'
                            : 'bg-[#FFC24A] text-[#0B0B0B] hover:bg-[#FFD55A]'
                        }`}
                      >
                        <CheckMarkIcon className="w-4 h-4" />
                        <span>
                          {selectedDay.status === 'completed'
                            ? 'Sesi Hari Ini Selesai'
                            : busyAction === 'complete'
                              ? 'Menyimpan Riwayat...'
                              : 'Selesaikan Sesi Hari Ini'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Exercise Cards with Mandatory Movement Visuals */}
              {selectedDay.exercises.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedDay.exercises.map((ex, idx) => {
                    const isTimerActive = timerExerciseIdx === idx && secondsLeft > 0;
                    return (
                      <article
                        key={`${ex.name}-${idx}`}
                        className={`bg-[#151412] border p-5 flex flex-col justify-between gap-4 transition-colors ${
                          ex.is_completed ? 'border-[#4CAF72]/70' : 'border-[#2E2920]'
                        }`}
                      >
                        <div className="space-y-4">
                          <ExerciseVisual
                            name={ex.name}
                            muscleGroup={ex.muscle_group}
                            target={ex.target}
                            equipment={ex.equipment}
                          />

                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-lg font-bold text-[#F4EFE2] capitalize leading-snug">
                                {idx + 1}. {ex.name}
                              </h3>
                              <p className="text-xs text-[#FFC24A] capitalize mt-0.5">
                                Target otot: {ex.target} ({ex.muscle_group})
                              </p>
                              {ex.adapted_from && (
                                <p className="text-[11px] text-[#B5AA96] mt-1">
                                  Diadaptasi untuk rumah dari: <span className="capitalize">{ex.adapted_from}</span>
                                </p>
                              )}
                            </div>

                            <div className="text-right shrink-0 tabular">
                              <p className="font-display text-2xl font-extrabold text-[#F4EFE2]">
                                {ex.sets} x {ex.reps}
                              </p>
                              <p className="text-[11px] text-[#B5AA96]">Istirahat {ex.rest_seconds} dtk</p>
                            </div>
                          </div>

                          <p className="text-xs text-[#B5AA96] leading-relaxed border-t border-[#2E2920] pt-3">
                            {ex.progression_note}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 border-t border-[#2E2920] pt-3">
                            <label htmlFor={`weight-${selectedDay.id}-${idx}`} className="text-xs font-semibold text-[#B5AA96] shrink-0">
                              Beban (kg)
                            </label>
                            <input
                              id={`weight-${selectedDay.id}-${idx}`}
                              type="number"
                              min={0}
                              max={500}
                              step={0.5}
                              inputMode="decimal"
                              placeholder="0"
                              value={
                                `${selectedDay.id}-${idx}-${ex.name}` in weightDrafts
                                  ? weightDrafts[`${selectedDay.id}-${idx}-${ex.name}`]
                                  : ex.actual_weight_kg != null
                                    ? String(ex.actual_weight_kg)
                                    : ''
                              }
                              onChange={(e) =>
                                setWeightDrafts((prev) => ({
                                  ...prev,
                                  [`${selectedDay.id}-${idx}-${ex.name}`]: e.target.value,
                                }))
                              }
                              className="w-24 min-h-[44px] px-2.5 py-1.5 bg-[#0B0B0B] border border-[#2E2920] text-sm text-[#F4EFE2] tabular focus:border-[#FFC24A]"
                            />
                            <button
                              type="button"
                              disabled={busyAction === `weight-${idx}`}
                              onClick={() => handleSaveWeight(idx)}
                              className="min-h-[44px] px-3 py-1.5 bg-[#1E1C19] border border-[#2E2920] text-xs font-bold text-[#FFC24A] hover:border-[#FFC24A] disabled:opacity-60"
                            >
                              {busyAction === `weight-${idx}` ? 'Menyimpan...' : 'Simpan'}
                            </button>
                            {ex.actual_weight_kg != null && (
                              <span className="text-[11px] text-[#4CAF72] tabular">
                                Tercatat: {ex.actual_weight_kg} kg
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            disabled={busyAction === `ex-${idx}`}
                            onClick={() => handleToggleExercise(idx)}
                            aria-pressed={ex.is_completed}
                            className={`flex-1 min-h-[44px] px-3 py-2 text-xs font-bold border inline-flex items-center justify-center gap-2 transition-colors ${
                              ex.is_completed
                                ? 'bg-[#4CAF72] border-[#4CAF72] text-[#0B0B0B]'
                                : 'bg-[#0B0B0B] border-[#2E2920] text-[#F4EFE2] hover:border-[#FFC24A]'
                            }`}
                          >
                            <CheckMarkIcon className="w-4 h-4" />
                            <span>{ex.is_completed ? 'Selesai' : 'Tandai Selesai'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (isTimerActive) {
                                setTimerExerciseIdx(null);
                                setSecondsLeft(0);
                              } else {
                                setTimerExerciseIdx(idx);
                                setSecondsLeft(ex.rest_seconds);
                              }
                            }}
                            className={`min-h-[44px] px-3.5 py-2 text-xs font-bold border inline-flex items-center gap-1.5 tabular ${
                              isTimerActive
                                ? 'bg-[#FFC24A] border-[#FFC24A] text-[#0B0B0B]'
                                : 'bg-[#1E1C19] border-[#2E2920] text-[#FFC24A] hover:border-[#FFC24A]'
                            }`}
                          >
                            <TimerRingIcon className="w-4 h-4" />
                            <span>{isTimerActive ? `Sisa ${secondsLeft} dtk` : `Timer ${ex.rest_seconds} dtk`}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
