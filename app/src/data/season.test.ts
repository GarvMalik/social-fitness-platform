/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, currentWeek, daysLeftInWeek, formatRange, localDate, membersNeededForStrong, milestones, mondayOf,
  seasonWeek, sessionsToGo, strongWeeksSoFar, targetStillReachable, threadState, weekDates, weekQuest,
} from './season.ts';
import type { Muscle } from './game.ts';

const w = (week: number, expected: number, met: number, strong = false, full = false) =>
  ({ week, expected, met, paused: 0, strong, full_week: full, points: 0, muscles: [] as never[] });

test('season week matches the SQL definition', () => {
  assert.equal(seasonWeek('2026-12-14', '2026-12-14'), 1);
  assert.equal(seasonWeek('2026-12-14', '2026-12-20'), 1);
  assert.equal(seasonWeek('2026-12-14', '2026-12-21'), 2);
  assert.equal(seasonWeek('2026-12-14', '2026-12-13'), 0);
  assert.equal(seasonWeek('2026-12-28', '2027-01-04'), 2); // across a year boundary
});

test('local date follows the season time zone', () => {
  const at = new Date('2026-12-14T22:30:00Z'); // 00:30 on the 15th in Helsinki
  assert.equal(localDate('Europe/Helsinki', at), '2026-12-15');
  assert.equal(localDate('UTC', at), '2026-12-14');
  assert.equal(currentWeek({ starts_on: '2026-12-08', timezone: 'Europe/Helsinki' }, at), 2);
});

test('dates: Mondays, ranges and days left', () => {
  assert.equal(mondayOf('2026-12-18'), '2026-12-14');
  assert.equal(mondayOf('2026-12-14'), '2026-12-14');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.deepEqual(weekDates('2026-12-14', 3), { start: '2026-12-28', end: '2027-01-03' });
  assert.equal(formatRange('2026-12-14', '2026-12-20'), '14–20 Dec');
  assert.equal(formatRange('2026-12-28', '2027-01-03'), '28 Dec – 3 Jan');
  assert.equal(daysLeftInWeek({ starts_on: '2026-12-14', timezone: 'UTC' }, new Date('2026-12-14T10:00:00Z')), 7);
  assert.equal(daysLeftInWeek({ starts_on: '2026-12-14', timezone: 'UTC' }, new Date('2026-12-20T10:00:00Z')), 1);
});

test('strong weeks, reachability and members needed', () => {
  const weeks = [w(1, 4, 3, true), w(2, 4, 1), w(3, 4, 4, true, true), w(4, 4, 0)];
  assert.equal(strongWeeksSoFar(weeks, 3), 2);
  assert.equal(strongWeeksSoFar(weeks, 2), 1);
  assert.ok(targetStillReachable({ weeks: 6, target_strong_weeks: 4 }, weeks, 4)); // 2 done + 3 left
  assert.ok(!targetStillReachable({ weeks: 6, target_strong_weeks: 6 }, weeks, 4));
  assert.equal(membersNeededForStrong(w(2, 4, 1), 75), 2);
  assert.equal(membersNeededForStrong(w(2, 4, 3), 75), 0);
  assert.equal(membersNeededForStrong(w(2, 0, 0), 75), 0);
});

test('thread states: misses are neutral, future is future', () => {
  const mw = (o: Partial<{ counted: number; commitment: number | null; paused: boolean; met: boolean }>) =>
    ({ user_id: 'u', week: 1, counted: 0, commitment: 3, paused: false, met: false, points: 0, muscles: [], ...o });
  assert.equal(threadState(mw({ met: true, counted: 3 }), 1, 2), 'met');
  assert.equal(threadState(mw({ counted: 1 }), 2, 2), 'progress');
  assert.equal(threadState(mw({}), 1, 2), 'notYet');
  assert.equal(threadState(mw({ paused: true }), 1, 2), 'paused');
  assert.equal(threadState(mw({ commitment: null }), 1, 2), 'uncommitted');
  assert.equal(threadState(mw({}), 3, 2), 'future');
  assert.equal(threadState(mw({ paused: true }), 3, 2), 'paused');
});

test('sessions to go', () => {
  const base = { user_id: 'u', week: 1, paused: false, met: false, points: 0, muscles: [] };
  assert.equal(sessionsToGo({ ...base, counted: 1, commitment: 3 }), 2);
  assert.equal(sessionsToGo({ ...base, counted: 4, commitment: 3, met: true }), 0);
  assert.equal(sessionsToGo({ ...base, counted: 0, commitment: null }), 0);
  assert.equal(sessionsToGo(null), 0);
});

test('milestones are few and group-level', () => {
  const weeks = [w(1, 4, 3, true), w(2, 4, 4, true, true), w(3, 4, 1)];
  const m = Object.fromEntries(milestones({ weeks: 6, target_strong_weeks: 2, status: 'active' }, weeks, 3).map((x) => [x.id, x]));
  assert.equal(m.first_strong?.week, 1);
  assert.equal(m.full_house?.week, 2);
  assert.equal(m.target?.week, 2);
  assert.equal(m.halfway?.achieved, false);
  assert.equal(m.season_done?.achieved, false);
});

test('comeback: a gap of 14+ days after an earlier session, never a first check-in', async () => {
  const { isComeback } = await import('./api.ts');
  const d = (s: string) => new Date(s).toISOString();
  assert.equal(isComeback(d('2026-12-18T12:00'), []), false);
  assert.equal(isComeback(d('2026-12-18T12:00'), [d('2026-12-10T12:00')]), false);
  assert.equal(isComeback(d('2026-12-18T12:00'), [d('2026-11-28T12:00')]), true);
  assert.equal(isComeback(d('2026-12-18T12:00'), [d('2026-11-28T12:00'), d('2026-12-16T12:00')]), false);
  assert.equal(isComeback(d('2026-12-18T12:00'), [d('2026-09-01T12:00')]), false); // outside the lookback
});

test('goal modes: no personal goal needed outside commitment mode', () => {
  const base = { user_id: 'u', week: 1, paused: false, met: false, points: 0, muscles: [] };
  assert.equal(sessionsToGo({ ...base, counted: 0, commitment: null }, 'points'), 1);
  assert.equal(sessionsToGo({ ...base, counted: 1, commitment: null, met: true }, 'body'), 0);
  assert.equal(threadState({ ...base, counted: 0, commitment: null }, 1, 1, 'points'), threadState({ ...base, counted: 0, commitment: 1 }, 1, 1));
  assert.equal(threadState({ ...base, counted: 0, commitment: null }, 1, 1), 'uncommitted');
});

test('weekQuest speaks in the season’s unit', () => {
  const w = { week: 1, expected: 4, met: 2, paused: 0, strong: false, full_week: false, points: 60, muscles: ['legs', 'back', 'core'] as Muscle[] };
  const s = { threshold_pct: 75, weekly_points: 100, body_target: 6 };
  assert.deepEqual(weekQuest({ ...s, goal_mode: 'points' }, w), { mode: 'points', current: 60, target: 100, remaining: 40, done: false });
  assert.deepEqual(weekQuest({ ...s, goal_mode: 'body' }, w), { mode: 'body', current: 3, target: 6, remaining: 3, done: false });
  assert.deepEqual(weekQuest({ ...s, goal_mode: 'commitment' }, w), { mode: 'commitment', current: 2, target: 3, remaining: 1, done: false });
});
