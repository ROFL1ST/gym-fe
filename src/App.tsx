import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MealsPage } from './pages/MealsPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProgressPage } from './pages/ProgressPage';
import { WorkoutsPage } from './pages/WorkoutsPage';

function ProtectedApp({ children, requireProfile = true }: { children: ReactNode; requireProfile?: boolean }) {
  const { loading, isDemo, session, profile } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-[#B5AA96] flex items-center justify-center text-sm">
        Memuat sesi SmartGym...
      </div>
    );
  }

  if (!isDemo && !session) {
    return <Navigate to="/auth" replace />;
  }

  if (requireProfile && !isDemo && !profile) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedApp requireProfile={false}>
                <OnboardingPage />
              </ProtectedApp>
            }
          />
          <Route
            path="/app"
            element={
              <ProtectedApp>
                <AppShell>
                  <DashboardPage />
                </AppShell>
              </ProtectedApp>
            }
          />
          <Route
            path="/app/meals"
            element={
              <ProtectedApp>
                <AppShell>
                  <MealsPage />
                </AppShell>
              </ProtectedApp>
            }
          />
          <Route
            path="/app/workouts"
            element={
              <ProtectedApp>
                <AppShell>
                  <WorkoutsPage />
                </AppShell>
              </ProtectedApp>
            }
          />
          <Route
            path="/app/progress"
            element={
              <ProtectedApp>
                <AppShell>
                  <ProgressPage />
                </AppShell>
              </ProtectedApp>
            }
          />
          <Route
            path="/app/profile"
            element={
              <ProtectedApp>
                <AppShell>
                  <ProfilePage />
                </AppShell>
              </ProtectedApp>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
