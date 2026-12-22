// Workouts finished without a connection wait here and are sent later. Sending is safe to repeat: the server
// recognises the workout's client key and never saves it twice. Pure logic; storage lives in lib/workoutOutbox.
import type { CheckInOutcome } from './types.ts';
import type { WorkoutInput, WorkoutRecord } from './workout.ts';

/** WorkoutInput as stored (JSON has no Date). */
export type StoredInput = Omit<WorkoutInput, 'startedAt'> & { startedAt: string };
export type OutboxItem = { input: StoredInput; queuedAt: string; tries: number };

export const toStored = (input: WorkoutInput): StoredInput => ({ ...input, startedAt: input.startedAt.toISOString() });
export const fromStored = (s: StoredInput): WorkoutInput => ({ ...s, startedAt: new Date(s.startedAt) });

/** True for "couldn't reach the server" (worth retrying), false for an answer from the server (not worth it). */
export function isNetworkError(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false;
  const { message, code, status } = e as { message?: unknown; code?: unknown; status?: unknown };
  if (typeof code === 'string' && code.length > 0) return false;
  if (typeof status === 'number' && status >= 400 && status < 500) return false;
  return /network|fetch|timed? ?out|offline|connection|load failed|abort/i.test(String(message ?? ''));
}

/** History needs what was done; a queued workout already counts for PREVIOUS and records on this device. */
export function recordFromInput(s: StoredInput): WorkoutRecord {
  return { id: `pending:${s.clientKey}`, startedAt: s.startedAt, exercises: s.exercises.map((e) => ({ exerciseId: e.exerciseId, sets: e.sets })) };
}

export function enqueue(items: readonly OutboxItem[], input: WorkoutInput, now = new Date()): OutboxItem[] {
  const stored = toStored(input);
  return [...items.filter((i) => i.input.clientKey !== stored.clientKey), { input: stored, queuedAt: now.toISOString(), tries: 0 }];
}

export type FlushResult = {
  kept: OutboxItem[];
  sent: { item: OutboxItem; outcome: CheckInOutcome }[];
  /** The server said no (for example too old to count): kept only on this device, with the reason's message. */
  dropped: { item: OutboxItem; error: unknown }[];
};

/** Sends oldest first. The first network failure stops the round: everything left waits for the next one. */
export async function flushOutbox(items: readonly OutboxItem[], send: (input: WorkoutInput) => Promise<CheckInOutcome>): Promise<FlushResult> {
  const res: FlushResult = { kept: [], sent: [], dropped: [] };
  const queue = [...items].sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
  for (let i = 0; i < queue.length; i++) {
    const item = queue[i]!;
    try {
      res.sent.push({ item, outcome: await send(fromStored(item.input)) });
    } catch (error) {
      if (isNetworkError(error)) {
        res.kept.push({ ...item, tries: item.tries + 1 }, ...queue.slice(i + 1));
        break;
      }
      res.dropped.push({ item, error });
    }
  }
  return res;
}

/** Seconds until the next try: 15 s, 30 s, 1 min … up to 10 min, so a long outage doesn't drain the battery. */
export function retryDelay(tries: number): number {
  return Math.min(600, 15 * 2 ** Math.max(0, tries));
}
