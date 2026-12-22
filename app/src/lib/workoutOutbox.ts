import { useEffect, useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import type { Api } from '@/data/api';
import { enqueue, flushOutbox, recordFromInput, retryDelay, type FlushResult, type OutboxItem } from '@/data/outbox';
import { invalidate } from '@/data/query';
import type { WorkoutInput } from '@/data/workout';
import { localWorkouts } from '@/data/workoutLocal';
import { useToast } from '@/components/Feedback';
import { copy } from '@/copy/en';
import { errorMessage } from './errors';

// Finished workouts that could not reach the server wait on the device and are sent when the connection is back.

const listeners = new Set<() => void>();
let cache: { userId: string; items: OutboxItem[] } | null = null;

function get(userId: string): OutboxItem[] {
  if (!cache || cache.userId !== userId) cache = { userId, items: localWorkouts.outbox(userId) };
  return cache.items;
}
function set(userId: string, items: OutboxItem[]) {
  localWorkouts.saveOutbox(userId, items);
  cache = { userId, items };
  for (const l of [...listeners]) l();
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const workoutOutbox = {
  get,
  add(userId: string, input: WorkoutInput) { set(userId, enqueue(get(userId), input)); invalidate(); },
};

export function useOutbox(userId: string): OutboxItem[] {
  return useSyncExternalStore(subscribe, () => get(userId), () => get(userId));
}

let flushing = false;

/** One round of sending. Safe to call any time; concurrent calls do nothing. */
export async function syncOutbox(api: Api): Promise<FlushResult | null> {
  const items = get(api.userId);
  if (items.length === 0 || flushing) return null;
  flushing = true;
  try {
    const r = await flushOutbox(items, (input) => api.saveWorkout(input));
    // The server refused these for good (for example too old): keep the detail on this device so nothing is lost.
    for (const d of r.dropped) localWorkouts.addRecord(api.userId, { ...recordFromInput(d.item.input), id: `local-${d.item.input.clientKey}` });
    // Keep anything queued while this round was running.
    const handled = new Set([...r.sent, ...r.dropped, ...r.kept.map((item) => ({ item }))].map((x) => x.item.input.clientKey));
    set(api.userId, [...r.kept, ...get(api.userId).filter((i) => !handled.has(i.input.clientKey))]);
    if (r.sent.length > 0 || r.dropped.length > 0) invalidate();
    return r;
  } finally {
    flushing = false;
  }
}

/** Mounted once in the signed-in layout: tries on start, when the app comes back, when the web goes online, and with back-off. */
export function useOutboxSync(api: Api) {
  const pending = useOutbox(api.userId).length;
  const toast = useToast();
  useEffect(() => {
    if (pending === 0) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const run = async () => {
      clearTimeout(timer);
      const r = await syncOutbox(api).catch(() => null);
      if (stopped) return;
      if (r && r.sent.length > 0) toast({ message: copy.workout.outbox.synced(r.sent.length), icon: 'check' });
      if (r && r.dropped.length > 0) toast({ message: copy.workout.outbox.refused(errorMessage(r.dropped[0]!.error)), icon: 'info' });
      const left = get(api.userId);
      if (left.length > 0) timer = setTimeout(run, retryDelay(left[0]!.tries) * 1000);
    };
    run();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') run(); });
    const web = Platform.OS === 'web' && typeof globalThis.addEventListener === 'function';
    if (web) globalThis.addEventListener('online', run);
    return () => {
      stopped = true;
      clearTimeout(timer);
      sub.remove();
      if (web) globalThis.removeEventListener('online', run);
    };
  }, [api, pending, toast]);
}
