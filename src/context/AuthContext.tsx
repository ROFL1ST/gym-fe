import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { createApiClient } from '../lib/api';
import { demoStore } from '../lib/demoStore';
import { supabase } from '../lib/supabase';
import type { UserProfile } from '../types/app';

const DEMO_FLAG_KEY = 'smartgym_demo_active';

interface AuthContextValue {
  loading: boolean;
  isDemo: boolean;
  session: Session | null;
  profile: UserProfile | null;
  api: ReturnType<typeof createApiClient>;
  enterDemoMode: () => void;
  exitSession: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
  setProfileState: (profile: UserProfile | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(() => localStorage.getItem(DEMO_FLAG_KEY) === '1');
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const api = useMemo(() => createApiClient(isDemo), [isDemo]);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    const demoActive = localStorage.getItem(DEMO_FLAG_KEY) === '1';
    if (demoActive) {
      const p = demoStore.getProfile();
      setProfile(p);
      return p;
    }

    const activeSession = session ?? (supabase ? (await supabase.auth.getSession()).data.session : null);
    if (!activeSession) {
      setProfile(null);
      return null;
    }
    if (!session) {
      setSession(activeSession);
    }

    try {
      const p = await createApiClient(false).getProfile();
      setProfile(p);
      return p;
    } catch {
      setProfile(null);
      return null;
    }
  }, [session]);

  useEffect(() => {
    let active = true;

    async function init() {
      if (isDemo) {
        if (active) {
          setProfile(demoStore.getProfile());
          setLoading(false);
        }
        return;
      }

      if (!supabase) {
        if (active) setLoading(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setSession(data.session ?? null);

      if (data.session) {
        // Wake Render AI services quietly in background once signed in
        api.warmup().catch(() => {});
        try {
          const p = await createApiClient(false).getProfile();
          if (active) setProfile(p);
        } catch {
          if (active) setProfile(null);
        }
      }
      if (active) setLoading(false);
    }

    init();

    if (!supabase) return () => { active = false; };

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession && !localStorage.getItem(DEMO_FLAG_KEY)) {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [isDemo]);

  const enterDemoMode = useCallback(() => {
    localStorage.setItem(DEMO_FLAG_KEY, '1');
    setIsDemo(true);
    setProfile(demoStore.getProfile());
  }, []);

  const exitSession = useCallback(async () => {
    localStorage.removeItem(DEMO_FLAG_KEY);
    setIsDemo(false);
    setProfile(null);
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        loading,
        isDemo,
        session,
        profile,
        api,
        enterDemoMode,
        exitSession,
        refreshProfile,
        setProfileState: setProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
