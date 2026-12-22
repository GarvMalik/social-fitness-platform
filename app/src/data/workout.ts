// The strength logger's rules: sets, volume, previous values, personal records and the live-workout reducers.
// Pure functions (no React Native imports), shared by the screens, the store and both data sources; node:test runs them.
import { cleanMuscles, type Muscle } from './game.ts';
import { findExercise, type Equipment, type Exercise } from './exercises.ts';
import type { Visibility } from './types.ts';

/** Rest timer choices in seconds. 0 = off. */
export const REST_OPTIONS = [0, 30, 45, 60, 90, 120, 150, 180, 240, 300] as const;
export const MAX_EXERCISES = 40;
export const MAX_SETS = 50;
export const MAX_KG = 1000;
export const MAX_REPS = 1000;

// ---------------------------------------------------------------- live workout (kept on the device while you train)

/** Inputs stay strings while typing ("62," on the way to "62,5"); they are parsed for maths and on save. */
export type LiveSet = { id: string; kg: string; reps: string; done: boolean };
export type LiveExercise = {
  key: string; exerciseId: string;
  /** Seconds, 0 = off. */
  restSec: number;
  note: string;
  /** Exercises with the same number are done back to back. */
  superset: number | null;
  sets: LiveSet[];
};
export type RestTimer = { key: string; endsAt: number; total: number };
export type LiveWorkout = {
  id: string; clientKey: string; userId: string; startedAt: string;
  exercises: LiveExercise[]; rest: RestTimer | null;
  /** The routine of yours it was started from, if any (offered as "Update routine" at the end). */
  routineId?: string | null;
  /** A suggested title (the routine's name). */
  title?: string;
};

// ---------------------------------------------------------------- saved workouts

export type DoneSet = { kg: number; reps: number };
/** A finished workout as history needs it: what was done, in order. */
export type WorkoutRecord = { id: string; startedAt: string; exercises: { exerciseId: string; sets: DoneSet[] }[] };

export type WorkoutExerciseInput = {
  exerciseId: string;
  /** The custom exercise's database id, when it has one. */
  customId: string | null;
  name: string; equipment: Equipment; muscles: Muscle[];
  superset: number | null; restSec: number | null; note: string; sets: DoneSet[];
};

/** Everything needed to save a workout: it becomes a normal gym check-in plus the detail. */
export type WorkoutInput = {
  clientKey: string; title: string; startedAt: Date; durationMin: number; note: string;
  visibility: Visibility; sharePublic: boolean; muscles: Muscle[]; exercises: WorkoutExerciseInput[];
};

// ---------------------------------------------------------------- numbers

function parse(s: string): number | null {
  const t = s.trim().replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
/** Kilograms from an input: comma or dot decimals, 0–1000, two decimals at most. Empty or invalid is null. */
export function parseKg(s: string): number | null {
  const n = parse(s);
  return n === null || n < 0 ? null : Math.round(Math.min(MAX_KG, n) * 100) / 100;
}
/** Whole reps, 0–1000. Empty or invalid is null. */
export function parseReps(s: string): number | null {
  const n = parse(s);
  return n === null || n < 0 ? null : Math.min(MAX_REPS, Math.round(n));
}

/** "62.5" → "62.5", 60 → "60". */
export const formatKg = (kg: number) => String(Math.round(kg * 100) / 100);

/** Estimated one-rep max (Epley): kg × (1 + reps / 30); a single is the weight itself. 0 when there is no load. */
export function e1rm(kg: number, reps: number): number {
  if (kg <= 0 || reps <= 0) return 0;
  return Math.round((reps === 1 ? kg : kg * (1 + reps / 30)) * 100) / 100;
}

/**
 * What a set will be saved as: typed values first, then last time's value for the same set (shown as the
 * placeholder). Weight may be empty (bodyweight), reps may not.
 */
export function setValues(set: Pick<LiveSet, 'kg' | 'reps'>, prev?: DoneSet): DoneSet | null {
  const reps = parseReps(set.reps) ?? prev?.reps ?? null;
  if (reps === null || reps <= 0) return null;
  return { kg: parseKg(set.kg) ?? prev?.kg ?? 0, reps };
}

const doneValues = (s: LiveSet): DoneSet => ({ kg: parseKg(s.kg) ?? 0, reps: parseReps(s.reps) ?? 0 });

// ---------------------------------------------------------------- workout totals

export function doneSetCount(w: Pick<LiveWorkout, 'exercises'>): number {
  return w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
}

/** Total kilograms moved: weight × reps over completed sets. */
export function workoutVolume(w: Pick<LiveWorkout, 'exercises'>): number {
  const v = w.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.done).reduce((x, s) => { const d = doneValues(s); return x + d.kg * d.reps; }, 0), 0);
  return Math.round(v);
}

