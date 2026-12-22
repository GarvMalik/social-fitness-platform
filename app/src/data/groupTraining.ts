// Training together: a group's week of logged strength workouts, as totals only (never anyone's weights).
// The server computes it in `group_training_summary`; `summarize` mirrors those rules for the demo and the tests.
import { MUSCLES, type Muscle } from './game.ts';
import { e1rm } from './workout.ts';

export type TrainingMember = { userId: string; sessions: number; minutes: number; sets: number; areas: Muscle[]; bests: number };
export type TrainingTogether = { a: string; b: string; times: number; at: string };
export type TrainingFavourite = { exerciseId: string; name: string; people: number };
export type GroupTraining = {
  people: number; sessions: number; minutes: number; sets: number;
  /** Only when at least three people contributed. */
  volumeKg: number | null;
  areas: Muscle[]; members: TrainingMember[]; favourites: TrainingFavourite[]; together: TrainingTogether[];
};

export const MIN_VOLUME_PEOPLE = 3;
export const TOGETHER_MIN = 10;
/** Body areas a strength week can cover (cardio is not one). */
export const STRENGTH_AREAS: readonly Muscle[] = MUSCLES.filter((m) => m !== 'cardio');

const isMuscle = (m: unknown): m is Muscle => typeof m === 'string' && (MUSCLES as readonly string[]).includes(m);
const num = (v: unknown) => (typeof v === 'number' ? v : Number(v ?? 0)) || 0;

/** From the RPC's JSON (snake_case, numbers possibly as strings). */
export function parseGroupTraining(raw: unknown): GroupTraining {
  const r = (raw ?? {}) as Record<string, unknown>;
  const arr = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]) : []);
  return {
    people: num(r.people), sessions: num(r.sessions), minutes: num(r.minutes), sets: num(r.sets),
    volumeKg: r.volume_kg == null ? null : num(r.volume_kg),
    areas: (Array.isArray(r.areas) ? r.areas : []).filter(isMuscle),
    members: arr(r.members).map((m) => ({
      userId: String(m.user_id), sessions: num(m.sessions), minutes: num(m.minutes), sets: num(m.sets),
      areas: (Array.isArray(m.areas) ? m.areas : []).filter(isMuscle), bests: num(m.bests),
    })),
    favourites: arr(r.favourites).map((f) => ({ exerciseId: String(f.exercise_id), name: String(f.name), people: num(f.people) })),
    together: arr(r.together).map((p) => ({ a: String(p.a), b: String(p.b), times: num(p.times), at: String(p.at) })),
  };
}

export type TrainingInput = {
  userId: string; startedAt: string; durationMin: number;
  exercises: { exerciseId: string; name: string; muscles: Muscle[]; sets: { kg: number; reps: number }[] }[];
};

/** Same rules as the server: `week` are the shared workouts in range, `before` everyone's earlier ones (for bests). */
export function summarize(week: readonly TrainingInput[], before: readonly TrainingInput[] = []): GroupTraining {
  const bestOf = (list: readonly TrainingInput[], user: string, ex: string) => {
    let best = 0;
    for (const w of list) if (w.userId === user) for (const e of w.exercises) if (e.exerciseId === ex) for (const s of e.sets) best = Math.max(best, e1rm(s.kg, s.reps));
    return best;
  };
  const users = [...new Set(week.map((w) => w.userId))];
  const members: TrainingMember[] = users.map((u) => {
    const mine = week.filter((w) => w.userId === u);
    const exIds = [...new Set(mine.flatMap((w) => w.exercises.map((e) => e.exerciseId)))];
    const bests = exIds.filter((id) => {
      const now = bestOf(mine, u, id); const then = bestOf(before, u, id);
      return now > 0 && then > 0 && now > then;
    }).length;
    return {
      userId: u, sessions: mine.length, minutes: mine.reduce((n, w) => n + w.durationMin, 0),
      sets: mine.reduce((n, w) => n + w.exercises.reduce((k, e) => k + e.sets.length, 0), 0),
      areas: [...new Set(mine.flatMap((w) => w.exercises.flatMap((e) => e.muscles)))], bests,
    };
  }).sort((a, b) => b.sessions - a.sessions || b.minutes - a.minutes);

  const favMap = new Map<string, { name: string; people: Set<string>; sets: number }>();
  for (const w of week) for (const e of w.exercises) {
    if (e.exerciseId.startsWith('custom:')) continue;
    const f = favMap.get(e.exerciseId) ?? { name: e.name, people: new Set(), sets: 0 };
    f.people.add(w.userId); f.sets += e.sets.length;
    favMap.set(e.exerciseId, f);
  }
  const favourites = [...favMap].filter(([, f]) => f.people.size >= 2)
    .sort(([, a], [, b]) => b.people.size - a.people.size || b.sets - a.sets || a.name.localeCompare(b.name))
    .slice(0, 5).map(([exerciseId, f]) => ({ exerciseId, name: f.name, people: f.people.size }));

  const pairs = new Map<string, TrainingTogether>();
  for (const x of week) for (const y of week) {
    if (!(x.userId < y.userId)) continue;
    const xs = Date.parse(x.startedAt), ys = Date.parse(y.startedAt);
    const overlap = Math.min(xs + x.durationMin * 60_000, ys + y.durationMin * 60_000) - Math.max(xs, ys);
    if (overlap < TOGETHER_MIN * 60_000) continue;
    const key = `${x.userId}|${y.userId}`;
    const at = new Date(Math.max(xs, ys)).toISOString();
    const p = pairs.get(key);
    pairs.set(key, p ? { ...p, times: p.times + 1, at: p.at > at ? p.at : at } : { a: x.userId, b: y.userId, times: 1, at });
  }

  const allSets = week.flatMap((w) => w.exercises.flatMap((e) => e.sets));
  return {
    people: users.length, sessions: week.length, minutes: members.reduce((n, m) => n + m.minutes, 0), sets: allSets.length,
    volumeKg: users.length >= MIN_VOLUME_PEOPLE ? Math.round(allSets.reduce((n, s) => n + s.kg * s.reps, 0)) : null,
    areas: [...new Set(members.flatMap((m) => m.areas))],
    members, favourites,
    together: [...pairs.values()].sort((a, b) => b.at.localeCompare(a.at)),
  };
}

