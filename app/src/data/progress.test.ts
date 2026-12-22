import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chartPoints, exerciseBests, exerciseSessions, increment, loggedExercises, nextStep, trend } from './progress.ts';
import { addExercises, fillSets, newWorkout, type WorkoutRecord } from './workout.ts';

const day = (d: number) => `2026-12-${String(d).padStart(2, '0')}T17:00:00.000Z`;
const w = (id: string, d: number, ex: [string, [number, number][]][]): WorkoutRecord =>
  ({ id, startedAt: day(d), exercises: ex.map(([exerciseId, sets]) => ({ exerciseId, sets: sets.map(([kg, reps]) => ({ kg, reps })) })) });

const history = [
  w('c', 15, [['bench', [[65, 8], [65, 7]]]]),
  w('a', 1, [['bench', [[60, 10], [60, 9]]], ['curl', [[12, 12]]]]),
  w('b', 8, [['bench', [[62.5, 8]]], ['bench', [[62.5, 6]]]]),
];

test('sessions are oldest first, merged per workout, with their best set', () => {
  const s = exerciseSessions(history, 'bench');
  assert.deepEqual(s.map((x) => x.workoutId), ['a', 'b', 'c']);
  assert.equal(s[1]!.sets.length, 2, 'two entries in one workout are one session');
  assert.deepEqual(s[2]!.best, { kg: 65, reps: 8 });
  assert.equal(s[0]!.volume, 60 * 10 + 60 * 9);
  assert.equal(s[0]!.e1rm, 80);
  assert.equal(exerciseSessions(history, 'nope').length, 0);
});

test('bests and trend', () => {
  const s = exerciseSessions(history, 'bench');
  const b = exerciseBests(s);
  assert.equal(b.e1rm?.workoutId, 'c');
  assert.equal(b.heaviest?.workoutId, 'c');
  assert.equal(b.mostReps?.workoutId, 'a');
  assert.equal(b.volume?.workoutId, 'a');
  assert.equal(b.sessions, 3);
  const t = trend(s, 56, new Date(day(20)));
  assert.equal(t?.from, 80);
  assert.equal(t?.change, Math.round((65 * (1 + 8 / 30) - 80) * 10) / 10);
  assert.equal(trend(s.slice(0, 1), 56, new Date(day(20))), null);
  assert.deepEqual(exerciseBests([]), { e1rm: null, heaviest: null, mostReps: null, volume: null, sessions: 0 });
});

test('next step: a rep first, weight at 10 reps, repeat after a long break', () => {
  const now = new Date(day(18));
  const s = exerciseSessions(history, 'bench');
  assert.deepEqual(nextStep(s, 'barbell', now), { kind: 'reps', kg: 65, reps: 8, last: s[2]!.sets }, 'lowest working set 7 → 8');
  const strong = exerciseSessions([w('x', 15, [['bench', [[65, 10], [65, 11]]]])], 'bench');
  assert.deepEqual(nextStep(strong, 'barbell', now), { kind: 'weight', kg: 67.5, reps: 8, last: strong[0]!.sets });
  assert.equal(nextStep(strong, 'dumbbell', now)?.kg, 67);
  const bodyweight = exerciseSessions([w('y', 15, [['pullup', [[0, 12], [0, 10]]]])], 'pullup');
  assert.deepEqual(nextStep(bodyweight, 'bodyweight', now), { kind: 'reps', kg: 0, reps: 11, last: bodyweight[0]!.sets }, 'no weight jump without load');
  const away = nextStep(s, 'barbell', new Date('2027-02-01T10:00:00Z'));
  assert.equal(away?.kind, 'repeat');
  assert.equal(away?.kg, 65);
  assert.equal(nextStep([], 'barbell', now), null);
  assert.deepEqual([increment('barbell'), increment('kettlebell'), increment('band')], [2.5, 2, 1]);
});

test('chart points and logged exercises', () => {
  const pts = chartPoints(exerciseSessions(history, 'bench'), (x) => x.e1rm);
  assert.equal(pts.length, 3);
  assert.deepEqual([pts[0]!.x, pts[2]!.x], [0, 1]);
  assert.ok(pts.every((p) => p.y >= 0 && p.y <= 1));
  assert.deepEqual(chartPoints(exerciseSessions(history, 'curl'), (x) => x.e1rm).map((p) => [p.x, p.y]), [[0.5, 0.5]]);
  assert.deepEqual(loggedExercises(history).map((e) => [e.exerciseId, e.sessions]), [['bench', 3], ['curl', 1]]);
});

test('using the next step fills untouched working sets and leaves warm-ups and typed sets alone', () => {
  let n = 0;
  const hist = [w('h', 1, [['squat_barbell', [[60, 8], [85, 6], [85, 5]]]])];
  let lw = addExercises(newWorkout('u', 'w', 'k'), ['squat_barbell'], hist, () => `i${n++}`);
  const key = lw.exercises[0]!.key;
  lw = { ...lw, exercises: lw.exercises.map((e) => ({ ...e, sets: [...e.sets, { id: 'x', kg: '', reps: '', done: false }].map((s, i) => (i === 2 ? { ...s, reps: '4' } : s)) })) };
  const out = fillSets(lw, key, 85, 6, hist[0]!.exercises[0]!.sets).exercises[0]!.sets;
  assert.deepEqual(out.map((s) => [s.kg, s.reps]), [['', ''], ['85', '6'], ['', '4'], ['85', '6']]);
  const filled = fillSets(lw, key, 85, 6, hist[0]!.exercises[0]!.sets);
  assert.equal(fillSets(filled, key, 85, 6, hist[0]!.exercises[0]!.sets).exercises[0], filled.exercises[0], 'nothing left to fill: unchanged');
  assert.deepEqual(fillSets(lw, key, 0, 11).exercises[0]!.sets[0], { ...lw.exercises[0]!.sets[0]!, kg: '', reps: '11' });
});
