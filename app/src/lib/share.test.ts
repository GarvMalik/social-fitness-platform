/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkInNumber, formatDuration, formatKg, has, ordinal, shareText, statsFromItem, type ShareLabels, type ShareStats } from './share.ts';
import type { FeedItem } from '../data/types.ts';

const labels: ShareLabels = {
  activity: (t) => ({ gym: 'Gym', run: 'Run' } as Record<string, string>)[t] ?? t,
  muscle: (m) => m[0]!.toUpperCase() + m.slice(1),
  trained: (list) => `Trained: ${list}`,
  points: (n) => `+${n} effort points`,
  volume: 'Volume',
  records: (n) => `${n} ${n === 1 ? 'record' : 'records'}`,
  nth: (n) => `Check-in #${n}.`,
  signature: 'Logged with Talkoot',
};

const base: ShareStats = { activityType: 'gym', startedAt: '2026-12-18T17:00:00Z', durationMin: 75, muscles: ['chest', 'back', 'cardio'], points: 12, photo: null, name: 'Aino' };

test('ordinals read naturally', () => {
  assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111, 112, 132].map(ordinal), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th', '112th', '132nd']);
});

test('durations and weights are short', () => {
  assert.equal(formatDuration(45), '45 min');
  assert.equal(formatDuration(60), '1 h');
  assert.equal(formatDuration(75), '1 h 15 min');
  assert.equal(formatKg(7440), '7,440 kg');
  assert.equal(formatKg(12.54), '12.5 kg');
  assert.equal(formatKg(1234567), '1,234,567 kg');
});

test('optional workout numbers only count when above zero', () => {
  assert.equal(has(undefined), false);
  assert.equal(has(null), false);
  assert.equal(has(0), false);
  assert.equal(has(Number.NaN), false);
  assert.equal(has(3), true);
});

test('summary text has the session and no group details', () => {
  assert.equal(shareText(base, 23, labels), 'Gym · 1 h 15 min\nTrained: Chest, Back\n+12 effort points\nCheck-in #23. Logged with Talkoot');
  const text = shareText({ ...base, points: null, muscles: [], durationMin: null }, null, labels);
  assert.equal(text, 'Gym\nLogged with Talkoot');
});

test('workout-log numbers appear only when passed in', () => {
  const text = shareText({ ...base, volumeKg: 7440, records: 1, title: 'Upper body' }, null, labels);
  assert.match(text, /^Upper body · 1 h 15 min/);
  assert.match(text, /Volume 7,440 kg · 1 record/);
  assert.doesNotMatch(shareText({ ...base, volumeKg: 0, records: 0 }, null, labels), /Volume|record/);
});

test('cardio alone still reads as trained', () => {
  assert.match(shareText({ ...base, muscles: ['cardio'] }, null, labels), /Trained: Cardio/);
});

test('check-in number counts back from the total', () => {
  const mine = [
    { id: 'c', started_at: '2026-12-18T10:00:00Z' },
    { id: 'b', started_at: '2026-12-17T10:00:00Z' },
    { id: 'a', started_at: '2026-12-16T10:00:00Z' },
  ];
  assert.equal(checkInNumber(20, 'c', mine[0]!.started_at, mine), 20);
  assert.equal(checkInNumber(20, 'a', mine[2]!.started_at, mine), 18);
  assert.equal(checkInNumber(20, 'zzz', '2025-01-01T00:00:00Z', mine), null);
});

test('calm mode leaves points off the card', () => {
  const item = { activity_type: 'run', started_at: base.startedAt, duration_min: 30, muscles: ['legs'], points: 9, photo: null, author: { name: 'Aino', colorIndex: 0 } } as unknown as FeedItem;
  assert.equal(statsFromItem(item, { showPoints: false }).points, null);
  assert.equal(statsFromItem(item, { showPoints: true }).points, 9);
  assert.equal(statsFromItem(item, { showPoints: true }, { volumeKg: 500 }).volumeKg, 500);
});
