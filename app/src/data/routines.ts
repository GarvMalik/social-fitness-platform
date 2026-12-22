// Routines (saved plans) and the "your group still needs" suggestion. Pure functions, no React or storage.
import { EXERCISES, findExercise, type Equipment, type Exercise } from './exercises.ts';
import { MUSCLES, type Muscle } from './game.ts';
import type { GroupSummary } from './types.ts';
import { MAX_EXERCISES, recentExerciseIds, type LiveExercise, type LiveWorkout, type MakeId, type WorkoutRecord } from './workout.ts';

export const MAX_ROUTINE_SETS = 20;
export const MAX_ROUTINES = 50;

/** One exercise in a plan. A plan holds no weights or reps, so sharing it never shares anyone's numbers. */
export type RoutineExercise = { exerciseId: string; name: string; equipment: Equipment; sets: number; restSec: number; superset: number | null };
export type RoutineOwner = { id: string; name: string; colorIndex: number };
/** `owner` is null for your own routines, and the group mate who shared it otherwise. */
export type Routine = { id: string; name: string; exercises: RoutineExercise[]; shared: boolean; updatedAt: string; owner: RoutineOwner | null };
export type RoutineInput = { id: string | null; name: string; exercises: RoutineExercise[]; shared: boolean };

/** The plan behind a workout: its exercises in order, with as many sets as you had (1 to 20). */
export function routineFromWorkout(w: LiveWorkout, custom: readonly Exercise[]): RoutineExercise[] {
  return w.exercises.slice(0, MAX_EXERCISES).map((e) => {
    const x = findExercise(e.exerciseId, custom);
    return {
      exerciseId: e.exerciseId, name: x.name, equipment: x.equipment,
      sets: Math.min(MAX_ROUTINE_SETS, Math.max(1, e.sets.length)), restSec: e.restSec, superset: e.superset,
    };
  });
}

/** Whether an exercise id can be shown by this person: library exercises always, custom ones only if they own them. */
export function knownExercise(id: string, custom: readonly Exercise[]): boolean {
  return id.startsWith('custom:') ? custom.some((c) => c.id === id) : EXERCISES.some((e) => e.id === id);
}

/**
 * Fills an empty workout from a plan. Custom exercises you don't have (someone else's) are left out and counted
 * in `skipped`. Supersets that lose a partner this way are dissolved.
 */
export function startFromRoutine(w: LiveWorkout, r: Routine, custom: readonly Exercise[], makeId: MakeId): { workout: LiveWorkout; skipped: number } {
  const usable = r.exercises.filter((e) => knownExercise(e.exerciseId, custom)).slice(0, MAX_EXERCISES);
  const exercises: LiveExercise[] = usable.map((e) => ({
    key: makeId(), exerciseId: e.exerciseId, restSec: e.restSec, note: '', superset: e.superset,
    sets: Array.from({ length: Math.min(MAX_ROUTINE_SETS, Math.max(1, e.sets)) }, () => ({ id: makeId(), kg: '', reps: '', done: false })),
  }));
  const counts = new Map<number, number>();
  for (const e of exercises) if (e.superset !== null) counts.set(e.superset, (counts.get(e.superset) ?? 0) + 1);
  const clean = exercises.map((e) => (e.superset !== null && (counts.get(e.superset) ?? 0) < 2 ? { ...e, superset: null } : e));
  return { workout: { ...w, routineId: r.owner ? null : r.id, title: r.name, exercises: clean }, skipped: r.exercises.length - usable.length };
}

/** "Squat, Bench press and 2 more" */
export function routineSummary(r: Pick<Routine, 'exercises'>, more: (n: number) => string): string {
  const names = r.exercises.slice(0, 2).map((e) => e.name).join(', ');
  const rest = r.exercises.length - 2;
  return rest > 0 ? `${names} ${more(rest)}` : names;
}

export function routineSetCount(r: Pick<Routine, 'exercises'>): number {
  return r.exercises.reduce((n, e) => n + e.sets, 0);
}

// ---------------------------------------------------------------- your group still needs

export type Gap = { groupId: string; groupName: string; missing: Muscle[] };

/**
 * For a group playing Full body this week: the body areas nobody has trained yet. The first such group wins
 * (groups arrive in the order the person sees them). Null when there is nothing to fill, so the UI stays quiet.
 */
export function groupGap(groups: readonly GroupSummary[]): Gap | null {
  for (const g of groups) {
    if (!g.season || g.season.status !== 'active' || g.season.goal_mode !== 'body' || !g.thisWeek) continue;
    const have = new Set(g.thisWeek.muscles);
    const missing = MUSCLES.filter((m) => !have.has(m));
    if (missing.length > 0 && missing.length < MUSCLES.length) return { groupId: g.id, groupName: g.name, missing };
  }
  return null;
}

/** The gap minus what this workout already plans to train. */
export function remainingGap(gap: Gap | null, w: LiveWorkout | null, custom: readonly Exercise[]): Muscle[] {
  if (!gap) return [];
  const planned = new Set(w ? w.exercises.flatMap((e) => findExercise(e.exerciseId, custom).primary) : []);
  return gap.missing.filter((m) => !planned.has(m));
}

/**
 * Up to `limit` exercises that train the missing areas, taking turns between areas so each one gets a suggestion.
 * Within an area, exercises you have done before come first (most recent first), then the rest by name.
 */
export function gapExercises(missing: readonly Muscle[], list: readonly Exercise[], history: readonly WorkoutRecord[], limit = 6): Exercise[] {
  const recent = recentExerciseIds(history, 50);
  const rank = (e: Exercise) => { const i = recent.indexOf(e.id); return i < 0 ? Number.MAX_SAFE_INTEGER : i; };
  const queues = missing.map((m) => list.filter((e) => e.primary.includes(m)).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)));
  const out: Exercise[] = [];
  const seen = new Set<string>();
  for (let round = 0; out.length < limit && queues.some((q) => q.length > round); round++) {
    for (const q of queues) {
      const e = q[round];
      if (e && !seen.has(e.id) && out.length < limit) { seen.add(e.id); out.push(e); }
    }
  }
  return out;
}
