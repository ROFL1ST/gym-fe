import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ChartTrendIcon,
  CloseCrossIcon,
  DumbbellIcon,
  MealPlateIcon,
  MenuBarsIcon,
  SunDiscIcon,
  UserFrameIcon,
} from './Icons';

interface NavItem {
  to: string;
  label: string;
  group: 'HARIAN' | 'PELACAKAN';
  icon: (props: { className?: string }) => ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/app', label: 'Ringkasan Hari Ini', group: 'HARIAN', icon: (p) => <SunDiscIcon {...p} /> },
  { to: '/app/meals', label: 'Menu Makanan', group: 'HARIAN', icon: (p) => <MealPlateIcon {...p} /> },
  { to: '/app/workouts', label: 'Jadwal Workout', group: 'HARIAN', icon: (p) => <DumbbellIcon {...p} /> },
  { to: '/app/progress', label: 'Progres & Berat', group: 'PELACAKAN', icon: (p) => <ChartTrendIcon {...p} /> },
  { to: '/app/profile', label: 'Profil & Alat', group: 'PELACAKAN', icon: (p) => <UserFrameIcon {...p} /> },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isDemo, profile, exitSession } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await exitSession();
    navigate('/');
  };

  const renderNavLinks = (isCollapsed: boolean) => {
    const groups: Array<'HARIAN' | 'PELACAKAN'> = ['HARIAN', 'PELACAKAN'];
    return (
      <div className="space-y-6">
        {groups.map((group) => (
          <div key={group}>
            {!isCollapsed && (
              <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-[#B5AA96]">
                {group}
              </p>
            )}
            <ul className="space-y-1">
              {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                const active = pathname === item.to;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      aria-label={isCollapsed ? item.label : undefined}
                      className={`min-h-[44px] flex items-center gap-3 px-3 py-2.5 text-sm font-semibold border transition-colors ${
                        active
                          ? 'bg-[#FFC24A]/15 text-[#FFC24A] border-[#FFC24A]'
                          : 'bg-transparent text-[#F4EFE2] border-transparent hover:bg-[#1E1C19] hover:border-[#2E2920]'
                      } ${isCollapsed ? 'justify-center' : ''}`}
                    >
                      {item.icon({ className: 'w-5 h-5 shrink-0' })}
                      {!isCollapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4EFE2] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex md:sticky md:top-0 md:h-screen flex-col shrink-0 bg-[#151412] border-r border-[#2E2920] transition-[width] duration-200 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-[#2E2920] flex items-center justify-between gap-2">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-tight text-[#FFC24A]">
            {collapsed ? 'SG' : 'SmartGym'}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Perluas menu samping' : 'Perkecil menu samping'}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center border border-[#2E2920] text-[#B5AA96] hover:text-[#F4EFE2] hover:border-[#FFC24A]"
          >
            {collapsed ? '»' : '«'}
          </button>
        </div>

        <nav aria-label="Navigasi utama aplikasi" className="flex-1 p-3 overflow-y-auto">
          {renderNavLinks(collapsed)}
        </nav>

        <div className="p-3 border-t border-[#2E2920] space-y-2">
          {!collapsed && (
            <div className="px-3 py-2 bg-[#0B0B0B] border border-[#2E2920]">
              <p className="text-xs font-semibold text-[#F4EFE2] truncate">
                {profile?.full_name || 'Pengguna SmartGym'}
              </p>
              <p className="text-[11px] text-[#FFC24A]">
                {isDemo ? 'Mode Demo (Simulasi)' : 'Akun Terhubung'}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[44px] px-3 py-2 text-sm font-semibold border border-[#2E2920] text-[#B5AA96] hover:text-[#F4EFE2] hover:border-[#E0523A] transition-colors"
          >
            {collapsed ? 'Keluar' : 'Keluar Sesi'}
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 h-14 px-4 bg-[#151412] border-b border-[#2E2920] flex items-center justify-between">
        <Link to="/" className="font-display text-2xl font-extrabold text-[#FFC24A]">
          SmartGym
        </Link>
        <div className="flex items-center gap-2">
          {isDemo && (
            <span className="px-2 py-1 text-[11px] font-semibold bg-[#FFC24A]/15 text-[#FFC24A] border border-[#FFC24A]/40">
              Demo
            </span>
          )}
          <button
            ref={mobileTriggerRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-[#2E2920] text-[#F4EFE2]"
          >
            <MenuBarsIcon className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => {
              setMobileOpen(false);
              mobileTriggerRef.current?.focus();
            }}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#151412] border-r border-[#2E2920] flex flex-col h-full">
            <div className="h-14 px-4 border-b border-[#2E2920] flex items-center justify-between">
              <span className="font-display text-2xl font-extrabold text-[#FFC24A]">SmartGym</span>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  mobileTriggerRef.current?.focus();
                }}
                aria-label="Tutup menu navigasi"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-[#2E2920] text-[#F4EFE2]"
              >
                <CloseCrossIcon className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Navigasi mobile" className="flex-1 p-4 overflow-y-auto">
              {renderNavLinks(false)}
            </nav>
            <div className="p-4 border-t border-[#2E2920] space-y-2">
              <div className="px-3 py-2 bg-[#0B0B0B] border border-[#2E2920]">
                <p className="text-xs font-semibold text-[#F4EFE2]">{profile?.full_name || 'Pengguna'}</p>
                <p className="text-[11px] text-[#FFC24A]">
                  {isDemo ? 'Mode Demo (Simulasi)' : 'Akun Terhubung'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-[44px] px-3 py-2 text-sm font-semibold border border-[#2E2920] text-[#F4EFE2] hover:border-[#E0523A]"
              >
                Keluar Sesi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</div>
      </main>
    </div>
  );
}
