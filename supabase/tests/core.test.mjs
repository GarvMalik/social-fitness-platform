import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { freshDb, newUser, as, rejects } from './harness.mjs';

let db, ana, ben, cai, outsider, groupId, code, seasonId;
const TZ = 'Europe/Helsinki';
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const checkIn = (u, opts = {}) =>
  rpc(u, 'select public.log_activity($1, $2, $3, $4, null, $5) as r',
    [opts.key ?? randomUUID(), opts.type ?? 'gym', opts.at ?? new Date().toISOString(), opts.min ?? 45, opts.visibility ?? 'group'])
    .then((rows) => rows[0].r);
const resultFor = (r) => r.seasons.find((s) => s.season_id === seasonId)?.result;

before(async () => {
  db = await freshDb();
  [ana, ben, cai, outsider] = await Promise.all([newUser(db), newUser(db), newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben'], [cai, 'Cai'], [outsider, 'Olli']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
});

test('clients cannot write tables directly', async () => {
  await rejects(rpc(ana, `insert into public.groups (name, created_by) values ('x', $1)`, [ana]), 'permission denied');
  await rejects(rpc(ana, `insert into public.season_ledger (season_id, user_id, week, local_date, delta, reason, actor)
                          values (gen_random_uuid(), $1, 1, current_date, 1, 'x', $1)`, [ana]), 'permission denied');
  await rejects(rpc(null, 'select public.create_group($1)', ['Anon']), 'permission denied');
});

test('create group: creator becomes owner, outsiders see nothing', async () => {
  groupId = (await rpc(ana, 'select public.create_group($1) as id', ['Torstai crew']))[0].id;
  assert.deepEqual(await rpc(ana, 'select role from public.group_members where group_id = $1', [groupId]), [{ role: 'owner' }]);
  assert.equal((await rpc(outsider, 'select * from public.groups where id = $1', [groupId])).length, 0);
  await rejects(rpc(ana, 'select public.create_group($1)', ['   ']), 'violates check constraint');
});

test('invites: only admins create; preview; join is idempotent; revoked codes fail', async () => {
  await rejects(rpc(outsider, 'select public.create_invite($1)', [groupId]), 'not_allowed');
  code = (await rpc(ana, 'select public.create_invite($1) as c', [groupId]))[0].c;
  assert.match(code, /^[A-HJ-NP-Z2-9]{8}$/);
  assert.deepEqual(await rpc(ben, 'select * from public.preview_invite($1)', [code.toLowerCase()]), [{ group_name: 'Torstai crew', member_count: 1 }]);
  assert.equal((await rpc(ben, 'select public.join_group($1) as g', [code]))[0].g, groupId);
  await rpc(ben, 'select public.join_group($1)', [code]); // retry is a no-op
  await rpc(cai, 'select public.join_group($1)', [code]);
  assert.equal((await rpc(ana, 'select use_count from public.invitations where code = $1', [code]))[0].use_count, 2);
  await rejects(rpc(ben, 'select public.create_invite($1)', [groupId]), 'not_allowed'); // members are not admins
  assert.equal((await rpc(ben, 'select * from public.invitations')).length, 0);
  const temp = (await rpc(ana, 'select public.create_invite($1) as c', [groupId]))[0].c;
  await rpc(ana, 'select public.revoke_invite($1)', [temp]);
  await rejects(rpc(outsider, 'select public.join_group($1)', [temp]), 'invite_invalid');
  await rejects(rpc(outsider, 'select public.join_group($1)', ['ZZZZZZZZ']), 'invite_invalid');
});

test('season: only admins start it, start must be a Monday', async () => {
  const monday = (await db.query(`select date_trunc('week', now() at time zone $1)::date as d`, [TZ])).rows[0].d;
  await rejects(rpc(ben, `select public.start_season($1,'S',$2,$3,6,4)`, [groupId, TZ, monday]), 'not_allowed');
  await rejects(rpc(ana, `select public.start_season($1,'S','Mars/Base',$2,6,4)`, [groupId, monday]), 'invalid_timezone');
  seasonId = (await rpc(ana, `select public.start_season($1,'Winter season',$2,$3,6,4) as id`, [groupId, TZ, monday]))[0].id;
  await rejects(rpc(ana, `select public.start_season($1,'Second',$2,$3,6,4)`, [groupId, TZ, monday]), 'one_active_season_per_group');
});

test('check-ins: counted, idempotent, capped per day, and validated', async () => {
  assert.equal(resultFor(await checkIn(ana)), 'no_commitment');
  for (const u of [ana, ben, cai]) await rpc(u, 'select public.set_commitment($1, 1)', [seasonId]);

  const key = randomUUID();
  const first = await checkIn(ben, { key });
  assert.equal(resultFor(first), 'counted');
  const retry = await checkIn(ben, { key });
  assert.equal(retry.duplicate, true);
  assert.equal(resultFor(retry), 'counted');
  assert.equal(retry.activity_id, first.activity_id);
  assert.equal(resultFor(await checkIn(ben)), 'daily_cap');
  assert.equal(resultFor(await checkIn(cai, { min: 10 })), 'too_short');
  assert.equal(resultFor(await checkIn(cai, { visibility: 'private' })), 'private');
  await rejects(checkIn(cai, { at: new Date(Date.now() - 49 * 3600e3).toISOString() }), 'too_old');
  await rejects(checkIn(cai, { at: new Date(Date.now() + 3600e3).toISOString() }), 'in_future');
  const ledger = await rpc(ben, 'select sum(delta)::int as n from public.season_ledger where season_id = $1', [seasonId]);
  assert.equal(ledger[0].n, 1);
});

test('week status: strong at threshold, paused members excluded, deletion reverses', async () => {
  const week1 = async () => (await rpc(ana, 'select week, expected, met, paused, strong, full_week from public.season_week_status($1) where week = 1', [seasonId]))[0];
  // Ben met (1/1). Ana and Cai have not: 1 of 3 met -> not strong.
  assert.deepEqual({ ...(await week1()) }, { week: 1, expected: 3, met: 1, paused: 0, strong: false, full_week: false });
  const anaCheckIn = await checkIn(ana, { type: 'run' });
  assert.equal(resultFor(anaCheckIn), 'counted');
  // 2 of 3 = 67% < 75%.
  assert.equal((await week1()).strong, false);
  await rpc(cai, 'select public.set_rest_week($1, 1, true)', [seasonId]);
  // Cai paused: 2 of 2 met -> strong and full.
  assert.deepEqual({ ...(await week1()) }, { week: 1, expected: 2, met: 2, paused: 1, strong: true, full_week: true });
  // Ana deletes her session: reversal entry, week no longer strong.
  await rpc(ana, 'select public.delete_activity($1)', [anaCheckIn.activity_id]);
  assert.equal((await week1()).strong, false);
  const entries = await rpc(ana, 'select delta from public.season_ledger where activity_id = $1 order by id', [anaCheckIn.activity_id]);
  assert.deepEqual(entries.map((e) => e.delta), [1, -1]);
  await rejects(rpc(ben, 'select public.delete_activity($1)', [anaCheckIn.activity_id]), 'not_allowed');
});

test('outsiders cannot read season data or member activity', async () => {
  assert.equal((await rpc(outsider, 'select * from public.season_week_status($1)', [seasonId])).length, 0);
  assert.equal((await rpc(outsider, 'select * from public.season_ledger')).length, 0);
  assert.equal((await rpc(outsider, 'select * from public.activities')).length, 0);
  assert.equal((await rpc(outsider, 'select * from public.profiles where id <> $1', [outsider])).length, 0);
  // Private activities are hidden from other members too.
  const visible = await rpc(ana, `select visibility from public.activities where user_id = $1`, [cai]);
  assert.ok(visible.every((a) => a.visibility === 'group'));
});

test('rest weeks are limited by the budget', async () => {
  await rpc(cai, 'select public.set_rest_week($1, 2, true)', [seasonId]);
  await rejects(rpc(cai, 'select public.set_rest_week($1, 3, true)', [seasonId]), 'no_rest_weeks_left');
});

test('owner cannot leave without transferring; members can leave', async () => {
  await rejects(rpc(ana, 'select public.leave_group($1)', [groupId]), 'transfer_ownership_first');
  await rpc(cai, 'select public.leave_group($1)', [groupId]);
  assert.equal((await rpc(cai, 'select * from public.groups where id = $1', [groupId])).length, 0);
});
