import { test } from 'node:test';
import assert from 'node:assert/strict';
import { badges, cabinLevel, cleanMuscles, defaultMuscles, muscleHeat, pointsFor, suggestedWeeklyPoints } from './game.ts';

// These cases mirror supabase/tests/game.test.mjs, so the app and the database agree.
test('points match the database formula and caps', () => {
  assert.equal(pointsFor(60, ['chest', 'legs', 'arms']).total, 12);
  assert.equal(pointsFor(30, ['legs', 'cardio']).total, 9);
  assert.equal(pointsFor(240, ['cardio']).total, 11);
  assert.equal(pointsFor(null, []).total, 6);
  assert.deepEqual(pointsFor(90, ['chest', 'back', 'legs', 'glutes', 'arms']), { showUp: 4, time: 6, body: 4, total: 14 });
});

test('areas are cleaned and defaulted like the database', () => {
  assert.deepEqual(cleanMuscles(['toes', 'legs', 'legs', 'chest']), ['chest', 'legs']);
  assert.deepEqual(defaultMuscles('swim'), ['back', 'cardio', 'shoulders']);
  assert.deepEqual(defaultMuscles('gym'), []);
});

test('cabin levels never go down and report progress to the next', () => {
  assert.equal(cabinLevel(0).name, 'Clearing');
  const l = cabinLevel(450);
  assert.equal(l.name, 'Walls');
  assert.equal(l.next?.name, 'Roof');
  assert.equal(l.progress, 0.5);
  assert.equal(cabinLevel(99999).next, null);
  assert.equal(suggestedWeeklyPoints(5), 125);
  assert.equal(suggestedWeeklyPoints(0), 25);
});

test('badges reward exploring, not volume', () => {
  const day = (d: number, h = 18) => new Date(2026, 11, d, h).toISOString();
  const list = badges({
    activities: [
      { type: 'gym', startedAt: day(14), muscles: ['chest', 'arms', 'shoulders'], photo: false, comeback: false },
      { type: 'run', startedAt: day(15, 7), muscles: ['legs', 'cardio'], photo: true, comeback: false },
      { type: 'gym', startedAt: day(17), muscles: ['back', 'core', 'glutes'], photo: false, comeback: false },
    ],
    reactionsGiven: 4, strongWeeksPart: 5, seasonsFinished: 0, restedAndBack: false,
  });
  const by = Object.fromEntries(list.map((b) => [b.id, b]));
  assert.equal(by.first!.earned, true);
  assert.equal(by.early!.earned, true);
  assert.equal(by.photo!.earned, true);
  assert.equal(by.fullBody!.earned, true); // all 8 areas in one week
  assert.deepEqual([by.cheer!.progress, by.cheer!.of, by.cheer!.earned], [4, 10, false]);
  assert.equal(by.team!.earned, true);
  assert.equal(by.variety!.progress, 2);
});

test('muscle heat counts each area', () => {
  assert.deepEqual(muscleHeat([['legs', 'cardio'], ['legs']]), { legs: 2, cardio: 1 });
});