/** Start (inclusive) and end (exclusive) of a local Monday-to-Sunday week; `offset` -1 is last week. */
export function weekRange(now: Date, offset = 0): { from: Date; to: Date } {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const back = (d.getDay() + 6) % 7;
  const from = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back + offset * 7);
  const to = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 7);
  return { from, to };
}

export function strengthAreasCovered(s: Pick<GroupTraining, 'areas'>): Muscle[] {
  return STRENGTH_AREAS.filter((a) => s.areas.includes(a));
}

/** "18.4 t" or "740 kg". */
export function formatLoad(kg: number): string {
  if (kg >= 1000) return `${(Math.round(kg / 100) / 10).toLocaleString('en-US')} t`;
  return `${Math.round(kg).toLocaleString('en-US')} kg`;
}

export type LoadThing = 'whale' | 'bus' | 'car' | 'piano' | 'bike';
const THINGS: { key: LoadThing; kg: number }[] = [
  { key: 'whale', kg: 150_000 }, { key: 'bus', kg: 12_000 }, { key: 'car', kg: 1_500 }, { key: 'piano', kg: 400 }, { key: 'bike', kg: 10 },
];

/** A playful size for a total: the biggest thing that fits at least twice (or once for whales). */
export function loadComparison(kg: number): { thing: LoadThing; count: number } | null {
  if (kg < 20) return null;
  for (const t of THINGS) {
    const n = kg / t.kg;
    if (n >= (t.key === 'whale' ? 1 : 2)) return { thing: t.key, count: n >= 10 ? Math.round(n) : Math.round(n * 10) / 10 };
  }
  return null;
}

export type TogetherMoment = { people: string[]; at: string };

/**
 * Pairs that trained at the same time on the same day, merged into one moment ("You, Aino and Mikko").
 * You come first in a moment, and moments with you come first; then the most recent.
 */
export function togetherMoments(list: readonly TrainingTogether[], me: string): TogetherMoment[] {
  const dayKey = (iso: string) => new Date(iso).toDateString();
  const byDay = new Map<string, TrainingTogether[]>();
  for (const p of list) byDay.set(dayKey(p.at), [...(byDay.get(dayKey(p.at)) ?? []), p]);
  const out: TogetherMoment[] = [];
  for (const pairs of byDay.values()) {
    const groups: { people: Set<string>; at: string }[] = [];
    for (const p of pairs) {
      const hits = groups.filter((g) => g.people.has(p.a) || g.people.has(p.b));
      const merged = { people: new Set([p.a, p.b, ...hits.flatMap((g) => [...g.people])]), at: [p.at, ...hits.map((g) => g.at)].sort().at(-1)! };
      for (const h of hits) groups.splice(groups.indexOf(h), 1);
      groups.push(merged);
    }
    for (const g of groups) {
      const people = [...g.people].sort((x, y) => (x === me ? -1 : y === me ? 1 : x.localeCompare(y)));
      out.push({ people, at: g.at });
    }
  }
  const mine = (m: TogetherMoment) => (m.people.includes(me) ? 1 : 0);
  return out.sort((x, y) => mine(y) - mine(x) || y.at.localeCompare(x.at));
}
