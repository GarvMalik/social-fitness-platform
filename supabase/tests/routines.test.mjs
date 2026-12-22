import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb, newUser, as, rejects } from './harness.mjs';

let db, ana, ben, cy;
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const one = async (u, sql, params) => (await rpc(u, sql, params))[0];

const squat = { exercise_id: 'squat_barbell', name: 'Squat', equipment: 'barbell', sets: 3, rest_sec: 120, superset: null };
const press = { exercise_id: 'overhead-press_barbell', name: 'Overhead press', equipment: 'barbell', sets: 3, rest_sec: 90, superset: 0, kg: 60 };
const save = (u, name, exercises, { id = null, shared = false } = {}) =>
  one(u, 'select public.save_routine($1, $2, $3::jsonb, $4) as id', [id, name, JSON.stringify(exercises), shared]).then((r) => r.id);
const visible = (u) => rpc(u, 'select id, name, exercises, shared from public.routines order by created_at');

before(async () => {
  db = await freshDb();
  [ana, ben, cy] = await Promise.all([newUser(db), newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben'], [cy, 'Cy']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  const groupId = (await one(ana, 'select public.create_group($1) as id', ['Lifters'])).id;
  const code = (await one(ana, 'select public.create_invite($1) as c', [groupId])).c;
  await rpc(ben, 'select public.join_group($1)', [code]);
});

test('routines are written only through the RPCs', async () => {
  await rejects(rpc(ana, `insert into public.routines (user_id, name, exercises) values ($1, 'x', '[{}]')`, [ana]), 'permission denied');
  await rejects(rpc(null, `select public.save_routine(null, 'x', '[]'::jsonb, false)`), 'permission denied');
});

test('saving cleans the plan and keeps no numbers', async () => {
  const id = await save(ana, '  Leg day ', [squat, press]);
  const [r] = await visible(ana);
  assert.equal(r.id, id);
  assert.equal(r.name, 'Leg day');
  assert.deepEqual(r.exercises[1], { exercise_id: 'overhead-press_barbell', name: 'Overhead press', equipment: 'barbell', sets: 3, rest_sec: 90, superset: 0 });
  assert.equal('kg' in r.exercises[1], false);
});

test('bad plans are refused', async () => {
  await rejects(save(ana, 'Empty', []), 'invalid_routine');
  await rejects(save(ana, '', [squat]), 'invalid_routine');
  await rejects(save(ana, 'Too many sets', [{ ...squat, sets: 21 }]), 'invalid_routine');
  await rejects(save(ana, 'Bad equipment', [{ ...squat, equipment: 'tractor' }]), 'invalid_routine');
  await rejects(save(ana, 'Long rest', [{ ...squat, rest_sec: 900 }]), 'invalid_routine');
  await rejects(save(ana, 'Not a list', { a: 1 }), 'invalid_routine');
});

test('a routine is private until shared, then only group mates see it', async () => {
  const id = await save(ana, 'Push', [press]);
  assert.equal((await visible(ben)).length, 0);
  await save(ana, 'Push', [press], { id, shared: true });
  assert.deepEqual((await visible(ben)).map((r) => r.name), ['Push']);
  assert.equal((await visible(cy)).length, 0, 'not in a group with Ana');
});

test('only the owner can change or delete a routine', async () => {
  const id = await save(ana, 'Pull', [squat], { shared: true });
  await rejects(save(ben, 'Mine now', [squat], { id }), 'not_allowed');
  await rejects(rpc(ben, 'select public.delete_routine($1)', [id]), 'not_allowed');
  await rpc(ana, 'select public.delete_routine($1)', [id]);
  assert.equal((await visible(ana)).some((r) => r.id === id), false);
  assert.equal((await visible(ben)).some((r) => r.id === id), false);
  await rejects(rpc(ana, 'select public.delete_routine($1)', [id]), 'not_allowed');
});

test('each person keeps at most 50 routines', async () => {
  for (let i = (await visible(cy)).length; i < 50; i++) await save(cy, `R${i}`, [squat]);
  await rejects(save(cy, 'One more', [squat]), 'too_many_routines');
});
