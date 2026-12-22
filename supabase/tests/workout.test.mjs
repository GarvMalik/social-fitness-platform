import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { freshDb, newUser, as, rejects } from './harness.mjs';

const TZ = 'Europe/Helsinki';
let db, ana, ben, groupId, seasonId;
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const one = async (u, sql, params) => (await rpc(u, sql, params))[0];

const bench = (sets) => ({ exercise_id: 'bench-press_barbell', custom_id: null, name: 'Bench press', equipment: 'barbell', muscles: ['chest'], superset: null, rest_sec: 90, note: 'Felt good', sets });
const row = (sets, custom = null) => ({ exercise_id: custom ? `custom:${custom}` : 'seated-cable-row_cable', custom_id: custom, name: 'Row', equipment: 'cable', muscles: ['back', 'toes'], superset: null, rest_sec: 0, note: '', sets });
const logWorkout = (u, exercises, opts = {}) =>
  one(u, `select public.log_workout($1, now(), $2, $3, $4, $5, false, $6, $7::jsonb) as r`,
    [opts.key ?? randomUUID(), opts.min ?? 50, opts.note ?? null, opts.visibility ?? 'group', opts.muscles ?? ['back', 'chest'], opts.title ?? 'Push', JSON.stringify(exercises)])
    .then((x) => x.r);

