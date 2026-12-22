import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANATOMY, AREA_OF, activityFocus, bestView, exerciseFocus, exerciseSpecNames, parseSpec, sessionFocus } from './anatomy.ts';
import { EXERCISES, findExercise } from './exercises.ts';

test('every library exercise has its own muscles, and every name in the table is a library exercise', () => {
  const names = new Set(EXERCISES.map((e) => e.name));
  for (const n of exerciseSpecNames()) assert.ok(names.has(n), `${n} is not in the library`);
  for (const e of EXERCISES) {
    const f = exerciseFocus(e);
    assert.ok(f.primary.length > 0, `${e.name} has no main muscle`);
    assert.ok(exerciseSpecNames().includes(e.name), `${e.name} falls back to its areas`);
    for (const m of f.secondary) assert.ok(!f.primary.includes(m), `${e.name}: ${m} is both main and helper`);
  }
});

test('main muscles sit in the body areas the library counts', () => {
  for (const e of EXERCISES) {
    const areas = new Set([...e.primary, ...e.secondary]);
    for (const m of exerciseFocus(e).primary) assert.ok(areas.has(AREA_OF[m]), `${e.name}: ${m} (${AREA_OF[m]}) is outside its areas`);
  }
});

test('bench press: chest bright, shoulders and triceps lighter, seen from the front', () => {
  const f = exerciseFocus(findExercise('bench-press_barbell'));
  assert.deepEqual(f.primary, ['pecs']);
  assert.deepEqual(f.secondary, ['delts', 'triceps']);
  assert.equal(bestView(f), 'front');
  assert.equal(bestView(exerciseFocus(findExercise('romanian-deadlift_barbell'))), 'back');
});

test('custom exercises use their areas', () => {
  const f = exerciseFocus({ name: 'Bench press', primary: ['arms'], secondary: ['chest'], custom: true });
  assert.deepEqual(f.primary, ['biceps', 'triceps', 'forearms']);
  assert.deepEqual(f.secondary, ['pecs']);
});

test('activities: yoga and running have patterns, gym depends on the session', () => {
  assert.ok(activityFocus('yoga')!.primary.includes('abs'));
  assert.equal(activityFocus('run')!.cardio, true);
  assert.equal(activityFocus('gym'), null);
  const run = sessionFocus(['legs', 'cardio'], 'run');
  assert.deepEqual(run.primary, ['quads', 'hamstrings', 'calves']);
  assert.equal(run.cardio, true);
  const yogaArms = sessionFocus(['arms', 'core'], 'yoga'); // arms aren't yoga's usual work, but the person ticked them
  assert.ok(yogaArms.primary.includes('biceps') && yogaArms.primary.includes('abs'));
  assert.deepEqual(sessionFocus(['chest'], 'gym'), { primary: ['pecs'], secondary: [], cardio: false });
});

test('parseSpec rejects unknown muscles', () => {
  assert.throws(() => parseSpec('pecks | delts'));
  assert.equal(ANATOMY.length, Object.keys(AREA_OF).length);
});
