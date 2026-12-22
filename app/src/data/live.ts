// Lift together live: who is training right now, and cheers sent during a workout. Pure helpers.
import type { Person, ReactionKind } from './types.ts';

export const MAX_CHEERS = 3;
export const HEARTBEAT_MS = 60_000;
/** The server treats a session as live while its heartbeat is under 3 minutes old. */
export const STALE_MS = 180_000;

export type LiveState = { startedAt: string; exercise: string | null };
/** A friend training now. `sent` is what you already cheered in this session of theirs. */
export type LiveMate = { userId: string; name: string; colorIndex: number; startedAt: string; exercise: string | null; sent: ReactionKind[] };
export type LiveCheer = { id: string; from: Person & { userId: string }; kind: ReactionKind; createdAt: string };

export function canCheer(m: Pick<LiveMate, 'sent'>): boolean {
  return m.sent.length < MAX_CHEERS;
}

/** Whole minutes since the friend started, never negative (clocks differ a little). */
export function liveMinutes(startedAt: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - Date.parse(startedAt)) / 60_000));
}

/** Cheers not shown yet, oldest first, and the ids to remember. */
export function unseenCheers(cheers: readonly LiveCheer[], seen: ReadonlySet<string>): LiveCheer[] {
  return cheers.filter((c) => !seen.has(c.id)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** One entry per friend with their emojis in order: for the "cheers" strip in a workout. */
export function cheersByPerson(cheers: readonly LiveCheer[]): { userId: string; name: string; colorIndex: number; kinds: ReactionKind[] }[] {
  const map = new Map<string, { userId: string; name: string; colorIndex: number; kinds: ReactionKind[] }>();
  for (const c of [...cheers].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const e = map.get(c.from.userId) ?? { userId: c.from.userId, name: c.from.name, colorIndex: c.from.colorIndex, kinds: [] };
    e.kinds.push(c.kind);
    map.set(c.from.userId, e);
  }
  return [...map.values()];
}

/** Friends who started at most this long ago, newest first: the most recent ones are the most "together". */
export function sortMates(mates: readonly LiveMate[]): LiveMate[] {
  return [...mates].sort((a, b) => b.startedAt.localeCompare(a.startedAt) || a.name.localeCompare(b.name));
}
