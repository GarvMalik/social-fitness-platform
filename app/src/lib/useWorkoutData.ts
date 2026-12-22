import { useMemo } from 'react';
import { useApi } from './auth';
import { useGameUi } from './prefs';
import { groupGap, type Gap, type Routine } from '@/data/routines';
import { useQuery } from '@/data/query';
import type { Exercise } from '@/data/exercises';
import type { WorkoutRecord } from '@/data/workout';

/** Last custom list seen, so small places (the mini bar) can name a custom exercise without loading. */
export let knownCustom: Exercise[] = [];

const EMPTY: { history: WorkoutRecord[]; custom: Exercise[] } = { history: [], custom: [] };

/** Your workout history (PREVIOUS, records, Recent) and custom exercises. */
export function useWorkoutData() {
  const api = useApi();
  const q = useQuery(async () => {
    const [history, custom] = await Promise.all([api.workoutHistory(), api.customExercises()]);
    knownCustom = custom;
    return { history, custom };
  }, [api]);
  return { ...(q.data ?? EMPTY), loading: q.loading, error: q.error, reload: q.reload };
}

/** Your routines and those group mates shared. */
export function useRoutines() {
  const api = useApi();
  const q = useQuery(() => api.routines(), [api]);
  return { routines: q.data ?? NO_ROUTINES, loading: q.loading, error: q.error, reload: q.reload };
}
const NO_ROUTINES: Routine[] = [];

/** What a Full body group still needs this week. Quiet (null) in calm mode, which hides quests. */
export function useGroupGap(): Gap | null {
  const api = useApi();
  const ui = useGameUi();
  const q = useQuery(() => api.listGroups(), [api]);
  return useMemo(() => (ui.calm ? null : groupGap(q.data ?? [])), [ui.calm, q.data]);
}
