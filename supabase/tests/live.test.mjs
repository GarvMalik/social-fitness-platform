import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb, newUser, as, rejects } from './harness.mjs';

let db, ana, ben, cy, dan;
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const one = async (u, sql, params) => (await rpc(u, sql, params))[0];
const beat = (u, exercise = 'Squat', started = null) => rpc(u, 'select public.live_heartbeat(coalesce($1::timestamptz, now() - interval \'10 minutes\'), $2)', [started, exercise]);
const live = (u) => rpc(u, 'select user_id, exercise from public.live_sessions order by user_id');
const cheer = (from, to, kind = 'strong') => rpc(from, 'select public.send_cheer($1, $2)', [to, kind]);
const cheersFor = (u) => rpc(u, 'select from_user, kind from public.live_cheers where to_user = $1', [u]);

before(async () => {
  db = await freshDb();
  [ana, ben, cy, dan] = await Promise.all([newUser(db), newUser(db), newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben'], [cy, 'Cy'], [dan, 'Dan']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  // Ana and Ben: a private group. Ana and Cy: only a public group. Dan: nobody.
  const priv = (await one(ana, 'select public.create_group($1) as id', ['Friends'])).id;
  const code = (await one(ana, 'select public.create_invite($1) as c', [priv])).c;
  await rpc(ben, 'select public.join_group($1)', [code]);
  const pub = (await one(ana, `select public.create_group('Open gym', 0, 'public') as id`)).id;
  await rpc(cy, 'select public.join_public_group($1)', [pub]);
});

test('live tables are written only through the RPCs', async () => {
  await rejects(rpc(ana, `insert into public.live_sessions (user_id, started_at) values ($1, now())`, [ana]), 'permission denied');
  await rejects(rpc(ana, `insert into public.live_cheers (to_user, session_started, from_user, kind) values ($1, now(), $1, 'clap')`, [ana]), 'permission denied');
  await rejects(rpc(null, 'select public.live_end()'), 'permission denied');
});

test('only private-group friends see that you are training', async () => {
  await beat(ana, 'Bench press');
  assert.deepEqual((await live(ben)).map((r) => r.exercise), ['Bench press']);
  assert.equal((await live(cy)).length, 0, 'public group co-member sees nothing');
  assert.equal((await live(dan)).length, 0);
  assert.equal((await live(ana)).length, 1, 'you see your own');
});

test('a session drops off when the heartbeat stops, and ends on finish', async () => {
  await db.query(`update public.live_sessions set updated_at = now() - interval '4 minutes' where user_id = $1`, [ana]);
  assert.equal((await live(ben)).length, 0, 'stale');
  await beat(ana, 'Squat');
  assert.equal((await live(ben)).length, 1);
  await rpc(ana, 'select public.live_end()');
  assert.equal((await live(ben)).length, 0);
});

test('bad heartbeats are refused', async () => {
  await rejects(beat(ana, 'Squat', new Date(Date.now() + 3_600_000).toISOString()), 'invalid_live');
  await rejects(beat(ana, 'Squat', new Date(Date.now() - 13 * 3_600_000).toISOString()), 'invalid_live');
  await beat(ana, 'x'.repeat(80));
  assert.equal((await live(ana))[0].exercise.length, 60, 'long names are trimmed');
});

test('cheers: friends only, while live, three per session, never yourself', async () => {
  const started = new Date(Date.now() - 600_000).toISOString();
  await beat(ana, 'Deadlift', started);
  await cheer(ben, ana, 'strong');
  await cheer(ben, ana, 'clap');
  await cheer(ben, ana, 'heart');
  await rejects(cheer(ben, ana), 'too_many_cheers');
  await rejects(cheer(cy, ana), 'not_live');
  await rejects(cheer(ana, ana), 'not_allowed');
  await rejects(cheer(ben, ana, 'boo'), 'invalid_cheer');
  assert.deepEqual((await cheersFor(ana)).map((c) => c.kind).sort(), ['clap', 'heart', 'strong']);
  assert.equal((await rpc(cy, 'select * from public.live_cheers')).length, 0, 'others cannot read cheers');
  assert.equal((await rpc(ben, 'select * from public.live_cheers')).length, 3, 'the sender sees what they sent');

  // A new session starts fresh: old cheers are tidied away and the limit resets.
  await beat(ana, 'Squat', new Date().toISOString());
  assert.equal((await cheersFor(ana)).length, 0);
  await cheer(ben, ana);
  await rpc(ana, 'select public.live_end()');
  await rejects(cheer(ben, ana), 'not_live');
});
