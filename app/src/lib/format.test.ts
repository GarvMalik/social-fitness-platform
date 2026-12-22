/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateTime, relativeTime, shortDate } from './format.ts';

test('relative time is short and human', () => {
  const now = new Date('2026-12-18T15:00:00');
  assert.equal(relativeTime(new Date('2026-12-18T14:59:40').toISOString(), now), 'Just now');
  assert.equal(relativeTime(new Date('2026-12-18T14:48:00').toISOString(), now), '12 min ago');
  assert.equal(relativeTime(new Date('2026-12-18T11:30:00').toISOString(), now), '3 h ago');
  assert.equal(relativeTime(new Date('2026-12-17T20:00:00').toISOString(), now), 'Yesterday');
  assert.equal(relativeTime(new Date('2026-12-15T20:00:00').toISOString(), now), 'Tue');
  assert.equal(relativeTime(new Date('2026-12-01T20:00:00').toISOString(), now), '1 Dec');
});

test('dates', () => {
  assert.equal(dateTime(new Date('2026-12-16T18:05:00').toISOString()), 'Wed 16 Dec, 18:05');
  assert.equal(shortDate('2026-12-14', new Date('2026-12-18T12:00:00')), '14 Dec');
  assert.equal(shortDate('2025-12-14', new Date('2026-12-18T12:00:00')), '14 Dec 2025');
});
