import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MUSCLES } from './game.ts';
import { EQUIPMENT, EXERCISES, findExercise, searchExercises } from './exercises.ts';
import {
  addExercises, addSet, adjustRest, bestE1rm, doneSetCount, durationMinutes, e1rm, formatClock, formatElapsed, linkSuperset,
  moveExercise, muscleSetCounts, newWorkout, parseKg, parseReps, previousSets, recentExerciseIds, recordSetIds, removeExercise,
  replaceExercise, setRest, toggleSet, toInput, toRecord, unlinkSuperset, updateSet, workoutMuscles, workoutRecordCount, workoutVolume,
  type LiveWorkout, type WorkoutRecord,
} from './workout.ts';

let n = 0;
const id = () => `id${n++}`;

const history: WorkoutRecord[] = [
  { id: 'w1', startedAt: '2026-12-01T17:00:00Z', exercises: [{ exerciseId: 'bench-press_barbell', sets: [{ kg: 60, reps: 10 }, { kg: 70, reps: 6 }] }] },
  { id: 'w2', startedAt: '2026-12-08T17:00:00Z', exercises: [
    { exerciseId: 'bench-press_barbell', sets: [{ kg: 62.5, reps: 8 }] },
    { exerciseId: 'lat-pulldown_cable', sets: [{ kg: 50, reps: 12 }, { kg: 50, reps: 10 }, { kg: 45, reps: 10 }] },
  ] },
];

test('the library is a sensible size, ids are unique and areas are the app’s own', () => {
  assert.ok(EXERCISES.length >= 80 && EXERCISES.length <= 120, `${EXERCISES.length} exercises`);
  assert.equal(new Set(EXERCISES.map((e) => e.id)).size, EXERCISES.length);
  for (const e of EXERCISES) {
    assert.ok(e.primary.length > 0, e.id);
    assert.ok([...e.primary, ...e.secondary].every((m) => MUSCLES.includes(m)), e.id);
    assert.ok(EQUIPMENT.includes(e.equipment), e.id);
    assert.ok(!e.secondary.some((m) => e.primary.includes(m)), `${e.id} lists an area twice`);
  }
  for (const eq of EQUIPMENT) assert.ok(EXERCISES.some((e) => e.equipment === eq), eq);
  for (const m of MUSCLES) assert.ok(EXERCISES.some((e) => e.primary.includes(m)), m);
});

test('search matches every word and filters by equipment and primary area', () => {
  assert.deepEqual(searchExercises(EXERCISES, { query: 'lat pull' }).map((e) => e.id), ['close-grip-lat-pulldown_cable', 'lat-pulldown_band', 'lat-pulldown_cable']);
  assert.ok(searchExercises(EXERCISES, { query: 'curl', equipment: 'dumbbell' }).every((e) => e.equipment === 'dumbbell'));
  assert.ok(searchExercises(EXERCISES, { muscle: 'glutes' }).every((e) => e.primary.includes('glutes')));
  assert.equal(searchExercises(EXERCISES, { query: 'BENCH barbell' })[0]!.id, 'bench-press_barbell');
  assert.equal(findExercise('nope').name, 'Exercise');
  assert.equal(findExercise('custom:1', [{ id: 'custom:1', name: 'Sled push', equipment: 'other', primary: ['legs'], secondary: [], custom: true }]).name, 'Sled push');
});

test('inputs parse kindly', () => {
  assert.equal(parseKg('62,5'), 62.5);
  assert.equal(parseKg(' 60 '), 60);
  assert.equal(parseKg(''), null);
  assert.equal(parseKg('abc'), null);
  assert.equal(parseKg('-5'), null);
  assert.equal(parseKg('5000'), 1000);
  assert.equal(parseReps('8.6'), 9);
  assert.equal(parseReps(''), null);
});

test('estimated 1RM uses Epley, a single is the weight itself', () => {
  assert.equal(e1rm(100, 1), 100);
  assert.equal(e1rm(60, 12), 84);
  assert.equal(e1rm(50, 10), 66.67);
  assert.equal(e1rm(0, 10), 0);
  assert.equal(e1rm(60, 0), 0);
});

