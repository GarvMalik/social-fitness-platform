// The game layer (docs/product/GAME_DESIGN.md). Pure functions, shared by the live and demo data sources
// and the screens. Point rules mirror private.activity_points in the database: change both together.
import type { ActivityType } from '@/components/Icon';
import { effortPoints } from './effort.ts';

export const MUSCLES = ['chest', 'back', 'shoulders', 'arms', 'core', 'glutes', 'legs', 'cardio'] as const;
export type Muscle = (typeof MUSCLES)[number];
export const BIG_MUSCLES: readonly Muscle[] = ['legs', 'back', 'chest', 'glutes'];

export const POINTS = { showUp: 4, minutesPerPoint: 15, timeMax: 6, bodyMax: 4, dayMax: 14 } as const;

export type GoalMode = 'commitment' | 'points' | 'body';
export const GOAL_MODES: readonly GoalMode[] = ['commitment', 'points', 'body'];

export type GroupFocus = 'mixed' | 'gym' | 'running' | 'cycling' | 'walking' | 'yoga' | 'outdoors' | 'sport';
export const FOCUSES: readonly GroupFocus[] = ['mixed', 'gym', 'running', 'cycling', 'walking', 'yoga', 'outdoors', 'sport'];

/** Known areas only, once each, in a stable order. */
export function cleanMuscles(list: readonly string[] | null | undefined): Muscle[] {
  const set = new Set(list ?? []);
  return [...MUSCLES].filter((m) => set.has(m)).sort();
}

/** What an activity trains when the person doesn't say (same as private.default_muscles). */
export function defaultMuscles(type: ActivityType): Muscle[] {
  switch (type) {
    case 'run': case 'walk': case 'cycle': case 'sport': return ['cardio', 'legs'];
    case 'swim': return ['back', 'cardio', 'shoulders'];
    case 'yoga': return ['core'];
    case 'climb': return ['arms', 'back'];
    default: return [];
  }
}

export type PointsBreakdown = { showUp: number; time: number; body: number; total: number };

/**
 * 4 for showing up + effort (1 per 15 moderate minutes, max 6; see effort.ts) + body bonus (big areas 2, small 1,
 * max 4). Without a type the session counts as moderate, so its effort is simply its minutes.
 */
export function pointsFor(durationMin: number | null, muscles: readonly Muscle[], type: ActivityType = 'other', distanceM?: number | null): PointsBreakdown {
  const showUp = POINTS.showUp;
  const time = effortPoints(type, durationMin, distanceM);
  const raw = cleanMuscles(muscles).reduce((sum, m) => sum + (BIG_MUSCLES.includes(m) ? 2 : 1), 0);
  const body = Math.min(POINTS.bodyMax, raw);
  return { showUp, time, body, total: showUp + time + body };
}

// ---------------------------------------------------------------- group cabin (never goes down)

export const CABIN_LEVELS = [
  { name: 'Clearing', at: 0 }, { name: 'Foundation', at: 100 }, { name: 'Walls', at: 300 }, { name: 'Roof', at: 600 },
  { name: 'Sauna', at: 1000 }, { name: 'Jetty', at: 1600 }, { name: 'Lake house', at: 2500 }, { name: 'Village', at: 4000 },
] as const;

export type CabinLevel = { level: number; name: string; points: number; next: { name: string; at: number } | null; progress: number };

export function cabinLevel(points: number): CabinLevel {
  const p = Math.max(0, Math.floor(points));
  let i = 0;
  while (i + 1 < CABIN_LEVELS.length && p >= CABIN_LEVELS[i + 1]!.at) i++;
  const cur = CABIN_LEVELS[i]!;
  const next = CABIN_LEVELS[i + 1] ?? null;
  return { level: i + 1, name: cur.name, points: p, next, progress: next ? (p - cur.at) / (next.at - cur.at) : 1 };
}

/** A friendly weekly points target: 25 per member, rounded to 5. */
export function suggestedWeeklyPoints(members: number): number {
  return Math.max(10, Math.round((Math.max(1, members) * 25) / 5) * 5);
}

// ---------------------------------------------------------------- badges (personal, about exploring)

export type BadgeId = 'first' | 'photo' | 'early' | 'variety' | 'fullBody' | 'comeback' | 'rested' | 'cheer' | 'team' | 'finisher';
export const BADGES: readonly BadgeId[] = ['first', 'photo', 'early', 'variety', 'fullBody', 'comeback', 'rested', 'cheer', 'team', 'finisher'];

export type BadgeInput = {
  activities: { type: ActivityType; startedAt: string; muscles: readonly Muscle[]; photo: boolean; comeback: boolean }[];
  reactionsGiven: number;
  strongWeeksPart: number;
  seasonsFinished: number;
  restedAndBack: boolean;
};
export type Badge = { id: BadgeId; earned: boolean; progress: number; of: number };

function weekKey(iso: string): string {
  const d = new Date(iso);
  const day = (d.getDay() + 6) % 7; // Monday = 0, device time
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  return `${monday.getFullYear()}-${monday.getMonth()}-${monday.getDate()}`;
}

export function badges(input: BadgeInput): Badge[] {
  const acts = input.activities;
  const types = new Set(acts.map((a) => a.type)).size;
  const byWeek = new Map<string, Set<Muscle>>();
  for (const a of acts) {
    const k = weekKey(a.startedAt);
    const set = byWeek.get(k) ?? new Set<Muscle>();
    a.muscles.forEach((m) => set.add(m));
    byWeek.set(k, set);
  }
  const bestWeek = Math.max(0, ...[...byWeek.values()].map((s) => s.size));
  const b = (id: BadgeId, progress: number, of: number): Badge => ({ id, earned: progress >= of, progress: Math.min(progress, of), of });
  return [
    b('first', acts.length, 1),
    b('photo', acts.filter((a) => a.photo).length, 1),
    b('early', acts.filter((a) => new Date(a.startedAt).getHours() < 8).length, 1),
    b('variety', types, 5),
    b('fullBody', bestWeek, MUSCLES.length),
    b('comeback', acts.filter((a) => a.comeback).length, 1),
    b('rested', input.restedAndBack ? 1 : 0, 1),
    b('cheer', input.reactionsGiven, 10),
    b('team', input.strongWeeksPart, 5),
    b('finisher', input.seasonsFinished, 1),
  ];
}

/** Count how often each area was trained, for a heat map. */
export function muscleHeat(lists: readonly (readonly Muscle[])[]): Partial<Record<Muscle, number>> {
  const out: Partial<Record<Muscle, number>> = {};
  for (const l of lists) for (const m of l) out[m] = (out[m] ?? 0) + 1;
  return out;
}
