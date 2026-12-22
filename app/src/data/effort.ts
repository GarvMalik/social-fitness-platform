// Effort and calories for a session. Pure functions (no React Native imports), shared by the screens, both data
// sources and node:test.
//
// Effort is what counts for the group: how hard × how long, the same for everyone, so a bigger body or a fitter
// heart earns no extra points. Intensity comes from MET values (Compendium of Physical Activities, Ainsworth et al.
// 2011), by pace for walks, runs and rides. It is scaled gently (0.75×–1.5× of a moderate session) so yoga still
// counts and a hard run can't dwarf a walk. The database mirrors this in private.activity_points: change both.
//
// Calories are only shown to the person: MET × 3.5 × kg ÷ 200 per minute (the standard estimate), with the weight
// they keep on their own phone. An estimate, labelled as one.
import type { ActivityType } from '@/components/Icon';

/** Intensity without pace: a typical session of each kind. */
export const MET_BY_TYPE: Record<ActivityType, number> = {
  gym: 5, run: 9.8, walk: 3.5, cycle: 7.5, swim: 6, yoga: 2.5, sport: 7, climb: 7.5, other: 4,
};

// Speed (km/h) → MET, between which values are interpolated. Below the first and above the last they hold.
const BY_SPEED: Partial<Record<ActivityType, readonly (readonly [number, number])[]>> = {
  walk: [[3.2, 2.8], [4, 3], [4.8, 3.5], [5.6, 4.3], [6.4, 5], [7.2, 7]],
  run: [[6.4, 6], [8, 8.3], [9.7, 9.8], [10.8, 10.5], [11.3, 11], [12.9, 11.8], [14.5, 12.8], [16.1, 14.5]],
  cycle: [[12, 4], [16, 6.8], [19.3, 8], [22.5, 10], [25.7, 12]],
};

/** Activities that can be tracked with GPS: distance and pace mean something for them. */
export const TRACKABLE: readonly ActivityType[] = ['walk', 'run', 'cycle'];
export const isTrackable = (t: ActivityType) => TRACKABLE.includes(t);

/** Faster than this (m/s) between two fixes is a GPS jump, not movement. */
export const MAX_SPEED: Record<string, number> = { walk: 4, run: 9, cycle: 25 };

export const EFFORT = { moderateMet: 4, minFactor: 0.75, maxFactor: 1.5, minutesPerPoint: 15, max: 6 } as const;

export function speedKmh(distanceM: number | null | undefined, minutes: number | null | undefined): number | null {
  return distanceM && minutes && minutes > 0 ? (distanceM / 1000) / (minutes / 60) : null;
}

/** How hard the session was, in METs. */
export function metFor(type: ActivityType, minutes?: number | null, distanceM?: number | null): number {
  const table = BY_SPEED[type];
  const v = speedKmh(distanceM, minutes);
  if (!table || v === null) return MET_BY_TYPE[type];
  if (v <= table[0]![0]) return table[0]![1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i]!;
    const [x0, y0] = table[i - 1]!;
    if (v <= x1) return Math.round((y0 + ((v - x0) / (x1 - x0)) * (y1 - y0)) * 10) / 10;
  }
  return table[table.length - 1]![1];
}

/** 0.75 for gentle, 1 for moderate, up to 1.5 for hard. */
export function intensityFactor(met: number): number {
  return Math.min(EFFORT.maxFactor, Math.max(EFFORT.minFactor, met / EFFORT.moderateMet));
}

/** Minutes of moderate-effort equivalent. A session without a time counts as 30 minutes, as before. */
export function effortMinutes(type: ActivityType, minutes: number | null, distanceM?: number | null): number {
  const m = minutes ?? 30;
  return m * intensityFactor(metFor(type, m, distanceM));
}

/** The effort part of the points: 1 per 15 moderate minutes, at most 6. */
export function effortPoints(type: ActivityType, minutes: number | null, distanceM?: number | null): number {
  return Math.min(EFFORT.max, Math.round(effortMinutes(type, minutes, distanceM) / EFFORT.minutesPerPoint));
}

/** Estimated kilocalories. Null without a weight or a time. */
export function caloriesFor(type: ActivityType, minutes: number | null, weightKg: number | null | undefined, distanceM?: number | null): number | null {
  if (!weightKg || !minutes) return null;
  return Math.round((metFor(type, minutes, distanceM) * 3.5 * weightKg / 200) * minutes);
}

export const MIN_WEIGHT = 25;
export const MAX_WEIGHT = 300;
export function parseWeight(s: string): number | null {
  const n = Number(s.replace(',', '.').trim());
  return Number.isFinite(n) && n >= MIN_WEIGHT && n <= MAX_WEIGHT ? Math.round(n * 10) / 10 : null;
}

// ---------------------------------------------------------------- GPS track

export type Fix = { lat: number; lon: number; t: number; acc?: number | null };

/** Metres between two points on the earth (haversine). */
export function metresBetween(a: Pick<Fix, 'lat' | 'lon'>, b: Pick<Fix, 'lat' | 'lon'>): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Fixes worse than this (metres) are ignored: indoors and at the start the GPS wanders. */
export const MAX_ACCURACY = 35;

/**
 * Distance along a track. Each part (between pauses) is measured on its own; inaccurate fixes and jumps faster than
 * the activity allows are skipped, and steps under 3 m are left until they add up, so standing still adds nothing.
 */
export function trackDistance(parts: readonly (readonly Fix[])[], type: ActivityType): number {
  const max = MAX_SPEED[type] ?? 25;
  let total = 0;
  for (const part of parts) {
    let last: Fix | null = null;
    for (const f of part) {
      if (f.acc != null && f.acc > MAX_ACCURACY) continue;
      if (!last) { last = f; continue; }
      const d = metresBetween(last, f);
      const sec = (f.t - last.t) / 1000;
      if (sec <= 0) continue;
      if (d / sec > max) continue; // a jump: keep the old point and wait for a believable one
      if (d < 3) continue;
      total += d;
      last = f;
    }
  }
  return Math.round(total);
}

/** "5:42" per km, or null when too slow or too short to mean anything. */
export function formatPace(distanceM: number, seconds: number): string | null {
  if (distanceM < 50 || seconds <= 0) return null;
  const perKm = seconds / (distanceM / 1000);
  if (perKm > 60 * 60) return null;
  const m = Math.floor(perKm / 60);
  const s = Math.round(perKm % 60);
  return s === 60 ? `${m + 1}:00` : `${m}:${String(s).padStart(2, '0')}`;
}

/** "2.45" km with two decimals under 10 km, one above. */
export function formatKm(distanceM: number): string {
  const km = distanceM / 1000;
  return km < 10 ? km.toFixed(2) : km.toFixed(1);
}
