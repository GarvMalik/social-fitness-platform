import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES, type Exercise } from './exercises.ts';
import { enqueue, flushOutbox, isNetworkError, recordFromInput, retryDelay, type OutboxItem } from './outbox.ts';
import { gapExercises, groupGap, knownExercise, remainingGap, routineFromWorkout, routineSummary, startFromRoutine, type Routine } from './routines.ts';
import type { CheckInOutcome, GroupSummary } from './types.ts';
import { addExercises, newWorkout, type WorkoutInput, type WorkoutRecord } from './workout.ts';

let n = 0;
const id = () => `id${n++}`;
const mine: Exercise = { id: 'custom:abc', name: 'Sled push', equipment: 'other', primary: ['legs'], secondary: [], custom: true };

test('a routine keeps the plan of a workout but no numbers', () => {
  let w = addExercises(newWorkout('u', 'w', 'k'), ['squat_barbell', 'custom:abc'], [], id, () => 90);
  w = { ...w, exercises: w.exercises.map((e, i) => ({ ...e, superset: i === 0 ? 0 : null, sets: e.sets.map((s) => ({ ...s, kg: '80', reps: '5', done: true })) })) };
  const plan = routineFromWorkout(w, [mine]);
  assert.deepEqual(plan[0]!, { exerciseId: 'squat_barbell', name: 'Squat', equipment: 'barbell', sets: 1, restSec: 90, superset: 0 });
  assert.equal(plan[1]!.name, 'Sled push');
  assert.equal(JSON.stringify(plan).includes('80'), false);
});

test('starting a routine fills the workout and leaves out other people’s custom exercises', () => {
  const r: Routine = {
    id: 'r1', name: 'Legs', shared: true, updatedAt: '', owner: { id: 'aino', name: 'Aino', colorIndex: 1 },
    exercises: [
      { exerciseId: 'squat_barbell', name: 'Squat', equipment: 'barbell', sets: 3, restSec: 120, superset: 0 },
      { exerciseId: 'custom:zzz', name: 'Aino’s thing', equipment: 'other', sets: 2, restSec: 0, superset: 0 },
      { exerciseId: 'custom:abc', name: 'Sled push', equipment: 'other', sets: 30, restSec: 0, superset: null },
    ],
  };
  const { workout, skipped } = startFromRoutine(newWorkout('u', 'w', 'k'), r, [mine], id);
  assert.equal(skipped, 1);
  assert.deepEqual(workout.exercises.map((e) => e.exerciseId), ['squat_barbell', 'custom:abc']);
  assert.equal(workout.exercises[0]!.sets.length, 3);
  assert.equal(workout.exercises[1]!.sets.length, 20, 'capped');
  assert.equal(workout.exercises[0]!.superset, null, 'a superset of one is dissolved');
  assert.equal(workout.routineId, null, 'someone else’s routine is not offered for update');
  assert.equal(startFromRoutine(newWorkout('u', 'w', 'k'), { ...r, owner: null }, [mine], id).workout.routineId, 'r1');
  assert.equal(knownExercise('squat_barbell', []), true);
  assert.equal(knownExercise('nope_barbell', []), false);
  assert.equal(routineSummary(r, (k) => `and ${k} more`), 'Squat, Aino’s thing and 1 more');
});

const group = (over: Partial<GroupSummary> & { mode?: 'body' | 'points'; muscles?: GroupSummary['thisWeek'] extends infer W ? W extends { muscles: infer M } ? M : never : never }): GroupSummary => ({
  id: 'g', name: 'Crew', color_index: 0, visibility: 'private', description: null, focus: 'gym', role: 'member', member_count: 3, totalPoints: 0,
  season: { id: 's', group_id: 'g', name: 'W', timezone: 'UTC', starts_on: '2026-12-14', weeks: 6, min_minutes: 20, threshold_pct: 75, target_strong_weeks: 4, mode: 'together', max_rest_weeks: 1, status: 'active', goal_mode: over.mode ?? 'body', weekly_points: null, body_target: 8 },
  currentWeek: 2, thisWeek: { week: 2, expected: 3, met: 1, paused: 0, strong: false, full_week: false, points: 20, muscles: over.muscles ?? ['legs', 'back', 'chest'] },
  myWeek: null, strongWeeks: 0, members: [], memberWeeksNow: [], memberWeeks: [], weeks: [], ...over,
}) as GroupSummary;