test('history gives PREVIOUS, the best 1RM and recent exercises', () => {
  assert.deepEqual(previousSets(history, 'bench-press_barbell'), [{ kg: 62.5, reps: 8 }]);
  assert.deepEqual(previousSets(history, 'squat_barbell'), []);
  assert.equal(bestE1rm(history, 'bench-press_barbell'), 84); // 70 × (1 + 6/30)
  assert.equal(bestE1rm(history, 'squat_barbell'), 0);
  assert.deepEqual(recentExerciseIds(history), ['bench-press_barbell', 'lat-pulldown_cable']);
});

function sample(): LiveWorkout {
  let w = newWorkout('me', 'w', 'key', new Date('2026-12-18T17:00:00Z'));
  w = addExercises(w, ['bench-press_barbell', 'lat-pulldown_cable', 'squat_barbell'], history, id, (x) => (x === 'lat-pulldown_cable' ? 90 : 0));
  return w;
}

test('new exercises get as many sets as last time and remembered rest', () => {
  const w = sample();
  assert.deepEqual(w.exercises.map((e) => e.sets.length), [1, 3, 1]);
  assert.deepEqual(w.exercises.map((e) => e.restSec), [0, 90, 0]);
});

test('ticking a set copies last time’s values, starts rest, and counts volume and areas', () => {
  let w = sample();
  const lat = w.exercises[1]!;
  const prev = previousSets(history, lat.exerciseId);
  w = toggleSet(w, lat.key, lat.sets[0]!.id, prev[0], 1_000)!;
  assert.deepEqual({ kg: w.exercises[1]!.sets[0]!.kg, reps: w.exercises[1]!.sets[0]!.reps, done: w.exercises[1]!.sets[0]!.done }, { kg: '50', reps: '12', done: true });
  assert.deepEqual(w.rest, { key: lat.key, endsAt: 91_000, total: 90 });
  // Typed values win over last time's.
  w = updateSet(w, lat.key, lat.sets[1]!.id, { kg: '55', reps: '10' });
  w = toggleSet(w, lat.key, lat.sets[1]!.id, prev[1], 2_000)!;
  assert.equal(workoutVolume(w), 50 * 12 + 55 * 10);
  assert.equal(doneSetCount(w), 2);
  assert.deepEqual(muscleSetCounts(w), { back: 2 });
  assert.deepEqual(workoutMuscles(w), ['back']);
  // Unticking takes it out again.
  w = toggleSet(w, lat.key, lat.sets[1]!.id, prev[1])!;
  assert.equal(doneSetCount(w), 1);
  // Nothing typed and nothing to copy: can't tick yet.
  const squat = w.exercises[2]!;
  assert.equal(toggleSet(w, squat.key, squat.sets[0]!.id, undefined), null);
  // Bodyweight: reps only is fine.
  w = updateSet(w, squat.key, squat.sets[0]!.id, { reps: '15' });
  assert.equal(toggleSet(w, squat.key, squat.sets[0]!.id, undefined)!.exercises[2]!.sets[0]!.kg, '0');
});

test('records: only sets that beat a previous best, never on a first session', () => {
  let w = sample();
  const bench = w.exercises[0]!;
  w = addSet(w, bench.key, id);
  const [s1, s2] = w.exercises[0]!.sets;
  w = updateSet(w, bench.key, s1!.id, { kg: '60', reps: '10' }); // 80 < 84
  w = updateSet(w, bench.key, s2!.id, { kg: '72,5', reps: '6' }); // 87 > 84
  w = toggleSet(w, bench.key, s1!.id, undefined)!;
  w = toggleSet(w, bench.key, s2!.id, undefined)!;
  assert.deepEqual([...recordSetIds(w.exercises[0]!, bestE1rm(history, bench.exerciseId))], [s2!.id]);
  assert.equal(recordSetIds(w.exercises[0]!, 0).size, 0);
  assert.equal(workoutRecordCount(w, history), 1);
  assert.equal(workoutRecordCount(w, []), 0); // a first session sets the baseline quietly
});

