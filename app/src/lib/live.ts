import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { Api } from '@/data/api';
import { findExercise } from '@/data/exercises';
import { HEARTBEAT_MS, sortMates, unseenCheers, type LiveCheer } from '@/data/live';
import { useQuery } from '@/data/query';
import { currentExercise } from '@/data/workout';
import { useToast } from '@/components/Feedback';
import { copy } from '@/copy/en';
import { useApi } from './auth';
import { success } from './haptics';
import { usePrefs } from './prefs';
import { knownCustom } from './useWorkoutData';
import { useWorkout } from './workoutStore';

// Lift together live: the heartbeat that tells friends you're training, and the polling that shows who else is
// and which cheers arrived. Polling (not realtime sockets) keeps it simple and cheap; a minute's lag is fine here.

/** Mounted once in the signed-in layout. Sends a heartbeat while a workout runs and you chose to share it. */
export function useLiveHeartbeat(api: Api) {
  const w = useWorkout(api.userId);
  const [prefs] = usePrefs();
  const share = !!w && prefs.liveShare === true;
  const cur = w ? currentExercise(w) : null;
  const exercise = cur ? findExercise(cur.exerciseId, knownCustom).name : null;
  const startedAt = w?.startedAt ?? null;

  useEffect(() => {
    if (!share || !startedAt) return;
    const send = () => { api.setLive({ startedAt, exercise }).catch(() => { /* next beat retries */ }); };
    send();
    const id = setInterval(send, HEARTBEAT_MS);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') send(); });
    return () => { clearInterval(id); sub.remove(); };
  }, [api, share, startedAt, exercise]);

  // Finishing, discarding or switching sharing off ends the session right away (otherwise it fades in 3 minutes).
  const wasLive = useRef(false);
  useEffect(() => {
    if (share) { wasLive.current = true; return; }
    if (wasLive.current) { wasLive.current = false; api.setLive(null).catch(() => {}); }
  }, [api, share]);
}

/** Friends training now, refreshed every 30 seconds while the screen is open. */
export function useLiveMates() {
  const api = useApi();
  const q = useQuery(() => api.liveMates(), [api]);
  const reload = q.reload;
  useEffect(() => {
    const id = setInterval(reload, 30_000);
    return () => clearInterval(id);
  }, [reload]);
  const mates = useMemo(() => sortMates(q.data ?? []), [q.data]);
  return { mates, reload };
}

const seen = new Set<string>();

/** Cheers for the workout you're doing, polled every 10 seconds; new ones pop up as a toast with a light buzz. */
export function useIncomingCheers(active: boolean): LiveCheer[] {
  const api = useApi();
  const toast = useToast();
  const [cheers, setCheers] = useState<LiveCheer[]>([]);
  useEffect(() => {
    if (!active) return;
    let stopped = false;
    const poll = async () => {
      const list = await api.myCheers().catch(() => null);
      if (stopped || !list) return;
      setCheers(list);
      const fresh = unseenCheers(list, seen);
      for (const c of fresh) seen.add(c.id);
      const first = fresh[0];
      if (!first) return;
      success();
      toast({ message: fresh.length === 1 ? copy.workout.live.got(first.from.name, copy.reactions[first.kind].emoji) : copy.workout.live.gotMany(fresh.length) });
    };
    poll();
    const id = setInterval(poll, 10_000);
    return () => { stopped = true; clearInterval(id); };
  }, [api, active, toast]);
  return active ? cheers : [];
}
