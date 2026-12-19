import { useSyncExternalStore } from 'react';
import * as Location from 'expo-location';
import * as Crypto from 'expo-crypto';
import type { ActivityType } from '@/components/Icon';
import { trackDistance, type Fix } from '@/data/effort';

// The walk, run or ride being tracked. GPS fixes are kept on the device only, to measure distance and pace; the route
// itself is never uploaded. Tracking runs while the app is open (foreground location): the screen stays awake on the
// tracking screen, and a phone that locks pauses the measuring, not the clock.
const KEY = 'talkoot.track';

export type Track = {
  id: string; clientKey: string; type: ActivityType; startedAt: string;
  /** One list of fixes per stretch between pauses, so a pause never counts as distance. */
  parts: Fix[][];
  status: 'running' | 'paused';
  /** Time moving before the current stretch, and when the current stretch began. */
  activeMs: number; resumedAt: number | null;
};

let current: Track | null = null;
let loaded = false;
let watcher: Location.LocationSubscription | null = null;
let lastSave = 0;
const subs = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? 'null') as Track | null;
    // After a restart nothing is watching any more: keep what was measured and wait for Resume.
    current = v && typeof v.id === 'string' && Array.isArray(v.parts) ? pauseAt(v, lastFixTime(v) ?? Date.now()) : null;
  } catch { current = null; }
}

const lastFixTime = (t: Track) => t.parts.at(-1)?.at(-1)?.t ?? null;
const pauseAt = (t: Track, at: number): Track =>
  t.status === 'running' && t.resumedAt !== null ? { ...t, status: 'paused', activeMs: t.activeMs + Math.max(0, at - t.resumedAt), resumedAt: null } : t;

function save(force = false) {
  const now = Date.now();
  if (!force && now - lastSave < 10_000) return; // a long run has thousands of fixes: write every 10 s, not every fix
  lastSave = now;
  try {
    if (current) globalThis.localStorage?.setItem(KEY, JSON.stringify(current));
    else globalThis.localStorage?.removeItem(KEY);
  } catch { /* storage is optional */ }
}

function commit(next: Track | null, force = true) {
  current = next;
  save(force);
  subs.forEach((s) => s());
}

function onFix(loc: Location.LocationObject) {
  if (!current || current.status !== 'running') return;
  const fix: Fix = { lat: loc.coords.latitude, lon: loc.coords.longitude, t: loc.timestamp || Date.now(), acc: loc.coords.accuracy };
  const parts = current.parts.slice();
  parts[parts.length - 1] = [...(parts.at(-1) ?? []), fix];
  commit({ ...current, parts }, false);
}

async function watch() {
  stopWatching();
  watcher = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5, timeInterval: 2000 },
    onFix,
  );
}

function stopWatching() {
  watcher?.remove();
  watcher = null;
}

export type StartResult = 'ok' | 'denied' | 'unavailable';

async function permission(): Promise<StartResult> {
  try {
    const p = await Location.requestForegroundPermissionsAsync();
    return p.granted ? 'ok' : 'denied';
  } catch { return 'unavailable'; }
}

export const trackStore = {
  get: () => { load(); return current; },
  /** Asks for location (while using the app) and starts measuring. */
  async start(type: ActivityType): Promise<StartResult> {
    load();
    const ok = await permission();
    if (ok !== 'ok') return ok;
    const now = Date.now();
    commit({ id: Crypto.randomUUID(), clientKey: Crypto.randomUUID(), type, startedAt: new Date(now).toISOString(), parts: [[]], status: 'running', activeMs: 0, resumedAt: now });
    try { await watch(); } catch { commit(null); return 'unavailable'; }
    return 'ok';
  },
  pause() {
    if (!current || current.status !== 'running') return;
    stopWatching();
    commit(pauseAt(current, Date.now()));
  },
  async resume(): Promise<StartResult> {
    if (!current || current.status !== 'paused') return 'ok';
    const ok = await permission();
    if (ok !== 'ok') return ok;
    commit({ ...current, status: 'running', resumedAt: Date.now(), parts: [...current.parts, []] });
    try { await watch(); } catch { this.pause(); return 'unavailable'; }
    return 'ok';
  },
  /** Stops measuring and keeps the result for the finish screen. */
  stop() { this.pause(); },
  clear() { stopWatching(); commit(null); },
};

/** Moving time so far, in milliseconds. */
export const activeMs = (t: Track, now = Date.now()) => t.activeMs + (t.status === 'running' && t.resumedAt !== null ? now - t.resumedAt : 0);
export const distanceOf = (t: Track) => trackDistance(t.parts, t.type);

const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
export function useTrack(): Track | null {
  return useSyncExternalStore(subscribe, trackStore.get, trackStore.get);
}
