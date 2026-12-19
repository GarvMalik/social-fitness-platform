import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isConfigured } from './supabase';

export type Profile = { id: string; display_name: string; color_index: number; avatar: unknown };

type AuthState = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!isConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const loadProfile = useCallback(async (s: Session | null) => {
    if (!s) return setProfile(null);
    const query = (cols: string) => supabase.from('profiles').select(cols).eq('id', s.user.id).maybeSingle<Profile>();
    let { data, error } = await query('id, display_name, color_index, avatar');
    // Until migration 20261219000000_avatars runs there is no avatar column; don't mistake that for "no profile".
    if (error) ({ data } = await query('id, display_name, color_index'));
    setProfile(data ? { ...data, avatar: data.avatar ?? null } : null);
  }, []);

  useEffect(() => {
    if (!isConfigured) return;
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      await loadProfile(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      // Defer queries out of the auth callback, as Supabase recommends.
      setTimeout(() => loadProfile(s), 0);
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [loadProfile]);

  const refreshProfile = useCallback(() => loadProfile(session), [loadProfile, session]);

  return <AuthContext.Provider value={{ ready, session, profile, refreshProfile }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