test('the group gap shows only for Full body groups with something left', () => {
  assert.deepEqual(groupGap([group({})])?.missing, ['shoulders', 'arms', 'core', 'glutes', 'cardio']);
  assert.equal(groupGap([group({ mode: 'points' })]), null);
  assert.equal(groupGap([group({ muscles: ['chest', 'back', 'shoulders', 'arms', 'core', 'glutes', 'legs', 'cardio'] })]), null, 'all done');
  assert.equal(groupGap([group({ muscles: [] })]), null, 'nothing yet: no nagging on Monday morning');
  const gap = groupGap([group({ muscles: ['legs', 'back', 'chest', 'shoulders', 'arms', 'glutes'] })]);
  assert.deepEqual(gap?.missing, ['core', 'cardio']);
  const w = addExercises(newWorkout('u', 'w', 'k'), ['crunch_bodyweight'], [], id);
  assert.equal(w.exercises.length, 1);
  assert.deepEqual(remainingGap(gap, w, []), ['cardio'], 'the crunches in this workout already cover core');
  assert.deepEqual(remainingGap(null, w, []), []);
});

test('gap suggestions take turns between areas and prefer what you know', () => {
  const history: WorkoutRecord[] = [{ id: 'h', startedAt: '2026-12-01T10:00:00Z', exercises: [{ exerciseId: EXERCISES.find((e) => e.primary.includes('core'))!.id, sets: [{ kg: 0, reps: 10 }] }] }];
  const picks = gapExercises(['core', 'cardio'], EXERCISES, history, 4);
  assert.equal(picks.length, 4);
  assert.equal(picks[0]!.id, history[0]!.exercises[0]!.exerciseId);
  assert.ok(picks[0]!.primary.includes('core'));
  assert.ok(picks[1]!.primary.includes('cardio'));
  assert.equal(new Set(picks.map((p) => p.id)).size, 4);
});

const input = (key: string): WorkoutInput => ({
  clientKey: key, title: 'Push', startedAt: new Date('2026-12-20T17:00:00Z'), durationMin: 45, note: '', visibility: 'group', sharePublic: false,
  muscles: ['chest'], exercises: [{ exerciseId: 'bench-press_barbell', customId: null, name: 'Bench press', equipment: 'barbell', muscles: ['chest'], superset: null, restSec: 90, note: '', sets: [{ kg: 60, reps: 8 }] }],
});
const ok = (key: string) => ({ activityId: key } as CheckInOutcome);

test('network errors are retried, server answers are not', () => {
  assert.equal(isNetworkError({ message: 'TypeError: Failed to fetch', code: '' }), true);
  assert.equal(isNetworkError(new TypeError('Network request failed')), true);
  assert.equal(isNetworkError({ message: 'too_old', code: 'P0001' }), false);
  assert.equal(isNetworkError({ message: 'fetch failed', status: 401 }), false);
  assert.equal(isNetworkError(null), false);
  assert.deepEqual([0, 1, 2, 10].map(retryDelay), [15, 30, 60, 600]);
});

test('the outbox sends oldest first, keeps the rest when offline, and drops what the server refuses', async () => {
  let q: OutboxItem[] = [];
  q = enqueue(q, input('a'), new Date('2026-12-20T18:00:00Z'));
  q = enqueue(q, input('b'), new Date('2026-12-20T19:00:00Z'));
  q = enqueue(q, input('a'), new Date('2026-12-20T20:00:00Z'));
  assert.deepEqual(q.map((i) => i.input.clientKey), ['b', 'a'], 'queuing the same workout twice keeps one copy');
  assert.equal(recordFromInput(q[0]!.input).exercises[0]!.sets[0]!.kg, 60);

  const offline = await flushOutbox(q, async () => { throw new TypeError('Failed to fetch'); });
  assert.deepEqual(offline.kept.map((i) => [i.input.clientKey, i.tries]), [['b', 1], ['a', 0]]);

  const sentKeys: string[] = [];
  const mixed = await flushOutbox(q, async (x) => {
    sentKeys.push(x.clientKey);
    assert.ok(x.startedAt instanceof Date);
    if (x.clientKey === 'b') throw Object.assign(new Error('too_old'), { code: 'P0001' });
    return ok(x.clientKey);
  });
  assert.deepEqual(sentKeys, ['b', 'a']);
  assert.deepEqual(mixed.sent.map((s) => s.outcome.activityId), ['a']);
  assert.deepEqual(mixed.dropped.map((d) => d.item.input.clientKey), ['b']);
  assert.equal(mixed.kept.length, 0);
});
