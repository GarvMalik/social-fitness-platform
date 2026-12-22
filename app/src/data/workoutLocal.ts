// On-device copy of workout detail for the live API, used while the workout tables are not deployed yet (or a
// read fails): the check-in itself is still saved and counted, and PREVIOUS and records keep working on this device.
import type { Exercise } from './exercises';
import type { OutboxItem } from './outbox';
import type { Routine } from './routines';
import type { WorkoutRecord } from './workout';

const KEEP = 100;
const key = (what: 'history' | 'custom' | 'routines' | 'outbox', userId: string) => `talkoot.workouts.${what}.${userId}`;

function read<T>(k: string): T[] {
  try { const v = JSON.parse(globalThis.localStorage?.getItem(k) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function write<T>(k: string, list: T[]) {
  try { globalThis.localStorage?.setItem(k, JSON.stringify(list)); } catch { /* storage is optional */ }
}

export const localWorkouts = {
  history: (userId: string) => read<WorkoutRecord>(key('history', userId)),
  addRecord(userId: string, r: WorkoutRecord) {
    const list = [r, ...read<WorkoutRecord>(key('history', userId)).filter((x) => x.id !== r.id)].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    write(key('history', userId), list.slice(0, KEEP));
  },
  custom: (userId: string) => read<Exercise>(key('custom', userId)),
  addCustom(userId: string, ex: Exercise) {
    write(key('custom', userId), [...read<Exercise>(key('custom', userId)).filter((x) => x.id !== ex.id), ex]);
  },
  /** Your routines, while the routines table is not deployed (live) or a read fails. */
  routines: (userId: string) => read<Routine>(key('routines', userId)),
  saveRoutines(userId: string, list: Routine[]) { write(key('routines', userId), list); },
  /** Finished workouts waiting for a connection (see data/outbox.ts). */
  outbox: (userId: string) => read<OutboxItem>(key('outbox', userId)),
  saveOutbox(userId: string, list: OutboxItem[]) { write(key('outbox', userId), list); },
};

/** Merges two newest-first lists without duplicates. */
export function mergeHistory(a: WorkoutRecord[], b: WorkoutRecord[]): WorkoutRecord[] {
  const ids = new Set(a.map((r) => r.id));
  return [...a, ...b.filter((r) => !ids.has(r.id))].sort((x, y) => y.startedAt.localeCompare(x.startedAt));
}
