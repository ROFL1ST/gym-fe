import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { ProgressSummary, WeightLog } from '../types/app';

function WeightTrendChart({ logs }: { logs: WeightLog[] }) {
  if (logs.length < 2) {
    return (
      <div className="h-56 bg-[#0B0B0B] border border-[#2E2920] p-6 flex items-center justify-center text-sm text-[#B5AA96] text-center">
        Minimal butuh 2 catatan berat badan untuk menampilkan garis tren. Catat berat badanmu hari ini di form samping.
      </div>
    );
  }

  const weights = logs.map((l) => l.weight_kg);
  const minW = Math.floor(Math.min(...weights) - 0.5);
  const maxW = Math.ceil(Math.max(...weights) + 0.5);
  const range = Math.max(1, maxW - minW);

  const width = 640;
  const height = 220;
  const padX = 44;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = logs.map((log, idx) => {
    const x = padX + (idx / (logs.length - 1)) * innerW;
    const y = padY + ((maxW - log.weight_kg) / range) * innerH;
    return { x, y, ...log };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="bg-[#0B0B0B] border border-[#2E2920] p-4">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56" role="img" aria-label="Grafik perubahan berat badan">
        {/* Horizontal guide lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padY + ratio * innerH;
          const label = (maxW - ratio * range).toFixed(1);
          return (
            <g key={ratio}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#2E2920" strokeWidth="1" />
              <text x={padX - 8} y={y + 4} textAnchor="end" fill="#B5AA96" fontSize="11">
                {label}
              </text>
            </g>
          );
        })}

        <polyline fill="none" stroke="#FFC24A" strokeWidth="3" points={polyline} />

        {points.map((p) => (
          <g key={p.logged_date}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#FFC24A" stroke="#0B0B0B" strokeWidth="1.5" />
          </g>
        ))}

        {/* First and last date labels */}
        <text x={padX} y={height - 4} textAnchor="start" fill="#B5AA96" fontSize="11">
          {logs[0].logged_date}
        </text>
        <text x={width - padX} y={height - 4} textAnchor="end" fill="#B5AA96" fontSize="11">
          {logs[logs.length - 1].logged_date}
        </text>
      </svg>
    </div>
  );
}

export function ProgressPage() {
  const { api, profile, isDemo, refreshProfile } = useAuth();
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [weightInput, setWeightInput] = useState(() => String(profile?.weight_kg ?? 70));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getProgressSummary();
      setSummary(data);
      if (data.weight_logs.length > 0) {
        setWeightInput(String(data.weight_logs[data.weight_logs.length - 1].weight_kg));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data progres.');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleLogWeight = async (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(weightInput);
    if (!Number.isFinite(numeric) || numeric <= 20 || numeric >= 400) {
      setError('Masukkan berat badan yang valid antara 21 dan 399 kg.');
      return;
    }

    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      await api.logWeight(numeric);
      await refreshProfile();
      setSavedNotice(`Berat ${numeric} kg tercatat untuk hari ini.`);
      await loadSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan log berat badan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#151412] border border-[#2E2920] p-6 text-sm text-[#B5AA96]">
        Memuat grafik progres berat badan dan kepatuhan 7 hari...
      </div>
    );
  }

  const logs = summary?.weight_logs ?? [];
  const firstWeight = logs.length >= 2 ? logs[0].weight_kg : null;
  const latestWeight = logs.length >= 1 ? logs[logs.length - 1].weight_kg : null;
  const weightDelta = firstWeight !== null && latestWeight !== null ? +(latestWeight - firstWeight).toFixed(1) : null;

  return (
    <div className="space-y-6">
      <header className="border-b border-[#2E2920] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase">Progres &amp; Konsistensi</h1>
          <p className="text-sm text-[#B5AA96] mt-1">
            {isDemo ? 'Menampilkan 14 hari data simulasi demo yang dapat diperbarui langsung.' : 'Catatan berat badan dan kepatuhan harianmu.'}
          </p>
        </div>

        <div className="bg-[#FFC24A] text-[#0B0B0B] px-4 py-2 font-bold text-sm tabular">
          Streak Aktif: {summary?.streak_days ?? 0} Hari
        </div>
      </header>

      {error && (
        <div role="alert" className="p-3.5 bg-[#E0523A]/15 border border-[#E0523A] text-sm text-[#F4EFE2]">
          {error}
        </div>
      )}

      {savedNotice && (
        <div role="status" className="p-3.5 bg-[#4CAF72]/15 border border-[#4CAF72] text-sm text-[#F4EFE2]">
          {savedNotice}
        </div>
      )}

      {/* Weight Trend Question-Titled Chart + Weight Logger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-[#151412] border border-[#2E2920] p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">
              Bagaimana tren berat badan saya?
            </h2>
            {weightDelta !== null && (
              <span className="text-sm font-bold text-[#FFC24A] tabular">
                Perubahan ({logs.length} catatan): {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
              </span>
            )}
          </div>

          <WeightTrendChart logs={logs} />
        </section>

        <section className="lg:col-span-4 bg-[#151412] border border-[#2E2920] p-6 space-y-4">
          <h2 className="font-display text-2xl font-extrabold uppercase">Catat Berat Hari Ini</h2>
          <p className="text-xs text-[#B5AA96] leading-relaxed">
            Timbang di pagi hari sebelum makan agar grafik tren lebih konsisten.
          </p>

          <form onSubmit={handleLogWeight} className="space-y-4">
            <div>
              <label htmlFor="weight-log-input" className="block text-sm font-semibold mb-1.5">
                Berat Badan (kg)
              </label>
              <input
                id="weight-log-input"
                type="number"
                step="0.1"
                min={21}
                max={399}
                required
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] tabular"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] px-4 py-2.5 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm hover:bg-[#FFD55A] disabled:opacity-60 transition-colors"
            >
              {saving ? 'Menyimpan...' : 'Simpan Berat Badan'}
            </button>
          </form>

          {latestWeight !== null && (
            <div className="border-t border-[#2E2920] pt-3 flex items-baseline justify-between text-sm">
              <span className="text-[#B5AA96]">Catatan terakhir</span>
              <span className="font-bold text-[#F4EFE2] tabular">{latestWeight} kg</span>
            </div>
          )}
        </section>
      </div>

      {/* 7-Day Adherence Chart */}
      <section className="bg-[#151412] border border-[#2E2920] p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">
            Seberapa konsisten makan dan latihan 7 hari terakhir?
          </h2>
          <p className="text-xs text-[#B5AA96] mt-1">
            Setiap kolom menunjukkan jumlah waktu makan selesai (maks 3) dan status latihan pada hari tersebut.
          </p>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end">
          {(summary?.adherence_7d ?? []).map((day) => {
            const mealPct = Math.round((day.meals_completed / 3) * 100);
            const workoutDone = day.workout_status === 'completed';
            const isRest = day.workout_status === 'rest';
            const shortDate = new Date(`${day.date}T00:00:00Z`).toLocaleDateString('id-ID', {
              weekday: 'short',
              timeZone: 'UTC',
            });

            return (
              <div key={day.date} className="bg-[#0B0B0B] border border-[#2E2920] p-2 sm:p-3 flex flex-col items-center gap-2">
                <div className="w-full h-24 bg-[#151412] border border-[#2E2920] flex items-end">
                  <div
                    className="w-full bg-[#FFC24A] transition-all"
                    style={{ height: `${mealPct}%` }}
                    title={`${day.meals_completed}/3 menu selesai`}
                  />
                </div>
                <span className="text-[11px] font-bold text-[#F4EFE2] tabular">
                  {day.meals_completed}/3
                </span>
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-bold text-center w-full truncate ${
                    workoutDone
                      ? 'bg-[#4CAF72]/20 text-[#4CAF72]'
                      : isRest
                        ? 'bg-[#2E2920] text-[#B5AA96]'
                        : 'bg-[#1E1C19] text-[#B5AA96]'
                  }`}
                >
                  {workoutDone ? 'Latihan' : isRest ? 'Rest' : 'Belum'}
                </span>
                <span className="text-[11px] text-[#B5AA96]">{shortDate}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
