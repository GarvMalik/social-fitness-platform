import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { freshDb, newUser, as, rejects } from './harness.mjs';

let db, ana, ben, cy, eve, crew, open;
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const one = async (u, sql, params) => (await rpc(u, sql, params))[0];

const ex = (id, name, muscles, sets, equipment = 'barbell') => ({ exercise_id: id, custom_id: null, name, equipment, muscles, superset: null, rest_sec: 90, note: '', sets });
const squat = (kg = 100, reps = 5, n = 3) => ex('back-squat_barbell', 'Back squat', ['legs', 'glutes'], Array.from({ length: n }, () => ({ kg, reps })));
const bench = (kg = 60) => ex('bench-press_barbell', 'Bench press', ['chest'], [{ kg, reps: 8, warmup: false }]);
const plank = () => ex('plank_bodyweight', 'Plank', ['core'], [{ kg: 0, reps: 1 }], 'bodyweight');

const log = (u, exercises, opts = {}) =>
  one(u, `select public.log_workout($1, now() - make_interval(mins => $6::int), $2, null, $3, null, $4, 'Lift', $5::jsonb) as r`,
    [randomUUID(), opts.min ?? 50, opts.visibility ?? 'group', opts.sharePublic ?? false, JSON.stringify(exercises), opts.ago ?? 0])
    .then((x) => x.r);
const summary = (u, group = crew) =>
  one(u, `select public.group_training_summary($1, now() - interval '2 days', now() + interval '1 hour') as s`, [group]).then((x) => x.s);

before(async () => {
  db = await freshDb();
  [ana, ben, cy, eve] = await Promise.all([newUser(db), newUser(db), newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben'], [cy, 'Cy'], [eve, 'Eve']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  crew = (await one(ana, 'select public.create_group($1) as id', ['Crew'])).id;
  const code = (await one(ana, 'select public.create_invite($1) as c', [crew])).c;
  await rpc(ben, 'select public.join_group($1)', [code]);
  await rpc(cy, 'select public.join_group($1)', [code]);
  open = (await one(ana, `select public.create_group('Open gym', 0, 'public') as id`)).id;
  await rpc(eve, 'select public.join_public_group($1)', [open]);
});

test('only members can read it, for at most a week', async () => {
  await rejects(summary(eve), 'not_allowed');
  await rejects(rpc(ana, `select public.group_training_summary($1, now(), now() - interval '1 day')`, [crew]), 'invalid_range');
  await rejects(rpc(ana, `select public.group_training_summary($1, now() - interval '9 days', now())`, [crew]), 'invalid_range');
  await rejects(rpc(null, `select public.group_training_summary($1, now() - interval '1 day', now())`, [crew]), 'permission denied');
  const s = await summary(ana);
  assert.deepEqual([s.people, s.sessions, s.sets, s.members, s.together], [0, 0, 0, [], []]);
});

test('totals without anyone’s numbers; favourites need two people; overlap counts as together', async () => {
  await log(ana, [squat(), bench()]);
  await log(ben, [squat(80, 8, 2), plank()], { ago: 20 });
  await log(ben, [bench()], { visibility: 'private', ago: 300 });
  const s = await summary(cy);
  assert.equal(s.people, 2);
  assert.equal(s.sessions, 2, 'private check-in is not counted');
  assert.equal(s.sets, 3 + 1 + 2 + 1);
  assert.equal(s.volume_kg, null, 'volume hidden with fewer than three people');
  assert.deepEqual([...s.areas].sort(), ['chest', 'core', 'glutes', 'legs']);
  assert.deepEqual(s.favourites, [{ exercise_id: 'back-squat_barbell', name: 'Back squat', people: 2 }]);
  const a = s.members.find((m) => m.user_id === ana);
  assert.deepEqual({ ...a, areas: [...a.areas].sort() }, { user_id: ana, sessions: 1, minutes: 50, sets: 4, areas: ['chest', 'glutes', 'legs'], bests: 0 });
  assert.equal(s.together.length, 1);
  assert.deepEqual([s.together[0].a, s.together[0].b].sort(), [ana, ben].sort());
  assert.ok(!JSON.stringify(s).includes('weight'), 'no weights in the payload');
});

test('a third person shows the group volume; workouts far apart are not together', async () => {
  await log(cy, [squat(50, 10, 1)], { ago: 600, min: 30 });
  const s = await summary(ana);
  assert.equal(s.people, 3);
  assert.equal(s.volume_kg, 100 * 5 * 3 + 60 * 8 + 80 * 8 * 2 + 0 + 50 * 10);
  assert.equal(s.together.length, 1, 'Cy trained ten hours earlier');
});

test('personal bests count against earlier weeks; deleted check-ins drop out', async () => {
  const old = await log(ana, [squat(90)]);
  await db.query(`update public.workouts set started_at = now() - interval '20 days' where id = $1`, [old.workout_id]);
  assert.equal((await summary(ben)).members.find((m) => m.user_id === ana).bests, 1);

  const gone = await log(cy, [bench(40)]);
  assert.equal((await summary(ana)).members.find((m) => m.user_id === cy).sessions, 2);
  await db.query(`update public.activities set deleted_at = now() where id = $1`, [gone.activity_id]);
  assert.equal((await summary(ana)).members.find((m) => m.user_id === cy).sessions, 1);
});

test('public groups count only check-ins shared there', async () => {
  await log(eve, [squat()]);
  assert.equal((await summary(ana, open)).people, 0, 'Ana and Eve did not share to the public group');
  await log(eve, [squat()], { sharePublic: true });
  const s = await summary(ana, open);
  assert.deepEqual([s.people, s.sessions], [1, 1]);
});
