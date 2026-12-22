import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isConfigured } from './supabase';
import type { Api } from '@/data/api';
import type { Profile } from '@/data/types';
import { createLiveApi } from '@/data/liveApi';
import { createDemoApi } from '@/data/demoApi';

export type { Profile };

type AuthState = {
  ready: boolean;
  session: Session | null;
  /** 'demo' = in-memory sample data, no account. */
  mode: 'live' | 'demo' | null;
  api: Api | null;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
  enterDemo: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);
const DEMO_KEY = 'talkoot.demo';

/** Demo mode is for development and previews; production builds need EXPO_PUBLIC_ENABLE_DEMO=1 to show it. */
export const demoAvailable = __DEV__ || process.env.EXPO_PUBLIC_ENABLE_DEMO === '1' || !isConfigured;

function readDemoFlag() {
  try { return demoAvailable && globalThis.localStorage?.getItem(DEMO_KEY) === '1'; } catch { return false; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [demo, setDemo] = useState(readDemoFlag);
  const [sessionReady, setSessionReady] = useState(!isConfigured);
  const [session, setSession] = useState<Session | null>(null);
  // Profile is tied to the api it was loaded with, so switching account or demo never shows a stale one.
  const [loaded, setLoaded] = useState<{ api: Api | null; profile: Profile | null } | null>(null);

  useEffect(() => {
    if (!isConfigured) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setSessionReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      // Only react to a different user; token refreshes keep the same api instance.
      setSession((prev) => (prev?.user.id === s?.user.id && prev?.access_token === s?.access_token ? prev : s));
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  const userId = session?.user.id ?? null;
  const api = useMemo<Api | null>(() => (demo ? createDemoApi() : userId ? createLiveApi(userId) : null), [demo, userId]);

  const loadProfile = useCallback(async () => {
    let profile: Profile | null = null;
    try { profile = api ? await api.me() : null; } catch { profile = null; }
    setLoaded({ api, profile });
  }, [api]);

  useEffect(() => {
    // Deferred out of the auth callback, as Supabase recommends.
    const t = setTimeout(loadProfile, 0);
    return () => clearTimeout(t);
  }, [loadProfile]);

  const profileReady = loaded !== null && loaded.api === api;
  const profile = profileReady ? loaded.profile : null;

  const enterDemo = useCallback(() => {
    try { globalThis.localStorage?.setItem(DEMO_KEY, '1'); } catch { /* storage is optional */ }
    setDemo(true);
  }, []);

  const signOut = useCallback(async () => {
    if (demo) {
      try { globalThis.localStorage?.removeItem(DEMO_KEY); } catch { /* storage is optional */ }
      setDemo(false);
      return;
    }
    await supabase.auth.signOut();
  }, [demo]);

  const ready = (demo || sessionReady) && profileReady;
  const value: AuthState = { ready, session, mode: demo ? 'demo' : session ? 'live' : null, api, profile, refreshProfile: loadProfile, enterDemo, signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** The data API for signed-in screens (inside the (app) group, which guarantees one exists). */
export function useApi(): Api {
  const { api } = useAuth();
  if (!api) throw new Error('useApi used without a session');
  return api;
}
