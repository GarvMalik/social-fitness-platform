import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  caloriesFor, effortPoints, formatKm, formatPace, intensityFactor, metFor, metresBetween, parseWeight, trackDistance, type Fix,
} from './effort.ts';
import { pointsFor } from './game.ts';

test('intensity: pace sets it for walks, runs and rides; the type sets it otherwise', () => {
  assert.equal(metFor('walk', 60, 4800), 3.5); // 4.8 km/h
  assert.equal(metFor('walk', 60, 4400), 3.3); // between 4 and 4.8 km/h
  assert.equal(metFor('run', 30, 5000), 10); // 10 km/h
  assert.equal(metFor('run', 30, 20000), 14.5); // beyond the table holds at its top
  assert.equal(metFor('walk', 60, 1000), 2.8); // a stroll holds at the bottom
  assert.equal(metFor('yoga', 60, 3000), 2.5); // distance means nothing for yoga
  assert.equal(metFor('cycle', 60, null), 7.5);
});

test('effort is fair: capped both ways and independent of the body', () => {
  assert.equal(intensityFactor(2.5), 0.75);
  assert.equal(intensityFactor(4), 1);
  assert.equal(intensityFactor(14.5), 1.5);
  assert.equal(effortPoints('walk', 30, 2400), 2); // a 30-minute walk earns what it did before
  assert.equal(effortPoints('run', 30, 5000), 3);
  assert.equal(effortPoints('yoga', 60, null), 3);
  assert.equal(effortPoints('cycle', 300, 100000), 6); // never more than 6
  assert.equal(effortPoints('other', null), 2); // no time counts as 30 minutes
});

test('points: the old totals hold for a moderate session; harder sessions earn a little more', () => {
  assert.equal(pointsFor(60, ['chest', 'legs', 'arms']).total, 12);
  assert.equal(pointsFor(30, ['legs', 'cardio'], 'walk', 2400).total, 9);
  assert.equal(pointsFor(30, ['legs', 'cardio'], 'run', 5000).total, 10);
  assert.deepEqual(pointsFor(90, ['chest', 'back', 'legs', 'glutes', 'arms'], 'gym'), { showUp: 4, time: 6, body: 4, total: 14 });
});

test('calories need a weight and a time', () => {
  assert.equal(caloriesFor('run', 30, 70, 5000), Math.round(10 * 3.5 * 70 / 200 * 30));
  assert.equal(caloriesFor('walk', 30, null), null);
  assert.equal(caloriesFor('walk', null, 70), null);
  assert.equal(parseWeight('72,5'), 72.5);
  assert.equal(parseWeight('7'), null);
  assert.equal(parseWeight('abc'), null);
});

test('track distance skips bad fixes, jumps and standing still, and measures each part on its own', () => {
  // About 11.1 m per 0.0001° of latitude.
  const walk = (start: number, n: number, t0 = 0): Fix[] => Array.from({ length: n }, (_, i) => ({ lat: 60 + (start + i) * 0.0001, lon: 24, t: t0 + i * 10_000, acc: 5 }));
  const straight = walk(0, 11); // 11 fixes, 10 s apart
  assert.ok(Math.abs(trackDistance([straight], 'walk') - 111) < 3); // 10 steps of 11.1 m
  const withJump = [...straight.slice(0, 5), { lat: 61, lon: 24, t: 45_000, acc: 5 }, ...straight.slice(5)];
  assert.equal(trackDistance([withJump], 'walk'), trackDistance([straight], 'walk'));
  const blurry = straight.map((f, i) => (i === 3 ? { ...f, lat: f.lat + 0.001, acc: 80 } : f));
  assert.equal(trackDistance([blurry], 'walk'), trackDistance([straight], 'walk'));
  const still: Fix[] = Array.from({ length: 30 }, (_, i) => ({ lat: 60 + (i % 2) * 0.00001, lon: 24, t: i * 1000, acc: 5 }));
  assert.equal(trackDistance([still], 'walk'), 0);
  // A pause: the gap between parts is not walked.
  const two = trackDistance([walk(0, 6), walk(100, 6, 600_000)], 'walk');
  assert.ok(Math.abs(two - 2 * 5 * 11.1) < 5);
  assert.ok(Math.abs(metresBetween({ lat: 60, lon: 24 }, { lat: 60.001, lon: 24 }) - 111.2) < 0.5);
});

test('pace and distance read well', () => {
  assert.equal(formatPace(1000, 342), '5:42');
  assert.equal(formatPace(20, 60), null);
  assert.equal(formatKm(2450), '2.45');
  assert.equal(formatKm(12345), '12.3');
});
