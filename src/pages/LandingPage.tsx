import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExerciseVisual } from '../components/ExerciseVisual';
import { ArrowRightIcon, CloseCrossIcon, MenuBarsIcon } from '../components/Icons';
import { MuscleMap } from '../components/MuscleMap';
import { useAuth } from '../context/AuthContext';

type PreviewMuscleKey = 'legs' | 'back' | 'chest' | 'abs';

const PREVIEW_EXERCISES: Record<
  PreviewMuscleKey,
  {
    label: string;
    muscles: string[];
    home: Array<{ name: string; target: string; muscleGroup: string; equipment: string; meta: string }>;
    gym: Array<{ name: string; target: string; muscleGroup: string; equipment: string; meta: string }>;
  }
> = {
  legs: {
    label: 'Kaki & Quads',
    muscles: ['quads', 'hamstrings', 'glutes'],
    home: [
      { name: 'dumbbell goblet squat', target: 'quads', muscleGroup: 'legs', equipment: 'dumbbell', meta: '3 set x 9 rep' },
      { name: 'glute bridge', target: 'glutes', muscleGroup: 'legs', equipment: 'body weight', meta: '3 set x 12 rep' },
    ],
    gym: [
      { name: 'barbell bench front squat', target: 'quads', muscleGroup: 'legs', equipment: 'barbell', meta: '3 set x 9 rep' },
      { name: 'lever seated leg curl', target: 'hamstrings', muscleGroup: 'legs', equipment: 'leverage machine', meta: '3 set x 8 rep' },
    ],
  },
  back: {
    label: 'Punggung & Lats',
    muscles: ['lats', 'upper back', 'biceps'],
    home: [
      { name: 'dumbbell bent over row', target: 'upper back', muscleGroup: 'back', equipment: 'dumbbell', meta: '4 set x 10 rep' },
      { name: 'dumbbell bicep curl', target: 'biceps', muscleGroup: 'biceps', equipment: 'dumbbell', meta: '3 set x 12 rep' },
    ],
    gym: [
      { name: 'cable cross-over lateral pulldown', target: 'lats', muscleGroup: 'back', equipment: 'cable', meta: '4 set x 8 rep' },
      { name: 'ez barbell curl', target: 'biceps', muscleGroup: 'biceps', equipment: 'barbell', meta: '3 set x 10 rep' },
    ],
  },
  chest: {
    label: 'Dada & Trisep',
    muscles: ['chest', 'triceps'],
    home: [
      { name: 'standard push-up', target: 'pectorals', muscleGroup: 'chest', equipment: 'body weight', meta: '3 set x 12 rep' },
      { name: 'diamond push-up', target: 'triceps', muscleGroup: 'triceps', equipment: 'body weight', meta: '3 set x 10 rep' },
    ],
    gym: [
      { name: 'barbell bench press', target: 'pectorals', muscleGroup: 'chest', equipment: 'barbell', meta: '3 set x 10 rep' },
      { name: 'cable triceps pushdown', target: 'triceps', muscleGroup: 'triceps', equipment: 'cable', meta: '3 set x 12 rep' },
    ],
  },
  abs: {
    label: 'Perut & Core',
    muscles: ['abs'],
    home: [
      { name: 'plank hold', target: 'abs', muscleGroup: 'abs', equipment: 'body weight', meta: '3 set x 45 dtk' },
      { name: 'bicycle crunch', target: 'abs', muscleGroup: 'abs', equipment: 'body weight', meta: '3 set x 16 rep' },
    ],
    gym: [
      { name: 'weighted crunch', target: 'abs', muscleGroup: 'abs', equipment: 'body weight', meta: '3 set x 15 rep' },
      { name: 'lying leg raise', target: 'lower abs', muscleGroup: 'abs', equipment: 'body weight', meta: '3 set x 12 rep' },
    ],
  },
};

