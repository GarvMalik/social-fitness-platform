import { useCallback, useState } from 'react';

// Small on-device preferences (localStorage is provided by expo-sqlite on native and by the browser on web).
const KEY = 'talkoot.prefs';

export type Prefs = {
  weekStart: boolean; nudge: boolean; reactions: boolean; recap: boolean; milestones: boolean; quiet: boolean;
  lastActivity: string | null; lastDuration: number | null;
};

const DEFAULTS: Prefs = { weekStart: true, nudge: true, reactions: true, recap: true, milestones: true, quiet: true, lastActivity: null, lastDuration: null };

export function readPrefs(): Prefs {
  try { return { ...DEFAULTS, ...JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') }; } catch { return DEFAULTS; }
}

export function writePrefs(patch: Partial<Prefs>) {
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify({ ...readPrefs(), ...patch })); } catch { /* optional */ }
}

export function usePrefs() {
  const [prefs, setPrefs] = useState(readPrefs);
  const update = useCallback((patch: Partial<Prefs>) => { writePrefs(patch); setPrefs(readPrefs()); }, []);
  return [prefs, update] as const;
}