/** Completed sets per body area (primary areas only), for the muscle distribution. */
export function muscleSetCounts(w: Pick<LiveWorkout, 'exercises'>, custom: readonly Exercise[] = []): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {};
  for (const e of w.exercises) {
    const n = e.sets.filter((s) => s.done).length;
    if (!n) continue;
    for (const m of findExercise(e.exerciseId, custom).primary) out[m] = (out[m] ?? 0) + n;
  }
  return out;
}

/** The body areas the check-in records: primary areas of every exercise with a completed set. */
export function workoutMuscles(w: Pick<LiveWorkout, 'exercises'>, custom: readonly Exercise[] = []): Muscle[] {
  return cleanMuscles(Object.keys(muscleSetCounts(w, custom)));
}

/** The exercise you are on: the first with an unticked set, otherwise the last one. */
export function currentExercise(w: Pick<LiveWorkout, 'exercises'>): LiveExercise | null {
  return w.exercises.find((e) => e.sets.some((s) => !s.done)) ?? w.exercises[w.exercises.length - 1] ?? null;
}

// ---------------------------------------------------------------- history

/** Newest first. */
const newestFirst = (h: readonly WorkoutRecord[]) => [...h].sort((a, b) => b.startedAt.localeCompare(a.startedAt));

/** The sets from the last workout that had this exercise (the PREVIOUS column). Empty when it's new to you. */
export function previousSets(history: readonly WorkoutRecord[], exerciseId: string): DoneSet[] {
  for (const r of newestFirst(history)) {
    const e = r.exercises.find((x) => x.exerciseId === exerciseId && x.sets.length > 0);
    if (e) return e.sets;
  }
  return [];
}

/** Best estimated 1RM ever logged for this exercise; 0 when there is none (or no load). */
export function bestE1rm(history: readonly WorkoutRecord[], exerciseId: string): number {
  let best = 0;
  for (const r of history) for (const e of r.exercises) if (e.exerciseId === exerciseId) for (const s of e.sets) best = Math.max(best, e1rm(s.kg, s.reps));
  return best;
}

/** Exercise ids you used most recently, newest first, once each. */
export function recentExerciseIds(history: readonly WorkoutRecord[], limit = 8): string[] {
  const out: string[] = [];
  for (const r of newestFirst(history)) for (const e of r.exercises) {
    if (!out.includes(e.exerciseId)) out.push(e.exerciseId);
    if (out.length >= limit) return out;
  }
  return out;
}

/**
 * Completed sets that beat your previous best estimated 1RM for the exercise. A first-ever session sets the
 * baseline quietly: no trophies until there is something to beat.
 */
export function recordSetIds(ex: LiveExercise, best: number): Set<string> {
  const out = new Set<string>();
  if (best <= 0) return out;
  for (const s of ex.sets) {
    if (!s.done) continue;
    const d = doneValues(s);
    if (e1rm(d.kg, d.reps) > best) out.add(s.id);
  }
  return out;
}

/** How many completed sets in the workout beat your previous best for their exercise. */
export function workoutRecordCount(w: Pick<LiveWorkout, 'exercises'>, history: readonly WorkoutRecord[]): number {
  return w.exercises.reduce((n, ex) => n + recordSetIds(ex, bestE1rm(history, ex.exerciseId)).size, 0);
}

/** The finished workout as history keeps it (completed sets only). */
export function toRecord(w: LiveWorkout, id: string): WorkoutRecord {
  return {
    id, startedAt: w.startedAt,
    exercises: w.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.filter((s) => s.done).map(doneValues) })).filter((e) => e.sets.length > 0),
  };
}

