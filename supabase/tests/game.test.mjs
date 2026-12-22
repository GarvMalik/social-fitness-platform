import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { freshDb, newUser, as, rejects } from './harness.mjs';

const TZ = 'Europe/Helsinki';
let db, ana, ben, cai, olli, monday;
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const one = async (u, sql, params) => (await rpc(u, sql, params))[0];
const log = (u, type, minutes, muscles = null, opts = {}) =>
  one(u, `select public.log_activity($1, $2, now(), $3, null, $4, $5, $6) as r`,
    [randomUUID(), type, minutes, opts.visibility ?? 'group', muscles, opts.sharePublic ?? false]).then((x) => x.r);

async function groupWith(owner, name, members, visibility = 'private') {
  const id = (await one(owner, 'select public.create_group($1, 0, $2) as id', [name, visibility])).id;
  const code = (await one(owner, 'select public.create_invite($1) as c', [id])).c;
  for (const m of members) await rpc(m, 'select public.join_group($1)', [code]);
  return id;
}

before(async () => {
  db = await freshDb();
  [ana, ben, cai, olli] = await Promise.all([newUser(db), newUser(db), newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben'], [cai, 'Cai'], [olli, 'Olli']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  monday = (await db.query(`select date_trunc('week', now() at time zone $1)::date as d`, [TZ])).rows[0].d;
});

test('points: show up + time (max 90 min) + body bonus (max 4); areas cleaned or defaulted', async () => {
  const pts = async (minutes, muscles, type = 'gym') =>
    (await db.query('select private.activity_points($1, private.clean_muscles($2)) as p', [minutes, muscles])).rows[0].p;
  assert.equal(await pts(60, ['chest', 'legs', 'arms']), 4 + 4 + 4); // bonus 5 capped at 4
  assert.equal(await pts(30, ['legs', 'cardio']), 4 + 2 + 3);
  assert.equal(await pts(240, ['cardio']), 4 + 6 + 1); // time stops at 90 minutes
  assert.equal(await pts(null, []), 4 + 2); // unknown duration counts as 30 minutes
  assert.deepEqual((await db.query(`select private.clean_muscles(array['toes','legs','legs','chest']) as m`)).rows[0].m, ['chest', 'legs']);
  assert.deepEqual((await db.query(`select private.default_muscles('swim') as m`)).rows[0].m, ['back', 'cardio', 'shoulders']);
});

test('effort points: how hard × how long, by pace for walks, runs and rides (mirrors app/src/data/effort.ts)', async () => {
  const pts = async (type, minutes, muscles, distance = null) =>
    (await db.query('select private.activity_points($1, $2, $3, $4) as p', [type, minutes, muscles, distance])).rows[0].p;
  const met = async (type, minutes, distance) => Number((await db.query('select private.activity_met($1, $2, $3) as m', [type, minutes, distance])).rows[0].m);
  assert.equal(await met('walk', 60, 4800), 3.5);
  assert.equal(await met('walk', 60, 4400), 3.3);
  assert.equal(await met('run', 30, 5000), 10);
  assert.equal(await met('run', 30, 20000), 14.5);
  assert.equal(await met('yoga', 60, 3000), 2.5);
  assert.equal(await pts('walk', 30, ['legs', 'cardio'], 2400), 9); // a 30-minute walk earns what it did before
  assert.equal(await pts('run', 30, ['legs', 'cardio'], 5000), 10);
  assert.equal(await pts('yoga', 60, ['core']), 4 + 3 + 1);
  assert.equal(await pts('gym', 90, ['chest', 'back', 'legs', 'glutes', 'arms']), 14);
  assert.equal(await pts('cycle', 300, ['legs'], 100000), 4 + 6 + 2); // effort stops at 6
});

test('a tracked session stores its distance; impossible ones are refused', async () => {
  const track = (type, minutes, distance) => one(ana, `select public.log_activity($1, $2, now(), $3, null, 'private', null, false, $4) as r`,
    [randomUUID(), type, minutes, distance]).then((x) => x.r);
  const r = await track('run', 30, 5000);
  assert.equal(r.points, 4 + 3 + 3);
  const row = (await db.query('select distance_m from public.activities where id = $1', [r.activity_id])).rows[0];
  assert.equal(row.distance_m, 5000);
  await rejects(track('walk', 10, 5000), 'implausible_distance'); // 30 km/h is not a walk
  await rejects(track('yoga', 30, 1000), 'distance_not_allowed');
  await rejects(track('run', null, 1000), 'distance_not_allowed');
});

test('team points mode: no personal goal needed; strong when the weekly target is reached', async () => {
  const g = await groupWith(ana, 'Points crew', [ben, cai]);
  const s = (await one(ana, `select public.start_season($1,'Points',$2,$3,4,2,20,75,'together','points',25) as id`, [g, TZ, monday])).id;
  const a = await log(ana, 'gym', 60, ['chest', 'legs']); // 4 + effort 5 (gym is a bit harder than moderate) + 4 = 13
  assert.equal(a.points, 13);
  assert.equal(a.seasons[0].result, 'counted');
  await log(ben, 'run', 30); // 4 + 3 + 3 = 10, default legs+cardio
  let wk = (await rpc(ana, 'select * from public.season_week_status($1) where week = 1', [s]))[0];
  assert.equal(wk.points, 23);
  assert.equal(wk.strong, false);
  await log(cai, 'walk', 30); // 4 + 2 + 3 = 9
  wk = (await rpc(ana, 'select * from public.season_week_status($1) where week = 1', [s]))[0];
  assert.equal(wk.points, 32);
  assert.equal(wk.strong, true);
  assert.equal(wk.full_week, true); // everyone did their part
  assert.deepEqual(wk.muscles, ['cardio', 'chest', 'legs']);
  const second = await log(ana, 'gym', 60, ['back']); // daily cap: no extra points
  assert.equal(second.seasons[0].result, 'daily_cap');
  assert.equal((await one(ana, 'select public.group_points($1) as p', [g])).p, 32);
  assert.equal((await one(olli, 'select public.group_points($1) as p', [g])).p, 0); // outsiders learn nothing
});

test('full body mode: strong when the group covers enough areas together', async () => {
  const d1 = await newUser(db), d2 = await newUser(db);
  for (const [u, n] of [[d1, 'Dee'], [d2, 'Eve']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  const g = await groupWith(d1, 'Body crew', [d2]);
  const s = (await one(d1, `select public.start_season($1,'Body',$2,$3,4,2,20,75,'together','body',null,4) as id`, [g, TZ, monday])).id;
  await log(d1, 'gym', 45, ['chest', 'back']);
  let wk = (await rpc(d1, 'select * from public.season_week_status($1) where week = 1', [s]))[0];
  assert.equal(wk.strong, false);
  await log(d2, 'run', 30);
  wk = (await rpc(d1, 'select * from public.season_week_status($1) where week = 1', [s]))[0];
  assert.deepEqual(wk.muscles, ['back', 'cardio', 'chest', 'legs']);
  assert.equal(wk.strong, true);
  const mine = (await rpc(d2, 'select * from public.season_member_weeks($1) where week = 1 and user_id = $2', [s, d2]))[0];
  assert.deepEqual(mine.muscles, ['cardio', 'legs']);
  assert.equal(mine.met, true);
});

test('personal goals mode still requires a goal', async () => {
  const d = await newUser(db); await rpc(d, 'select public.upsert_profile($1)', ['Fay']);
  const g = (await one(d, 'select public.create_group($1) as id', ['Solo'])).id;
  await rpc(d, `select public.start_season($1,'Classic',$2,$3,4,2)`, [g, TZ, monday]);
  assert.equal((await log(d, 'gym', 45)).seasons[0].result, 'no_commitment');
});

test('public groups: discoverable and joinable; private ones are not', async () => {
  const pub = await groupWith(ana, 'Open gym', [], 'public');
  const priv = (await one(ana, 'select public.create_group($1) as id', ['Secret'])).id;
  const found = await rpc(olli, `select * from public.discover_groups('open', null)`);
  assert.deepEqual(found.map((g) => g.name), ['Open gym']);
  assert.equal(found[0].member_count, 1);
  assert.equal(found[0].is_member, false);
  assert.equal((await rpc(olli, `select * from public.discover_groups(null, 'running')`)).length, 0);
  await rpc(olli, 'select public.join_public_group($1)', [pub]);
  await rejects(rpc(olli, 'select public.join_public_group($1)', [priv]), 'not_allowed');
  assert.equal((await rpc(olli, `select * from public.discover_groups('open', null)`))[0].is_member, true);
  await rpc(ana, 'select public.remove_member($1, $2)', [pub, olli]);
  await rejects(rpc(olli, 'select public.join_public_group($1)', [pub]), 'not_allowed');
  assert.equal((await rpc(olli, `select * from public.discover_groups('open', null)`)).length, 0);
});

test('privacy: check-ins reach public-group strangers only when shared there; photos follow the check-in', async () => {
  const g1 = await newUser(db), g2 = await newUser(db), stranger = await newUser(db);
  for (const [u, n] of [[g1, 'Gus'], [g2, 'Hal'], [stranger, 'Ivo']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  await groupWith(g1, 'Friends', [g2]); // private
  const pub = await groupWith(g1, 'Big public', [], 'public');
  await rpc(stranger, 'select public.join_public_group($1)', [pub]);
  const normal = (await log(g1, 'gym', 40)).activity_id;
  const shared = (await log(g1, 'run', 40, null, { sharePublic: true })).activity_id;
  const seen = async (u) => (await rpc(u, 'select id from public.activities where user_id = $1', [g1])).map((r) => r.id).sort();
  assert.deepEqual(await seen(g2), [normal, shared].sort()); // friend sees both
  assert.deepEqual(await seen(stranger), [shared]); // stranger sees only the shared one
  await rejects(rpc(stranger, 'select public.toggle_reaction($1, $2)', [normal, 'clap']), 'not_allowed');
  await rpc(g1, 'select public.attach_activity_photo($1, $2)', [normal, `${g1}/${normal}.jpg`]);
  const canSee = async (u) => (await one(u, 'select private.can_see_photo($1) as ok', [`${g1}/${normal}.jpg`])).ok;
  assert.equal(await canSee(g2), true);
  assert.equal(await canSee(stranger), false);
  // Names are still visible to co-members (they share a group).
  assert.equal((await rpc(stranger, 'select display_name from public.profiles where id = $1', [g1]))[0].display_name, 'Gus');
});

test('group profile: admins edit description, only the owner changes visibility', async () => {
  const g = await groupWith(ana, 'Profiled', [ben]);
  await rpc(ana, 'select public.set_member_role($1, $2, $3)', [g, ben, 'admin']);
  await rpc(ben, `select public.update_group_profile($1, 'Morning lifts', 'gym', 'private')`, [g]);
  await rejects(rpc(ben, `select public.update_group_profile($1, 'x', 'gym', 'public')`, [g]), 'owner_only');
  await rpc(ana, `select public.update_group_profile($1, 'Morning lifts', 'gym', 'public')`, [g]);
  const row = await one(ben, 'select visibility, focus, description from public.groups where id = $1', [g]);
  assert.deepEqual({ ...row }, { visibility: 'public', focus: 'gym', description: 'Morning lifts' });
  await rejects(rpc(cai, `select public.update_group_profile($1, 'x', 'gym', 'private')`, [g]), 'not_allowed');
});

test('chat: members only, author or admin deletes, rate limited, reportable', async () => {
  const g = await groupWith(ana, 'Chatty', [ben]);
  const m1 = (await one(ben, 'select public.post_message($1, $2) as id', [g, ' Who is in for Thursday? '])).id;
  assert.deepEqual((await rpc(ana, 'select body from public.group_messages where group_id = $1', [g])).map((r) => r.body), ['Who is in for Thursday?']);
  assert.equal((await rpc(olli, 'select * from public.group_messages where group_id = $1', [g])).length, 0);
  await rejects(rpc(olli, 'select public.post_message($1, $2)', [g, 'hi']), 'not_allowed');
  await rejects(rpc(ben, 'select public.post_message($1, $2)', [g, '   ']), 'check constraint');
  await rpc(ana, `select public.report_content('message', $1, 'spam', null, $2)`, [m1, g]);
  await rpc(ana, 'select public.delete_message($1)', [m1]); // admin (owner)
  assert.equal((await rpc(ben, 'select * from public.group_messages where group_id = $1', [g])).length, 0);
  const mine = (await one(ana, 'select public.post_message($1, $2) as id', [g, 'Me'])).id;
  await rejects(rpc(ben, 'select public.delete_message($1)', [mine]), 'not_allowed');
  for (let i = 0; i < 19; i++) await rpc(ben, 'select public.post_message($1, $2)', [g, `m${i}`]);
  await rejects(rpc(ben, 'select public.post_message($1, $2)', [g, 'too many']), 'rate_limited');
});
