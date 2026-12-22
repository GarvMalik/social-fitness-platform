import { useCallback, useSyncExternalStore } from 'react';

// Small on-device preferences (localStorage is provided by expo-sqlite on native and by the browser on web).
const KEY = 'talkoot.prefs';

export type Prefs = {
  weekStart: boolean; nudge: boolean; reactions: boolean; recap: boolean; milestones: boolean; quiet: boolean;
  lastActivity: string | null; lastDuration: number | null;
  /** Calm mode (D-022): hides points, cabin, badges, countdowns and celebrations everywhere. */
  calm: boolean; celebrations: boolean; showBadges: boolean;
  /** Panu the panda (docs/product/RIVE.md). On by default; anyone can hide it. */
  mascot: boolean;
  /** For calorie estimates only. Never leaves the phone. */
  weightKg: number | null;
  /** Lift together live: friends in private groups see you're training. null = not asked yet (asked in a workout). */
  liveShare: boolean | null;
};

const DEFAULTS: Prefs = {
  weekStart: true, nudge: true, reactions: true, recap: true, milestones: true, quiet: true, lastActivity: null, lastDuration: null,
  calm: false, celebrations: true, showBadges: true, mascot: true, weightKg: null, liveShare: null,
};

let cache: Prefs | null = null;
const listeners = new Set<() => void>();

export function readPrefs(): Prefs {
  if (cache) return cache;
  try { cache = { ...DEFAULTS, ...JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') }; } catch { cache = DEFAULTS; }
  return cache!;
}

export function writePrefs(patch: Partial<Prefs>) {
  cache = { ...readPrefs(), ...patch };
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify(cache)); } catch { /* optional */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Preferences shared by every screen: a change in settings shows up everywhere at once. */
export function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, readPrefs, readPrefs);
  const update = useCallback((patch: Partial<Prefs>) => writePrefs(patch), []);
  return [prefs, update] as const;
}

/** What the game layer may show right now. */
export function useGameUi() {
  const [p] = usePrefs();
  return { calm: p.calm, points: !p.calm, cabin: !p.calm, badges: !p.calm && p.showBadges, celebrations: !p.calm && p.celebrations, countdowns: !p.calm };
}