/** What gets saved. Exercises without a completed set are left out. */
export function toInput(w: LiveWorkout, custom: readonly Exercise[], meta: Omit<WorkoutInput, 'clientKey' | 'muscles' | 'exercises'>): WorkoutInput {
  const exercises = w.exercises.filter((e) => e.sets.some((s) => s.done)).map((e): WorkoutExerciseInput => {
    const x = findExercise(e.exerciseId, custom);
    return {
      exerciseId: e.exerciseId, customId: e.exerciseId.startsWith('custom:') ? e.exerciseId.slice(7) : null,
      name: x.name, equipment: x.equipment, muscles: x.primary, superset: e.superset, restSec: e.restSec || null,
      note: e.note.trim(), sets: e.sets.filter((s) => s.done).map(doneValues),
    };
  });
  return { ...meta, clientKey: w.clientKey, muscles: workoutMuscles(w, custom), exercises };
}

// ---------------------------------------------------------------- reducers (return a new workout, never mutate)

export type MakeId = () => string;

export function newWorkout(userId: string, id: string, clientKey: string, now = new Date()): LiveWorkout {
  return { id, clientKey, userId, startedAt: now.toISOString(), exercises: [], rest: null };
}

const mapEx = (w: LiveWorkout, key: string, fn: (e: LiveExercise) => LiveExercise): LiveWorkout =>
  ({ ...w, exercises: w.exercises.map((e) => (e.key === key ? fn(e) : e)) });

const emptySets = (n: number, makeId: MakeId): LiveSet[] => Array.from({ length: n }, () => ({ id: makeId(), kg: '', reps: '', done: false }));

/** Adds exercises at the end, with as many empty sets as you did last time (1 to 6). */
export function addExercises(w: LiveWorkout, ids: readonly string[], history: readonly WorkoutRecord[], makeId: MakeId, restFor: (id: string) => number = () => 0): LiveWorkout {
  const room = MAX_EXERCISES - w.exercises.length;
  const added = ids.slice(0, Math.max(0, room)).map((exerciseId): LiveExercise => ({
    key: makeId(), exerciseId, restSec: restFor(exerciseId), note: '', superset: null,
    sets: emptySets(Math.min(6, Math.max(1, previousSets(history, exerciseId).length)), makeId),
  }));
  return { ...w, exercises: [...w.exercises, ...added] };
}

/** Swaps the exercise in place: same position, superset and rest; fresh sets. */
export function replaceExercise(w: LiveWorkout, key: string, exerciseId: string, history: readonly WorkoutRecord[], makeId: MakeId): LiveWorkout {
  return mapEx(w, key, (e) => ({ ...e, exerciseId, note: '', sets: emptySets(Math.min(6, Math.max(1, previousSets(history, exerciseId).length)), makeId) }));
}

/**
 * Fills the sets you haven't touched (not done, both fields empty) with a suggestion. Weight stays empty at 0 kg.
 * Sets that were lighter than your working weight last time (warm-ups) are left alone.
 */
export function fillSets(w: LiveWorkout, key: string, kg: number, reps: number, last: readonly DoneSet[] = []): LiveWorkout {
  const working = Math.max(0, ...last.map((s) => s.kg));
  return mapEx(w, key, (e) => {
    const sets = e.sets.map((s, i) => (s.done || s.kg !== '' || s.reps !== '' || (last[i] && last[i]!.kg < working)
      ? s : { ...s, kg: kg > 0 ? formatKg(kg) : '', reps: String(reps) }));
    return sets.every((s, i) => s === e.sets[i]) ? e : { ...e, sets };
  });
}

/** A superset with a single exercise left is no superset. */
function tidySupersets(w: LiveWorkout): LiveWorkout {
  const count = new Map<number, number>();
  for (const e of w.exercises) if (e.superset !== null) count.set(e.superset, (count.get(e.superset) ?? 0) + 1);
  if (![...count.values()].some((n) => n < 2)) return w;
  return { ...w, exercises: w.exercises.map((e) => (e.superset !== null && (count.get(e.superset) ?? 0) < 2 ? { ...e, superset: null } : e)) };
}

export function removeExercise(w: LiveWorkout, key: string): LiveWorkout {
  return tidySupersets({ ...w, exercises: w.exercises.filter((e) => e.key !== key), rest: w.rest?.key === key ? null : w.rest });
}

/** Moves an exercise up (-1) or down (+1). */
export function moveExercise(w: LiveWorkout, key: string, delta: -1 | 1): LiveWorkout {
  const i = w.exercises.findIndex((e) => e.key === key);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= w.exercises.length) return w;
  const list = [...w.exercises];
  [list[i], list[j]] = [list[j]!, list[i]!];
  return { ...w, exercises: list };
}