before(async () => {
  db = await freshDb();
  [ana, ben] = await Promise.all([newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  groupId = (await one(ana, 'select public.create_group($1) as id', ['Lifters'])).id;
  const code = (await one(ana, 'select public.create_invite($1) as c', [groupId])).c;
  await rpc(ben, 'select public.join_group($1)', [code]);
  const monday = (await db.query(`select date_trunc('week', now() at time zone $1)::date as d`, [TZ])).rows[0].d;
  seasonId = (await one(ana, `select public.start_season($1, 'Winter', $2, $3, 6, 4, 20, 75, 'together', 'points', 100, null) as id`, [groupId, TZ, monday])).id;
});

test('clients cannot write the workout tables directly', async () => {
  await rejects(rpc(ana, `insert into public.custom_exercises (user_id, name, equipment, primary_muscles) values ($1, 'x', 'other', array['legs'])`, [ana]), 'permission denied');
  await rejects(rpc(ana, `insert into public.workouts (user_id, activity_id, started_at) values ($1, gen_random_uuid(), now())`, [ana]), 'permission denied');
  await rejects(rpc(ana, `delete from public.workout_sets`), 'permission denied');
  await rejects(rpc(null, `select public.log_workout(gen_random_uuid(), now(), 30, null, 'group', null, false, null, '[]'::jsonb)`), 'permission denied');
});

test('a workout is a counted gym check-in with its detail, and a retry saves nothing twice', async () => {
  const key = randomUUID();
  const exercises = [bench([{ kg: 60, reps: 10 }, { kg: 72.5, reps: 6 }]), row([{ kg: 50, reps: 12 }])];
  const r = await logWorkout(ana, exercises, { key, note: 'Push day' });
  assert.equal(r.duplicate, false);
  assert.ok(r.workout_id);
  assert.equal(r.seasons.find((s) => s.season_id === seasonId).result, 'counted');
  assert.deepEqual(r.muscles, ['back', 'chest']);
  assert.equal(r.points, 4 + 4 + 4); // 50 gym minutes → effort 4, back + chest → 4

  const act = await one(ana, 'select activity_type, duration_min, note, muscles from public.activities where id = $1', [r.activity_id]);
  assert.deepEqual(act, { activity_type: 'gym', duration_min: 50, note: 'Push day', muscles: ['back', 'chest'] });

  const again = await logWorkout(ana, exercises, { key });
  assert.equal(again.duplicate, true);
  assert.equal(again.workout_id, r.workout_id);
  assert.equal((await rpc(ana, 'select id from public.workouts')).length, 1);

  const ex = await rpc(ana, `select position, exercise_id, muscles, rest_sec, note from public.workout_exercises order by position`);
  assert.deepEqual(ex, [
    { position: 1, exercise_id: 'bench-press_barbell', muscles: ['chest'], rest_sec: 90, note: 'Felt good' },
    { position: 2, exercise_id: 'seated-cable-row_cable', muscles: ['back'], rest_sec: null, note: null },
  ]);
  const sets = await rpc(ana, `select s.position, s.weight_kg::float as kg, s.reps from public.workout_sets s
                               join public.workout_exercises e on e.id = s.workout_exercise_id where e.position = 1 order by s.position`);
  assert.deepEqual(sets, [{ position: 1, kg: 60, reps: 10 }, { position: 2, kg: 72.5, reps: 6 }]);
});

test('workout detail is private to its owner, even in a shared group', async () => {
  assert.equal((await rpc(ben, 'select * from public.workouts')).length, 0);
  assert.equal((await rpc(ben, 'select * from public.workout_exercises')).length, 0);
  assert.equal((await rpc(ben, 'select * from public.workout_sets')).length, 0);
  // ...while the check-in itself is visible to the group as usual.
  assert.equal((await rpc(ben, `select * from public.activities where user_id = $1`, [ana])).length, 1);
});

test('deleting the check-in hides the workout', async () => {
  const r = await logWorkout(ben, [bench([{ kg: 40, reps: 8 }])]);
  assert.equal((await rpc(ben, 'select id from public.workouts')).length, 1);
  await rpc(ben, 'select public.delete_activity($1)', [r.activity_id]);
  assert.equal((await rpc(ben, 'select id from public.workouts')).length, 0);
});

test('invalid workouts are refused and leave no check-in behind', async () => {
  const before = (await rpc(ana, 'select count(*)::int as n from public.activities where user_id = $1', [ana]))[0].n;
  await rejects(logWorkout(ana, []), 'invalid_workout');
  await rejects(logWorkout(ana, [bench([])]), 'invalid_workout');
  await rejects(logWorkout(ana, [bench(Array.from({ length: 51 }, () => ({ kg: 1, reps: 1 })))]), 'invalid_workout');
  await rejects(logWorkout(ana, Array.from({ length: 41 }, () => bench([{ kg: 1, reps: 1 }]))), 'invalid_workout');
  await rejects(logWorkout(ana, [bench([{ kg: 2000, reps: 5 }])]), 'check constraint');
  await rejects(logWorkout(ana, [bench([{ kg: 20, reps: 0 }])]), 'check constraint');
  await rejects(logWorkout(ana, [{ ...bench([{ kg: 20, reps: 5 }]), equipment: 'spaceship' }]), 'check constraint');
  const after = (await rpc(ana, 'select count(*)::int as n from public.activities where user_id = $1', [ana]))[0].n;
  assert.equal(after, before);
});

test('custom exercises: own only, deduplicated, validated, usable in a workout', async () => {
  const id = (await one(ana, `select public.create_custom_exercise('Sled push', 'other', array['legs','toes'], array['glutes','legs']) as id`)).id;
  assert.equal((await one(ana, `select public.create_custom_exercise(' sled PUSH ', 'other', array['legs']) as id`)).id, id);
  const mine = await rpc(ana, 'select name, primary_muscles, secondary_muscles from public.custom_exercises');
  assert.deepEqual(mine, [{ name: 'Sled push', primary_muscles: ['legs'], secondary_muscles: ['glutes'] }]);
  assert.equal((await rpc(ben, 'select * from public.custom_exercises')).length, 0);
  await rejects(rpc(ana, `select public.create_custom_exercise('Nothing', 'other', array['toes'])`), 'invalid_exercise');
  await rejects(rpc(ana, `select public.create_custom_exercise('', 'other', array['legs'])`), 'check constraint');

  // Ben cannot attach Ana's exercise to his workout.
  await rejects(logWorkout(ben, [row([{ kg: 100, reps: 10 }], id)]), 'not_allowed');
  const r = await logWorkout(ana, [row([{ kg: 100, reps: 10 }], id)]);
  assert.equal((await one(ana, 'select custom_exercise_id from public.workout_exercises where workout_id = $1', [r.workout_id])).custom_exercise_id, id);

  await rejects(rpc(ben, 'select public.delete_custom_exercise($1)', [id]), 'not_allowed');
  await rpc(ana, 'select public.delete_custom_exercise($1)', [id]);
  assert.equal((await rpc(ana, 'select * from public.custom_exercises where deleted_at is null')).length, 0);
});

test('a second workout the same day is saved but follows the daily cap', async () => {
  const r = await logWorkout(ana, [bench([{ kg: 60, reps: 5 }])]);
  assert.equal(r.seasons.find((s) => s.season_id === seasonId).result, 'daily_cap');
  assert.ok(r.workout_id);
});
