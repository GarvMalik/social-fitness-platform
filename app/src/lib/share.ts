// The shareable check-in card: what goes on it and the plain-text version. Pure (no React Native imports),
// so node:test runs it. The card itself is components/ShareCard.tsx.
import type { ActivityType, FeedItem, PhotoSource } from '../data/types.ts';
import type { Muscle } from '../data/game.ts';

/**
 * Everything a share card can show. Built from a check-in (`statsFromItem`); a strength-workout log can add
 * `volumeKg`, `records` and a `title` (for example the routine name). Optional numbers only show when present.
 */
export type ShareStats = {
  activityType: ActivityType;
  startedAt: string;
  durationMin: number | null;
  muscles: readonly Muscle[];
  /** Effort points. Null hides them (calm mode, or no points for this session). */
  points: number | null;
  photo: PhotoSource | null;
  /** The person's display name, printed small on the card. */
  name: string;
  /** Total weight moved, in kg, from a workout log. */
  volumeKg?: number | null;
  /** Personal records set in this session, from a workout log. */
  records?: number | null;
  /** A heading for the session (a routine name). Defaults to the activity type. */
  title?: string | null;
};

/** Labels the summary text needs, passed in so this file stays free of the copy module's language choice. */
export type ShareLabels = {
  activity: (t: ActivityType) => string;
  muscle: (m: Muscle) => string;
  trained: (list: string) => string;
  points: (n: number) => string;
  volume: string;
  records: (n: number) => string;
  nth: (n: number) => string;
  signature: string;
};

/** Card stats from a check-in. `showPoints` is false in calm mode. */
export function statsFromItem(item: FeedItem, opts: { showPoints: boolean }, extra: Partial<ShareStats> = {}): ShareStats {
  return {
    activityType: item.activity_type,
    startedAt: item.started_at,
    durationMin: item.duration_min,
    muscles: item.muscles,
    points: opts.showPoints && item.points > 0 ? item.points : null,
    photo: item.photo,
    name: item.author.name,
    ...extra,
  };
}

/** "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "112th". */
export function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

/** "45 min", "1 h", "1 h 15 min". */
export function formatDuration(min: number): string {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

/** "7,440 kg", "980 kg", "12.5 kg". */
export function formatKg(kg: number): string {
  const rounded = kg >= 100 ? Math.round(kg) : Math.round(kg * 10) / 10;
  const [whole, frac] = String(rounded).split('.');
  return `${whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${frac ? `.${frac}` : ''} kg`;
}

/** True when a number from a workout log should be shown (present and above zero). */
export const has = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;

/**
 * Plain-text summary for "Copy text" and as the message next to a shared image. No names, no group details:
 * only what the person did, so pasting it anywhere reveals nothing about their groups.
 */
export function shareText(s: ShareStats, nth: number | null, l: ShareLabels): string {
  const head = [s.title?.trim() || l.activity(s.activityType), s.durationMin ? formatDuration(s.durationMin) : null].filter(Boolean).join(' · ');
  const lines = [head];
  const trained = s.muscles.filter((m) => m !== 'cardio');
  if (s.muscles.length) lines.push(l.trained((trained.length ? trained : s.muscles).map(l.muscle).join(', ')));
  const extra = [has(s.volumeKg) ? `${l.volume} ${formatKg(s.volumeKg)}` : null, has(s.records) ? l.records(s.records) : null].filter(Boolean);
  if (extra.length) lines.push(extra.join(' · '));
  if (has(s.points)) lines.push(l.points(s.points));
  lines.push(nth ? `${l.nth(nth)} ${l.signature}` : l.signature);
  return lines.join('\n');
}

/**
 * Where a check-in sits in the person's history: their total count minus the ones that came after it. Null when
 * the recent list we have does not reach back to this check-in (then the card shows the date instead).
 */
export function checkInNumber(total: number, id: string, startedAt: string, recentMine: readonly { id: string; started_at: string }[]): number | null {
  if (!recentMine.some((a) => a.id === id)) return null;
  const at = Date.parse(startedAt);
  const later = recentMine.filter((a) => a.id !== id && Date.parse(a.started_at) > at).length;
  const n = total - later;
  return n >= 1 ? n : null;
}