/** Pairs two exercises into a superset and places the second right after the first. */
export function linkSuperset(w: LiveWorkout, key: string, otherKey: string): LiveWorkout {
  const a = w.exercises.find((e) => e.key === key);
  const b = w.exercises.find((e) => e.key === otherKey);
  if (!a || !b || a === b) return w;
  const used = w.exercises.map((e) => e.superset ?? 0);
  const group = a.superset ?? b.superset ?? Math.max(0, ...used) + 1;
  const rest = w.exercises.filter((e) => e.key !== otherKey).map((e) => (e.key === key ? { ...e, superset: group } : e));
  const at = rest.findIndex((e) => e.key === key);
  rest.splice(at + 1, 0, { ...b, superset: group });
  return tidySupersets({ ...w, exercises: rest });
}

export function unlinkSuperset(w: LiveWorkout, key: string): LiveWorkout {
  return tidySupersets(mapEx(w, key, (e) => ({ ...e, superset: null })));
}

export function addSet(w: LiveWorkout, key: string, makeId: MakeId): LiveWorkout {
  return mapEx(w, key, (e) => (e.sets.length >= MAX_SETS ? e : { ...e, sets: [...e.sets, ...emptySets(1, makeId)] }));
}

export function removeSet(w: LiveWorkout, key: string, setId: string): LiveWorkout {
  return mapEx(w, key, (e) => ({ ...e, sets: e.sets.filter((s) => s.id !== setId) }));
}

export function updateSet(w: LiveWorkout, key: string, setId: string, patch: Partial<Pick<LiveSet, 'kg' | 'reps'>>): LiveWorkout {
  return mapEx(w, key, (e) => ({ ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) }));
}

/**
 * Ticks or unticks a set. Ticking fills empty fields from last time and starts the exercise's rest timer.
 * Returns null when the set can't be completed yet (no reps typed and none to copy).
 */
export function toggleSet(w: LiveWorkout, key: string, setId: string, prev: DoneSet | undefined, now = Date.now()): LiveWorkout | null {
  const ex = w.exercises.find((e) => e.key === key);
  const set = ex?.sets.find((s) => s.id === setId);
  if (!ex || !set) return w;
  if (set.done) return mapEx(w, key, (e) => ({ ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, done: false } : s)) }));
  const v = setValues(set, prev);
  if (!v) return null;
  const next = mapEx(w, key, (e) => ({ ...e, sets: e.sets.map((s) => (s.id === setId ? { ...s, kg: formatKg(v.kg), reps: String(v.reps), done: true } : s)) }));
  return ex.restSec > 0 ? { ...next, rest: { key, endsAt: now + ex.restSec * 1000, total: ex.restSec } } : next;
}

export function setRest(w: LiveWorkout, key: string, restSec: number): LiveWorkout {
  const next = mapEx(w, key, (e) => ({ ...e, restSec }));
  return restSec === 0 && w.rest?.key === key ? { ...next, rest: null } : next;
}

export function setNote(w: LiveWorkout, key: string, note: string): LiveWorkout {
  return mapEx(w, key, (e) => ({ ...e, note: note.slice(0, 280) }));
}

/** Adds or takes away rest time; never below zero. */
export function adjustRest(w: LiveWorkout, deltaSec: number, now = Date.now()): LiveWorkout {
  if (!w.rest) return w;
  const endsAt = Math.max(now, w.rest.endsAt + deltaSec * 1000);
  return { ...w, rest: { ...w.rest, endsAt, total: Math.max(1, w.rest.total + deltaSec) } };
}

export function skipRest(w: LiveWorkout): LiveWorkout {
  return w.rest ? { ...w, rest: null } : w;
}

// ---------------------------------------------------------------- time

/** "4 s", "12 min 05 s", "1 h 05 min". */
export function formatElapsed(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h} h ${String(m).padStart(2, '0')} min`;
  if (m > 0) return `${m} min ${String(sec).padStart(2, '0')} s`;
  return `${sec} s`;
}

/** "1:30" for a countdown. */
export function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Whole minutes for the check-in: at least 1. */
export const durationMinutes = (startedAt: string, now = Date.now()) => Math.max(1, Math.round((now - Date.parse(startedAt)) / 60_000));
