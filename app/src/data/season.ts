// Pure season maths, mirroring private.season_week() in the database. No React Native imports (node:test runs it).
import type { MemberWeek, Season, WeekStatus } from './types.ts';
import type { GoalMode } from './game.ts';

const DAY = 86_400_000;

/** Calendar date (YYYY-MM-DD) of `at` in an IANA time zone. */
export function localDate(timeZone: string, at: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
}

function toUtc(date: string): number {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
}

export function addDays(date: string, days: number): string {
  return new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10);
}

/** 1-based week of `date` in a season starting on `startsOn` (may be < 1 or > weeks). Same as the SQL. */
export function seasonWeek(startsOn: string, date: string): number {
  return Math.floor((toUtc(date) - toUtc(startsOn)) / DAY / 7) + 1;
}

export function currentWeek(season: Pick<Season, 'starts_on' | 'timezone'>, at: Date = new Date()): number {
  return seasonWeek(season.starts_on, localDate(season.timezone, at));
}

/** Monday on or before `date` (ISO weeks). */
export function mondayOf(date: string): string {
  const dow = (new Date(toUtc(date)).getUTCDay() + 6) % 7; // Monday = 0
  return addDays(date, -dow);
}

export function weekDates(startsOn: string, week: number): { start: string; end: string } {
  const start = addDays(startsOn, (week - 1) * 7);
  return { start, end: addDays(start, 6) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "8–14 Dec" or "29 Dec – 4 Jan". */
export function formatRange(start: string, end: string): string {
  const [, sm, sd] = start.split('-').map(Number) as [number, number, number];
  const [, em, ed] = end.split('-').map(Number) as [number, number, number];
  return sm === em ? `${sd}–${ed} ${MONTHS[em - 1]}` : `${sd} ${MONTHS[sm - 1]} – ${ed} ${MONTHS[em - 1]}`;
}

export function formatDay(date: string): string {
  const [, m, d] = date.split('-').map(Number) as [number, number, number];
  return `${d} ${MONTHS[m - 1]}`;
}

/** Days left in the current season week, counting today (7 on Monday, 1 on Sunday). */
export function daysLeftInWeek(season: Pick<Season, 'starts_on' | 'timezone'>, at: Date = new Date()): number {
  const today = localDate(season.timezone, at);
  const week = seasonWeek(season.starts_on, today);
  const { end } = weekDates(season.starts_on, week);
  return Math.round((toUtc(end) - toUtc(today)) / DAY) + 1;
}

/** Strong weeks so far: finished weeks plus the current one if it is already strong. */
export function strongWeeksSoFar(weeks: WeekStatus[], current: number | null): number {
  return weeks.filter((w) => w.strong && (current === null || w.week <= current)).length;
}

/** Can the season target still be reached if every remaining week is strong? */
export function targetStillReachable(season: Pick<Season, 'weeks' | 'target_strong_weeks'>, weeks: WeekStatus[], current: number): boolean {
  const done = weeks.filter((w) => w.strong && w.week < current).length;
  const remaining = Math.max(0, season.weeks - current + 1);
  return done + remaining >= season.target_strong_weeks;
}

export type ThreadState = 'met' | 'progress' | 'paused' | 'notYet' | 'uncommitted' | 'future';

/** How one member's thread looks in one week. Missed weeks are neutral ("notYet"), never an error. */
export function threadState(mw: MemberWeek | undefined, week: number, current: number | null, mode: GoalMode = 'commitment'): ThreadState {
  if (current !== null && week > current) return mw?.paused ? 'paused' : 'future';
  if (!mw) return 'uncommitted';
  if (mw.paused) return 'paused';
  if (mw.commitment === null && mode === 'commitment') return 'uncommitted';
  if (mw.met) return 'met';
  return mw.counted > 0 ? 'progress' : 'notYet';
}

export type Milestone = { id: 'first_strong' | 'full_house' | 'halfway' | 'target' | 'season_done'; achieved: boolean; week: number | null };

/** The few group-level milestones (gamification framework: few, all group-level, no collection grind). */
export function milestones(season: Pick<Season, 'weeks' | 'target_strong_weeks' | 'status'>, weeks: WeekStatus[], current: number | null): Milestone[] {
  const done = weeks.filter((w) => current === null || w.week <= current);
  const firstStrong = done.find((w) => w.strong);
  const fullHouse = done.find((w) => w.full_week);
  let strong = 0; let targetWeek: number | null = null;
  for (const w of done) { if (w.strong) { strong++; if (strong === season.target_strong_weeks && targetWeek === null) targetWeek = w.week; } }
  const halfway = Math.ceil(season.weeks / 2);
  return [
    { id: 'first_strong', achieved: !!firstStrong, week: firstStrong?.week ?? null },
    { id: 'full_house', achieved: !!fullHouse, week: fullHouse?.week ?? null },
    { id: 'halfway', achieved: current !== null && current > halfway, week: current !== null && current > halfway ? halfway : null },
    { id: 'target', achieved: targetWeek !== null, week: targetWeek },
    { id: 'season_done', achieved: season.status === 'ended' || (current !== null && current > season.weeks), week: null },
  ];
}

/** Sessions still needed this week for a member to meet their commitment (0 when met, paused or uncommitted). */
export function sessionsToGo(mw: MemberWeek | null | undefined, mode: GoalMode = 'commitment'): number {
  if (!mw || mw.paused) return 0;
  const goal = mw.commitment ?? (mode === 'commitment' ? null : 1);
  if (goal === null) return 0;
  return Math.max(0, goal - mw.counted);
}

/** How many more members must meet their commitment for the week to be strong. */
export function membersNeededForStrong(w: WeekStatus | null | undefined, thresholdPct: number): number {
  if (!w || w.expected === 0) return 0;
  const needed = Math.ceil((thresholdPct * w.expected) / 100);
  return Math.max(0, needed - w.met);
}

export type Quest = { mode: GoalMode; current: number; target: number; remaining: number; done: boolean };

/** The group's goal for one week, in whatever unit the season's goal mode uses (people, points or body areas). */
export function weekQuest(season: Pick<Season, 'goal_mode' | 'threshold_pct' | 'weekly_points' | 'body_target'>, w: WeekStatus | null | undefined): Quest {
  const mode = season.goal_mode;
  if (mode === 'points') {
    const target = season.weekly_points ?? 100; const current = w?.points ?? 0;
    return { mode, current, target, remaining: Math.max(0, target - current), done: !!w?.strong };
  }
  if (mode === 'body') {
    const target = season.body_target ?? 8; const current = w?.muscles.length ?? 0;
    return { mode, current, target, remaining: Math.max(0, target - current), done: !!w?.strong };
  }
  const target = w && w.expected > 0 ? Math.ceil((season.threshold_pct * w.expected) / 100) : 1;
  const current = w?.met ?? 0;
  return { mode, current, target, remaining: membersNeededForStrong(w, season.threshold_pct), done: !!w?.strong };
}
