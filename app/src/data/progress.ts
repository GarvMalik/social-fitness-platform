// Progress for one exercise: past sessions, personal bests, and a gentle "next step" suggestion.
// Pure functions over WorkoutRecord history; the numbers never leave the device's own history.
import type { Equipment } from './exercises.ts';
import { e1rm, type DoneSet, type WorkoutRecord } from './workout.ts';

export type Session = {
  workoutId: string; startedAt: string; sets: DoneSet[];
  /** The set with the best estimated one-rep max (or most reps, without load). */
  best: DoneSet; e1rm: number; volume: number; heaviest: number; reps: number;
};

/** Every session with this exercise, oldest first (two entries of the same exercise in one workout are merged). */
export function exerciseSessions(history: readonly WorkoutRecord[], exerciseId: string): Session[] {
  const out: Session[] = [];
  for (const r of history) {
    const sets = r.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets).filter((s) => s.reps > 0);
    if (sets.length === 0) continue;
    const best = sets.reduce((a, b) => {
      const ea = e1rm(a.kg, a.reps), eb = e1rm(b.kg, b.reps);
      return eb > ea || (eb === ea && b.reps > a.reps) ? b : a;
    });
    out.push({
      workoutId: r.id, startedAt: r.startedAt, sets, best, e1rm: e1rm(best.kg, best.reps),
      volume: sets.reduce((n, s) => n + s.kg * s.reps, 0), heaviest: Math.max(...sets.map((s) => s.kg)), reps: sets.reduce((n, s) => n + s.reps, 0),
    });
  }
  return out.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}

export type Bests = { e1rm: Session | null; heaviest: Session | null; mostReps: Session | null; volume: Session | null; sessions: number };

/** Personal bests; ties go to the earliest session (the day you first did it). */
export function exerciseBests(sessions: readonly Session[]): Bests {
  const top = (score: (s: Session) => number) =>
    sessions.reduce<Session | null>((best, s) => (score(s) > 0 && (!best || score(s) > score(best)) ? s : best), null);
  return {
    e1rm: top((s) => s.e1rm), heaviest: top((s) => s.heaviest),
    mostReps: top((s) => Math.max(...s.sets.map((x) => x.reps))), volume: top((s) => s.volume), sessions: sessions.length,
  };
}

/** Change in estimated 1RM between the first and the latest session of the last `days` days (null with fewer than 2). */
export function trend(sessions: readonly Session[], days = 56, now = new Date()): { from: number; to: number; change: number } | null {
  const since = now.getTime() - days * 86_400_000;
  const recent = sessions.filter((s) => Date.parse(s.startedAt) >= since && s.e1rm > 0);
  if (recent.length < 2) return null;
  const from = recent[0]!.e1rm, to = recent[recent.length - 1]!.e1rm;
  return { from, to, change: Math.round((to - from) * 10) / 10 };
}

/** The smallest sensible jump for the equipment. */
export function increment(equipment: Equipment): number {
  return equipment === 'dumbbell' || equipment === 'kettlebell' ? 2 : equipment === 'band' || equipment === 'other' ? 1 : 2.5;
}

export const REP_CEILING = 10;
export const COMEBACK_DAYS = 42;

export type NextStep =
  | { kind: 'reps'; kg: number; reps: number; last: DoneSet[] }
  | { kind: 'weight'; kg: number; reps: number; last: DoneSet[] }
  | { kind: 'repeat'; kg: number; reps: number; last: DoneSet[]; daysAway: number };

/**
 * Double progression, kept simple enough to explain in one line: add a rep at the same weight until every working
 * set reaches 10 reps, then add the smallest weight step and go back to 8. Bodyweight work just adds a rep. After six
 * weeks away it suggests repeating last time instead, so coming back never starts with a struggle.
 */
export function nextStep(sessions: readonly Session[], equipment: Equipment, now = new Date()): NextStep | null {
  const last = sessions[sessions.length - 1];
  if (!last) return null;
  const kg = last.heaviest;
  const working = last.sets.filter((s) => s.kg === kg);
  const reps = Math.min(...working.map((s) => s.reps));
  const daysAway = Math.floor((now.getTime() - Date.parse(last.startedAt)) / 86_400_000);
  if (daysAway >= COMEBACK_DAYS) return { kind: 'repeat', kg, reps, last: last.sets, daysAway };
  if (kg > 0 && reps >= REP_CEILING) return { kind: 'weight', kg: Math.round((kg + increment(equipment)) * 100) / 100, reps: 8, last: last.sets };
  return { kind: 'reps', kg, reps: Math.min(reps + 1, 1000), last: last.sets };
}

/** Points for a small line chart: x in 0..1 by time, y in 0..1 between the lowest and highest value. */
export function chartPoints(sessions: readonly Session[], value: (s: Session) => number): { x: number; y: number; v: number }[] {
  const pts = sessions.map((s) => ({ t: Date.parse(s.startedAt), v: value(s) })).filter((p) => p.v > 0);
  if (pts.length === 0) return [];
  const t0 = pts[0]!.t, t1 = pts[pts.length - 1]!.t;
  const lo = Math.min(...pts.map((p) => p.v)), hi = Math.max(...pts.map((p) => p.v));
  return pts.map((p) => ({ x: t1 === t0 ? 0.5 : (p.t - t0) / (t1 - t0), y: hi === lo ? 0.5 : (p.v - lo) / (hi - lo), v: p.v }));
}

/** Exercises you have logged, most sessions first, with their latest best set. For "Your lifts". */
export function loggedExercises(history: readonly WorkoutRecord[]): { exerciseId: string; sessions: number; lastAt: string }[] {
  const map = new Map<string, { sessions: number; lastAt: string }>();
  for (const r of history) {
    for (const id of new Set(r.exercises.filter((e) => e.sets.length > 0).map((e) => e.exerciseId))) {
      const m = map.get(id);
      if (!m) map.set(id, { sessions: 1, lastAt: r.startedAt });
      else { m.sessions++; if (r.startedAt > m.lastAt) m.lastAt = r.startedAt; }
    }
  }
  return [...map].map(([exerciseId, m]) => ({ exerciseId, ...m })).sort((a, b) => b.sessions - a.sessions || b.lastAt.localeCompare(a.lastAt));
}
