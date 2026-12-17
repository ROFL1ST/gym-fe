import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { isDemo, enterDemoMode, exitSession, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!supabase) {
      setError('Konfigurasi Supabase di FE/.env belum diisi. Gunakan Mode Demo untuk mencoba semua fitur langsung.');
      return;
    }

    if (!email.trim() || password.length < 6) {
      setError('Masukkan email yang valid dan kata sandi minimal 6 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      if (isDemo) {
        await exitSession();
      } else {
        localStorage.removeItem('smartgym_demo_active');
      }

      if (mode === 'register') {
        const { data, error: signUpErr } = await supabase.auth.signUp({ email: email.trim(), password });
        if (signUpErr) throw signUpErr;
        if (!data.session) {
          setNotice('Akun dibuat. Cek kotak masuk email kamu untuk konfirmasi sebelum masuk.');
          setSubmitting(false);
          return;
        }
        navigate('/onboarding');
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInErr) throw signInErr;
        const prof = await refreshProfile();
        navigate(prof ? '/app' : '/onboarding');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi gagal. Periksa kembali data masuk kamu.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = () => {
    enterDemoMode();
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4EFE2] flex flex-col">
      <header className="border-b border-[#2E2920] bg-[#151412]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="font-display text-3xl font-extrabold text-[#FFC24A]">
            SmartGym
          </Link>
          <Link to="/" className="text-sm font-semibold text-[#B5AA96] hover:text-[#F4EFE2]">
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Auth Card */}
        <section className="lg:col-span-7 bg-[#151412] border border-[#2E2920] p-6 sm:p-8">
          <div className="flex border border-[#2E2920] bg-[#0B0B0B] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              aria-pressed={mode === 'login'}
              className={`flex-1 min-h-[44px] text-sm font-semibold transition-colors ${
                mode === 'login' ? 'bg-[#FFC24A] text-[#0B0B0B]' : 'text-[#B5AA96] hover:text-[#F4EFE2]'
              }`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              aria-pressed={mode === 'register'}
              className={`flex-1 min-h-[44px] text-sm font-semibold transition-colors ${
                mode === 'register' ? 'bg-[#FFC24A] text-[#0B0B0B]' : 'text-[#B5AA96] hover:text-[#F4EFE2]'
              }`}
            >
              Daftar Baru
            </button>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#F4EFE2]">
            {mode === 'login' ? 'Lanjutkan Jadwal Latihanmu' : 'Buat Akun SmartGym'}
          </h1>
          <p className="text-sm text-[#B5AA96] mt-1 mb-6">
            {mode === 'login'
              ? 'Masuk untuk mengakses rencana makan harian dan jadwal workout.'
              : 'Setelah mendaftar, kamu akan mengisi data tubuh dan alat latihan di rumah.'}
          </p>

          {!isSupabaseConfigured && (
            <div className="mb-5 p-3.5 bg-[#E5A32B]/15 border border-[#E5A32B]/50 text-xs text-[#FFC24A]">
              Kredensial Supabase belum diatur di <code className="font-mono">FE/.env</code>. Gunakan panel Mode Demo di samping untuk mencoba seluruh aplikasi tanpa login.
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 p-3.5 bg-[#E0523A]/15 border border-[#E0523A] text-sm text-[#F4EFE2]">
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="mb-5 p-3.5 bg-[#4CAF72]/15 border border-[#4CAF72] text-sm text-[#F4EFE2]">
              {notice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="auth-email" className="block text-sm font-semibold text-[#F4EFE2] mb-1.5">
                Alamat Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] placeholder:text-[#7D7465] focus:border-[#FFC24A]"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-semibold text-[#F4EFE2] mb-1.5">
                Kata Sandi
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#0B0B0B] border border-[#2E2920] text-[#F4EFE2] placeholder:text-[#7D7465] focus:border-[#FFC24A]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-5 py-3 bg-[#FFC24A] text-[#0B0B0B] font-bold text-sm hover:bg-[#FFD55A] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Memproses...' : mode === 'login' ? 'Masuk ke SmartGym' : 'Daftar & Lanjut Isi Profil'}</span>
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </form>
        </section>

        {/* Demo Mode Panel */}
        <aside className="lg:col-span-5 surface-amber bg-[#E5A32B] text-[#0B0B0B] p-6 sm:p-8 border border-[#6E4A0D]/40 space-y-5">
          <h2 className="font-display text-3xl font-extrabold uppercase">
            Mode Demo Siap Presentasi
          </h2>
          <p className="text-sm text-[#3B2806] leading-relaxed">
            Khusus penjurian atau uji coba cepat tanpa konfigurasi server: masuk dengan profil simulasi 14 hari (Raka Pratama, target Defisit 1.850 kkal, alat rumah Dumbbell + Matras). Semua fitur check-in, swap menu, switch Rumah ke Gym, dan log berat tetap berfungsi interaktif.
          </p>
          <button
            type="button"
            onClick={handleDemo}
            className="w-full min-h-[48px] px-5 py-3 bg-[#0B0B0B] text-[#FFC24A] font-bold text-sm hover:bg-[#1E1C19] transition-colors"
          >
            Masuk ke Mode Demo
          </button>
          <p className="text-xs text-[#3B2806]">
            Data pada mode ini disimpan secara lokal di browser dan diberi label simulasi.
          </p>
        </aside>
      </main>
    </div>
  );
}
