import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLoad, loadComparison, parseGroupTraining, strengthAreasCovered, summarize, togetherMoments, weekRange, type TrainingInput,
} from './groupTraining.ts';

const at = (h: number, m = 0) => new Date(Date.UTC(2026, 11, 22, h, m)).toISOString();
const squat = (kg: number, reps = 5, n = 3) => ({ exerciseId: 'back-squat_barbell', name: 'Back squat', muscles: ['legs', 'glutes'] as TrainingInput['exercises'][number]['muscles'], sets: Array.from({ length: n }, () => ({ kg, reps })) });
const bench = (kg = 60) => ({ exerciseId: 'bench-press_barbell', name: 'Bench press', muscles: ['chest'] as TrainingInput['exercises'][number]['muscles'], sets: [{ kg, reps: 8 }] });
const mine = (kg: number) => ({ exerciseId: 'custom:1', name: 'My secret move', muscles: ['core'] as TrainingInput['exercises'][number]['muscles'], sets: [{ kg, reps: 5 }] });
const w = (userId: string, startedAt: string, durationMin: number, exercises: TrainingInput['exercises']): TrainingInput => ({ userId, startedAt, durationMin, exercises });

test('summarize mirrors the server rules', () => {
  const week = [
    w('ana', at(17), 50, [squat(100), bench(), mine(20)]),
    w('ben', at(17, 20), 40, [squat(80, 8, 2), mine(10)]),
  ];
  const s = summarize(week, [w('ana', at(1), 50, [squat(90)])]);
  assert.deepEqual([s.people, s.sessions, s.sets, s.minutes, s.volumeKg], [2, 2, 8, 90, null]);
  assert.deepEqual(s.favourites, [{ exerciseId: 'back-squat_barbell', name: 'Back squat', people: 2 }], 'custom never listed');
  assert.equal(s.together.length, 1);
  assert.equal(s.members.find((m) => m.userId === 'ana')!.bests, 1);
  assert.equal(s.members.find((m) => m.userId === 'ben')!.bests, 0, 'no history, no best');

  const three = summarize([...week, w('cy', at(6), 30, [squat(50, 10, 1)])]);
  assert.equal(three.volumeKg, 1500 + 480 + 100 + 1280 + 50 + 500);
  assert.equal(three.together.length, 1, 'Cy trained in the morning');
  assert.deepEqual(summarize([w('a', at(17), 30, [bench()]), w('b', at(17, 25), 30, [bench()])]).together, [], 'five minutes is not together');
});

test('parse, areas, weeks and sizes', () => {
  const s = parseGroupTraining({ people: 2, sessions: '3', volume_kg: null, areas: ['legs', 'toes', 'cardio'], members: [{ user_id: 'a', sessions: 2, areas: ['chest'], bests: '1' }], favourites: [], together: [{ a: 'a', b: 'b', times: 1, at: at(1) }] });
  assert.equal(s.sessions, 3);
  assert.deepEqual(s.areas, ['legs', 'cardio']);
  assert.deepEqual(strengthAreasCovered(s), ['legs']);
  assert.equal(s.members[0]!.bests, 1);

  const { from, to } = weekRange(new Date(2026, 11, 23, 15)); // Wednesday
  assert.deepEqual([from.getDay(), from.getDate(), to.getDate()], [1, 21, 28]);
  assert.equal(weekRange(new Date(2026, 11, 27, 23), -1).from.getDate(), 14, 'Sunday belongs to the week that began Monday');

  assert.equal(formatLoad(740), '740 kg');
  assert.equal(formatLoad(18_440), '18.4 t');
  assert.deepEqual(loadComparison(18_440), { thing: 'car', count: 12 });
  assert.deepEqual(loadComparison(30_000), { thing: 'bus', count: 2.5 });
  assert.deepEqual(loadComparison(900), { thing: 'piano', count: 2.3 });
  assert.equal(loadComparison(5), null);
  const moments = togetherMoments([
    { a: 'aino', b: 'mikko', times: 1, at: at(18, 15) }, { a: 'aino', b: 'me', times: 1, at: at(18) }, { a: 'me', b: 'mikko', times: 1, at: at(18, 15) },
    { a: 'leo', b: 'sanna', times: 1, at: new Date(Date.UTC(2026, 11, 24, 17)).toISOString() },
  ], 'me');
  assert.deepEqual(moments.map((m) => m.people), [['me', 'aino', 'mikko'], ['leo', 'sanna']], 'same-day pairs merge; yours first');
});
