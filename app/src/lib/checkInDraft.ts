import { useSyncExternalStore } from 'react';
import type { CheckInOutcome, GroupSummary } from '@/data/types';

// Hand-off between the check-in modal, the camera and the done screen (route params are for small values).
type State = { photoUri: string | null; outcome: CheckInOutcome | null; before: GroupSummary[] | null };
let state: State = { photoUri: null, outcome: null, before: null };
const subs = new Set<() => void>();

export const draft = {
  get: () => state,
  set(patch: Partial<State>) { state = { ...state, ...patch }; subs.forEach((s) => s()); },
  reset() { state = { photoUri: null, outcome: null, before: null }; subs.forEach((s) => s()); },
};

export function useDraft() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, draft.get, draft.get);
}
