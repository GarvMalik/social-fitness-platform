import { useApi } from './auth';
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