export function LandingPage() {
  const navigate = useNavigate();
  const { enterDemoMode } = useAuth();
  const [stripMode, setStripMode] = useState<'home' | 'gym'>('home');
  const [explorerGroup, setExplorerGroup] = useState<PreviewMuscleKey>('legs');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleEnterDemo = () => {
    enterDemoMode();
    navigate('/app');
  };

  const stripExercises =
    stripMode === 'home'
      ? [
          { name: 'dumbbell goblet squat', target: 'quads', muscleGroup: 'legs', equipment: 'dumbbell', detail: '3 set x 9 rep · Quads' },
          { name: 'plank hold', target: 'abs', muscleGroup: 'abs', equipment: 'body weight', detail: '3 set x 45 dtk · Abs' },
        ]
      : [
          { name: 'barbell bench front squat', target: 'quads', muscleGroup: 'legs', equipment: 'barbell', detail: '3 set x 9 rep · Quads' },
          { name: 'lever seated leg curl', target: 'hamstrings', muscleGroup: 'legs', equipment: 'leverage machine', detail: '3 set x 8 rep · Hamstrings' },
        ];

  const activeExplorer = PREVIEW_EXERCISES[explorerGroup];
  const explorerCards = stripMode === 'home' ? activeExplorer.home : activeExplorer.gym;

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4EFE2]">
      {/* Top Amber Atmospheric Region */}
      <div className="surface-amber bg-[#E5A32B] text-[#0B0B0B] relative overflow-hidden">
        {/* Header Navigation */}
        <header className="relative z-20 border-b border-[#6E4A0D]/35">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
            <Link to="/" className="font-display text-3xl font-extrabold tracking-tight text-[#0B0B0B]">
              SmartGym
            </Link>

            <nav aria-label="Navigasi landing page" className="hidden sm:flex items-center gap-6 text-sm font-semibold">
              <a href="#alur-kerja" className="text-[#0B0B0B] hover:underline py-2">
                Cara Kerja
              </a>
              <a href="#visual-latihan" className="text-[#0B0B0B] hover:underline py-2">
                Peta Otot
              </a>
              <Link to="/auth" className="text-[#0B0B0B] hover:underline py-2">
                Masuk
              </Link>
              <Link
                to="/auth?mode=register"
                className="min-h-[44px] px-4 py-2 border border-[#0B0B0B] bg-transparent text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-[#FFC24A] transition-colors inline-flex items-center gap-2"
              >
                <span>Mulai Rencana</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileMenuOpen}
              className="sm:hidden min-w-[44px] min-h-[44px] flex items-center justify-center border border-[#0B0B0B] text-[#0B0B0B]"
            >
              {mobileMenuOpen ? <CloseCrossIcon className="w-5 h-5" /> : <MenuBarsIcon className="w-5 h-5" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="sm:hidden border-t border-[#6E4A0D]/35 bg-[#E5A32B] px-4 py-4 flex flex-col gap-2">
              <a href="#alur-kerja" onClick={() => setMobileMenuOpen(false)} className="min-h-[44px] flex items-center font-semibold text-[#0B0B0B]">
                Cara Kerja
              </a>
              <a href="#visual-latihan" onClick={() => setMobileMenuOpen(false)} className="min-h-[44px] flex items-center font-semibold text-[#0B0B0B]">
                Peta Otot
              </a>
              <Link to="/auth" className="min-h-[44px] flex items-center font-semibold text-[#0B0B0B]">
                Masuk
              </Link>
              <Link
                to="/auth?mode=register"
                className="min-h-[44px] px-4 flex items-center justify-center bg-[#0B0B0B] text-[#FFC24A] font-semibold"
              >
                Mulai Rencana
              </Link>
            </div>
          )}
        </header>

        {/* Hero Horizon Scene */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-10 pb-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 relative z-10 space-y-6">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-extrabold leading-[0.95] text-[#0B0B0B] uppercase">
              Satu Ritme Latihan Gym &amp; Rumah dengan Nutrisi Harian Presisi
            </h1>
            <p className="text-base sm:text-lg text-[#3B2806] max-w-xl font-medium leading-relaxed">
              Sesuaikan jadwal latihan dengan alat di rumah atau sesi gym hari ini, lengkap dengan visual gerakan, peta otot target, dan menu sarapan hingga makan malam Indonesia.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/auth?mode=register"
                className="min-h-[48px] px-6 py-3 bg-[#0B0B0B] text-[#FFC24A] font-semibold text-sm sm:text-base inline-flex items-center gap-2.5 hover:bg-[#1E1C19] transition-colors"
              >
                <span>Susun Rencana Hari Ini</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleEnterDemo}
                className="min-h-[48px] px-5 py-3 border border-[#0B0B0B] bg-[#FFC24A]/40 text-[#0B0B0B] font-semibold text-sm sm:text-base hover:bg-[#FFC24A] transition-colors"
              >
                Coba Mode Demo
              </button>
            </div>
          </div>

          {/* Architectural Sodium Halo Disc + Overhead Barbell Athlete Silhouette */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-full max-w-[560px] aspect-[16/10] overflow-hidden flex items-end justify-center">
              {/* Architectural hall ceiling & pillar lines */}
              <svg viewBox="0 0 540 338" className="w-full h-full" role="img" aria-label="Siluet atlet mengangkat barbel di depan kubah cahaya amber">
                <defs>
                  <radialGradient id="solarDisc" cx="50%" cy="55%" r="50%">
                    <stop offset="0%" stopColor="#FFE68A" />
                    <stop offset="65%" stopColor="#FFD55A" />
                    <stop offset="100%" stopColor="#E5A32B" stopOpacity="0.15" />
                  </radialGradient>
                  <linearGradient id="hallLeftFade" x1="0%" y1="0%" x2="26%" y2="0%">
                    <stop offset="0%" stopColor="#E5A32B" stopOpacity="1" />
                    <stop offset="100%" stopColor="#E5A32B" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Concrete hall perspective walls */}
                <rect x="0" y="0" width="540" height="338" fill="#8C5D10" />
                <polygon points="0,0 540,0 440,56 100,56" fill="#784E0B" />
                <rect x="65" y="0" width="22" height="270" fill="#6E4A0D" />
                <rect x="453" y="0" width="22" height="270" fill="#6E4A0D" />
                <rect x="130" y="38" width="16" height="232" fill="#7A520E" />
                <rect x="394" y="38" width="16" height="232" fill="#7A520E" />
                {/* Gym floor reflection */}
                <rect x="0" y="268" width="540" height="70" fill="#603F08" />
                <line x1="0" y1="268" x2="540" y2="268" stroke="#FFC24A" strokeOpacity="0.45" strokeWidth="1.5" />

                {/* Glowing solar halo disc */}
                <circle cx="270" cy="182" r="118" fill="url(#solarDisc)" />
                <ellipse cx="270" cy="296" rx="95" ry="20" fill="#FFD55A" fillOpacity="0.32" />

                {/* Barbell + Athlete Overhead Press Silhouette */}
                <g fill="#0B0B0B" stroke="#0B0B0B">
                  {/* Barbell bar & weight plates */}
                  <rect x="150" y="108" width="240" height="5" />
                  <rect x="162" y="88" width="9" height="45" />
                  <rect x="174" y="94" width="6" height="33" />
                  <rect x="369" y="88" width="9" height="45" />
                  <rect x="360" y="94" width="6" height="33" />

                  {/* Athlete body */}
                  <circle cx="270" cy="150" r="12" />
                  {/* Arms raised overhead */}
                  <path d="M254 168 L224 113 L233 113 L262 164 Z" />
                  <path d="M286 168 L316 113 L307 113 L278 164 Z" />
                  {/* Torso */}
                  <polygon points="252,164 288,164 280,214 260,214" />
                  {/* Legs */}
                  <polygon points="260,214 270,214 256,272 245,272" />
                  <polygon points="270,214 280,214 295,272 284,272" />
                </g>

                {/* Seamless left fade into #E5A32B hero field */}
                <rect x="0" y="0" width="540" height="338" fill="url(#hallLeftFade)" />
              </svg>
            </div>
          </div>
        </section>
      </div>

      {/* Live Interactive Session Strip Below Horizon */}
      <section aria-label="Pratinjau interaktif sesi harian" className="bg-[#0B0B0B] border-t border-[#2E2920] border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Pilih lokasi latihan contoh" className="inline-flex border border-[#2E2920] bg-[#151412] p-1">
              <button
                type="button"
                onClick={() => setStripMode('home')}
                aria-pressed={stripMode === 'home'}
                className={`min-h-[44px] px-4 py-2 text-sm font-semibold transition-colors ${
                  stripMode === 'home'
                    ? 'bg-[#FFC24A] text-[#0B0B0B]'
                    : 'text-[#B5AA96] hover:text-[#F4EFE2]'
                }`}
              >
                Di Rumah: Dumbbell, Matras
              </button>
              <button
                type="button"
                onClick={() => setStripMode('gym')}
                aria-pressed={stripMode === 'gym'}
                className={`min-h-[44px] px-4 py-2 text-sm font-semibold transition-colors ${
                  stripMode === 'gym'
                    ? 'bg-[#FFC24A] text-[#0B0B0B]'
                    : 'text-[#B5AA96] hover:text-[#F4EFE2]'
                }`}
              >
                Ke Gym Hari Ini
              </button>
            </div>
            <span className="text-xs font-medium text-[#B5AA96]">
              Contoh simulasi jadwal Legs + Abs &amp; menu Defisit
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stripExercises.map((ex) => (
                <div key={ex.name} className="bg-[#151412] border border-[#2E2920] p-4 flex flex-col justify-between gap-3">
                  <ExerciseVisual
                    name={ex.name}
                    muscleGroup={ex.muscleGroup}
                    target={ex.target}
                    equipment={ex.equipment}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#F4EFE2] capitalize">{ex.name}</p>
                    <p className="text-xs text-[#FFC24A] tabular mt-0.5">{ex.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 bg-[#151412] border border-[#2E2920] flex flex-col justify-between">
              <div className="divide-y divide-[#2E2920] px-5 pt-2">
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#B5AA96]">Sarapan</p>
                    <p className="text-sm font-medium text-[#F4EFE2]">Oatmeal Pisang &amp; Telur Rebus</p>
                  </div>
                  <span className="text-sm font-semibold text-[#F4EFE2] tabular shrink-0">420 kkal</span>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#B5AA96]">Makan Siang</p>
                    <p className="text-sm font-medium text-[#F4EFE2]">Nasi Merah, Dada Ayam &amp; Brokoli</p>
                  </div>
                  <span className="text-sm font-semibold text-[#F4EFE2] tabular shrink-0">560 kkal</span>
                </div>
                <div className="py-3 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#B5AA96]">Makan Malam</p>
                    <p className="text-sm font-medium text-[#F4EFE2]">Dada Ayam Rebus, Tempe &amp; Bayam</p>
                  </div>
                  <span className="text-sm font-semibold text-[#F4EFE2] tabular shrink-0">430 kkal</span>
                </div>
              </div>
              <div className="bg-[#FFC24A] text-[#0B0B0B] px-5 py-3.5 flex items-center justify-between gap-2 font-bold">
                <span className="text-sm">Target Harian · Defisit (Fat Loss)</span>
                <span className="text-base tabular">1.850 kkal</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Dual AI Architecture Flow */}
      <section id="alur-kerja" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="mb-8 max-w-2xl">
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#F4EFE2]">
            Alur Profil ke Jadwal Harian
          </h2>
          <p className="text-[#B5AA96] mt-2 text-base">
            Data tubuh dan inventaris alat rumahmu terhubung langsung dengan dua layanan AI terpisah agar menu makan dan latihan selalu sejalan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 border border-[#2E2920]">
          <div className="surface-amber bg-[#E5A32B] text-[#0B0B0B] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="font-display text-5xl font-extrabold block leading-none">01</span>
              <h3 className="font-display text-3xl font-bold uppercase">Prediksi Nutrisi &amp; Menu Lokal</h3>
              <p className="text-[#3B2806] text-sm sm:text-base leading-relaxed">
                Nutrition AI menentukan mode kebutuhan kalori (Defisit, Maintenance, atau Surplus) berdasarkan tinggi, berat, usia, dan gender. Backend lalu menyusun kombinasi Sarapan, Makan Siang, dan Makan Malam khas Indonesia lengkap dengan fitur tukar menu.
              </p>
            </div>
            <p className="text-xs font-semibold text-[#0B0B0B] border-t border-[#6E4A0D]/35 pt-3">
              Mendukung filter Halal, Vegetarian, Tanpa Seafood, Tanpa Kacang, Tanpa Susu, dan Rendah Karbo.
            </p>
          </div>

          <div className="bg-[#151412] text-[#F4EFE2] p-6 sm:p-8 flex flex-col justify-between gap-6 border-t md:border-t-0 md:border-l border-[#2E2920]">
            <div className="space-y-3">
              <span className="font-display text-5xl font-extrabold text-[#FFC24A] block leading-none">02</span>
              <h3 className="font-display text-3xl font-bold uppercase">Workout AI &amp; Adaptasi Alat Rumah</h3>
              <p className="text-[#B5AA96] text-sm sm:text-base leading-relaxed">
                Workout AI menghasilkan jadwal mingguan 7 hari yang mempelajari riwayat latihanmu. Saat kamu mengaktifkan mode Di Rumah, gerakan mesin gym otomatis diganti ke variasi dumbbell, resistance band, pull-up bar, atau bodyweight tanpa mengubah target otot.
              </p>
            </div>
            <p className="text-xs font-semibold text-[#FFC24A] border-t border-[#2E2920] pt-3">
              Riwayat sesi yang kamu selesaikan langsung menjadi umpan balik untuk jadwal minggu berikutnya.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Visual Exercise & Muscle Map Explorer */}
      <section id="visual-latihan" className="bg-[#151412] border-t border-b border-[#2E2920]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase text-[#F4EFE2]">
                Visual Gerakan &amp; Peta Otot Target
              </h2>
              <p className="text-[#B5AA96] mt-2 max-w-2xl">
                Pilih kelompok otot di bawah untuk melihat bagaimana setiap latihan menampilkan ilustrasi postur gerakan dan sorotan otot aktif.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(PREVIEW_EXERCISES) as PreviewMuscleKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setExplorerGroup(key)}
                  aria-pressed={explorerGroup === key}
                  className={`min-h-[44px] px-4 py-2 text-sm font-semibold border transition-colors ${
                    explorerGroup === key
                      ? 'bg-[#FFC24A] text-[#0B0B0B] border-[#FFC24A]'
                      : 'bg-[#0B0B0B] text-[#F4EFE2] border-[#2E2920] hover:border-[#FFC24A]'
                  }`}
                >
                  {PREVIEW_EXERCISES[key].label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 bg-[#0B0B0B] border border-[#2E2920] p-6 flex flex-col items-center gap-4">
              <MuscleMap
                activeMuscles={activeExplorer.muscles}
                onSelectGroup={(g) => {
                  if (g === 'legs' || g === 'back' || g === 'chest' || g === 'abs') {
                    setExplorerGroup(g);
                  }
                }}
              />
              <div className="text-center">
                <p className="text-sm font-semibold text-[#FFC24A]">{activeExplorer.label}</p>
                <p className="text-xs text-[#B5AA96] mt-0.5">
                  Mode aktif: {stripMode === 'home' ? 'Di Rumah (Dumbbell & Bodyweight)' : 'Gym Penuh'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {explorerCards.map((card) => (
                <div key={card.name} className="bg-[#0B0B0B] border border-[#2E2920] p-5 space-y-4">
                  <ExerciseVisual
                    name={card.name}
                    muscleGroup={card.muscleGroup}
                    target={card.target}
                    equipment={card.equipment}
                  />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#F4EFE2] capitalize">{card.name}</h3>
                      <p className="text-xs text-[#B5AA96] mt-1 capitalize">Target otot: {card.target}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#FFC24A] tabular shrink-0">{card.meta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0B0B] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="font-display text-2xl font-extrabold text-[#FFC24A]">SmartGym</span>
            <p className="text-xs text-[#B5AA96] mt-1">
              Prototipe web app Techcomfest 2027. Rekomendasi nutrisi dan latihan adaptif untuk rumah maupun gym.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-[#B5AA96]">
            <a href="#alur-kerja" className="hover:text-[#F4EFE2]">Cara Kerja</a>
            <a href="#visual-latihan" className="hover:text-[#F4EFE2]">Peta Otot</a>
            <Link to="/auth" className="hover:text-[#F4EFE2]">Masuk</Link>
            <button type="button" onClick={handleEnterDemo} className="text-[#FFC24A] hover:underline">
              Mode Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