test('reorder, replace, supersets and remove', () => {
  let w = sample();
  const [a, b, c] = w.exercises.map((e) => e.key);
  w = moveExercise(w, c!, -1);
  assert.deepEqual(w.exercises.map((e) => e.key), [a, c, b]);
  assert.equal(moveExercise(w, a!, -1), w);
  w = linkSuperset(w, a!, b!);
  assert.deepEqual(w.exercises.map((e) => e.key), [a, b, c]);
  assert.equal(w.exercises[0]!.superset, w.exercises[1]!.superset);
  assert.notEqual(w.exercises[0]!.superset, null);
  w = linkSuperset(w, b!, c!); // joins the same superset
  assert.deepEqual(new Set(w.exercises.map((e) => e.superset)).size, 1);
  w = unlinkSuperset(w, c!);
  assert.equal(w.exercises[2]!.superset, null);
  w = removeExercise(w, b!); // a is alone now, so no superset
  assert.equal(w.exercises[0]!.superset, null);
  w = replaceExercise(w, a!, 'lat-pulldown_cable', history, id);
  assert.equal(w.exercises[0]!.exerciseId, 'lat-pulldown_cable');
  assert.equal(w.exercises[0]!.sets.length, 3);
});

test('rest timer: off clears it, adjustments never go below now', () => {
  let w = sample();
  const lat = w.exercises[1]!;
  w = toggleSet(w, lat.key, lat.sets[0]!.id, { kg: 50, reps: 12 }, 0)!;
  w = adjustRest(w, 15, 0);
  assert.equal(w.rest!.endsAt, 105_000);
  w = adjustRest(w, -500, 10_000);
  assert.equal(w.rest!.endsAt, 10_000);
  w = setRest(w, lat.key, 0);
  assert.equal(w.rest, null);
});

test('save input keeps completed sets only, with custom ids and muscles', () => {
  let w = sample();
  w = addExercises(w, ['custom:abc'], [], id);
  const custom = [{ id: 'custom:abc', name: 'Sled push', equipment: 'other' as const, primary: ['legs' as const], secondary: [], custom: true }];
  const lat = w.exercises[1]!;
  w = toggleSet(w, lat.key, lat.sets[0]!.id, { kg: 50, reps: 12 })!;
  const sled = w.exercises[3]!;
  w = updateSet(w, sled.key, sled.sets[0]!.id, { kg: '80', reps: '1' });
  w = toggleSet(w, sled.key, sled.sets[0]!.id, undefined)!;
  const input = toInput(w, custom, { title: 'Pull', startedAt: new Date(w.startedAt), durationMin: 40, note: '', visibility: 'group', sharePublic: false });
  assert.deepEqual(input.exercises.map((e) => [e.exerciseId, e.customId, e.sets.length]), [['lat-pulldown_cable', null, 1], ['custom:abc', 'abc', 1]]);
  assert.deepEqual(input.muscles, ['back', 'legs']);
  assert.equal(input.exercises[0]!.restSec, 90);
  assert.deepEqual(toRecord(w, 'r').exercises.map((e) => e.exerciseId), ['lat-pulldown_cable', 'custom:abc']);
});

test('time formats', () => {
  assert.equal(formatElapsed(4_000), '4 s');
  assert.equal(formatElapsed(725_000), '12 min 05 s');
  assert.equal(formatElapsed(3_900_000), '1 h 05 min');
  assert.equal(formatClock(90), '1:30');
  assert.equal(formatClock(0.2), '0:01');
  assert.equal(durationMinutes('2026-12-18T17:00:00Z', Date.parse('2026-12-18T17:44:40Z')), 45);
  assert.equal(durationMinutes('2026-12-18T17:00:00Z', Date.parse('2026-12-18T17:00:05Z')), 1);
});
