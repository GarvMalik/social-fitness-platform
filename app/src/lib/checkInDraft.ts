import { useSyncExternalStore } from 'react';
import type { CheckInOutcome, GroupSummary } from '@/data/types';
import type { ShareStats } from '@/lib/share';

// Hand-off between the check-in modal, the camera, the workout logger and the done screen (route params are for
// small values). `share` carries what only a workout log knows (volume, records, title) onto the share card.
type State = { photoUri: string | null; outcome: CheckInOutcome | null; before: GroupSummary[] | null; share?: Partial<ShareStats> | null };
let state: State = { photoUri: null, outcome: null, before: null, share: null };
const subs = new Set<() => void>();

export const draft = {
  get: () => state,
  set(patch: Partial<State>) { state = { ...state, ...patch }; subs.forEach((s) => s()); },
  reset() { state = { photoUri: null, outcome: null, before: null, share: null }; subs.forEach((s) => s()); },
};

export function useDraft() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, draft.get, draft.get);
}
