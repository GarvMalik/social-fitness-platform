import { useEffect, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
import * as Crypto from 'expo-crypto';
import { newWorkout, skipRest, type LiveWorkout } from '@/data/workout';
import { copy } from '@/copy/en';
import { success } from './haptics';

// The workout in progress. It lives on the device (localStorage: expo-sqlite on native, the browser on web), one per
// account, so closing the app mid-set loses nothing. It only reaches the server when you finish.
const key = (userId: string) => `talkoot.workout.${userId}`;
const REST_KEY = 'talkoot.workout.rest';

let current: LiveWorkout | null = null;
let loadedFor: string | null = null;
let restTimer: ReturnType<typeof setTimeout> | null = null;
const subs = new Set<() => void>();

const isWorkout = (v: unknown): v is LiveWorkout =>
  !!v && typeof v === 'object' && typeof (v as LiveWorkout).id === 'string' && typeof (v as LiveWorkout).startedAt === 'string' && Array.isArray((v as LiveWorkout).exercises);

const ABANDONED_EMPTY_MS = 3 * 3_600_000;

function load(userId: string) {
  if (loadedFor === userId) return;
  loadedFor = userId;
  try {
    const v = JSON.parse(globalThis.localStorage?.getItem(key(userId)) ?? 'null');
    current = isWorkout(v) && v.userId === userId ? v : null;
  } catch { current = null; }
  // An empty workout left open for hours was never really started: tidy it away instead of "running" all night.
  if (current && current.exercises.length === 0 && Date.now() - Date.parse(current.startedAt) > ABANDONED_EMPTY_MS) { current = null; persist(); }
  if (current?.rest && current.rest.endsAt <= Date.now()) current = skipRest(current);
  scheduleRest();
}

function persist() {
  if (!loadedFor) return;
  try {
    if (current) globalThis.localStorage?.setItem(key(loadedFor), JSON.stringify(current));
    else globalThis.localStorage?.removeItem(key(loadedFor));
  } catch { /* storage is optional */ }
}

function commit(next: LiveWorkout | null) {
  current = next;
  persist();
  scheduleRest();
  subs.forEach((s) => s());
}

/** When rest runs out: a soft buzz and a spoken line, then the timer goes away. Never an alarm. */
function scheduleRest() {
  if (restTimer) clearTimeout(restTimer);
  restTimer = null;
  const rest = current?.rest;
  if (!rest) return;
  restTimer = setTimeout(() => {
    if (current?.rest?.endsAt !== rest.endsAt) return;
    success();
    AccessibilityInfo.announceForAccessibility?.(copy.workout.restDone);
    commit(skipRest(current));
  }, Math.max(0, rest.endsAt - Date.now()));
}

function readRest(): Record<string, number> {
  try { const v = JSON.parse(globalThis.localStorage?.getItem(REST_KEY) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}

export const makeId = () => Crypto.randomUUID();

export const workoutStore = {
  get: () => current,
  /** Starts a workout, or returns the one already running. */
  start(userId: string): LiveWorkout {
    load(userId);
    if (current) return current;
    const w = newWorkout(userId, makeId(), makeId());
    commit(w);
    return w;
  },
  /** Applies a reducer from data/workout. Returns false when the reducer refused (returned null). */
  update(fn: (w: LiveWorkout) => LiveWorkout | null): boolean {
    if (!current) return false;
    const next = fn(current);
    if (!next) return false;
    if (next !== current) commit(next);
    return true;
  },
  clear() { commit(null); },
  /** The rest you last chose for an exercise, so it comes back next time. */
  restFor: (exerciseId: string) => readRest()[exerciseId] ?? 0,
  rememberRest(exerciseId: string, sec: number) {
    try { globalThis.localStorage?.setItem(REST_KEY, JSON.stringify({ ...readRest(), [exerciseId]: sec })); } catch { /* optional */ }
  },
};

const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };

/** The running workout for this account, or null. */
export function useWorkout(userId: string): LiveWorkout | null {
  const get = () => { load(userId); return current; };
  return useSyncExternalStore(subscribe, get, get);
}

/** Ticks every `ms` while `active` (for the elapsed time and the rest countdown). */
export function useNow(active: boolean, ms = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [active, ms]);
  return now;
}
