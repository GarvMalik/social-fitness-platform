import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { freshDb, newUser, as, rejects } from './harness.mjs';

let db, ana, ben, cai, outsider, groupId, activityId, privateId;
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const one = async (u, sql, params) => (await rpc(u, sql, params))[0];

before(async () => {
  db = await freshDb();
  [ana, ben, cai, outsider] = await Promise.all([newUser(db), newUser(db), newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben'], [cai, 'Cai'], [outsider, 'Olli']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  groupId = (await one(ana, 'select public.create_group($1) as id', ['Crew'])).id;
  const code = (await one(ana, 'select public.create_invite($1) as c', [groupId])).c;
  await rpc(ben, 'select public.join_group($1)', [code]);
  await rpc(cai, 'select public.join_group($1)', [code]);
  activityId = (await one(ben, `select public.log_activity($1, 'run', now(), 30) as r`, [randomUUID()])).r.activity_id;
  privateId = (await one(ben, `select public.log_activity($1, 'yoga', now(), 30, null, 'private') as r`, [randomUUID()])).r.activity_id;
});

test('reactions toggle, are visible to the group, and only on visible check-ins', async () => {
  assert.equal((await one(ana, 'select public.toggle_reaction($1, $2) as on', [activityId, 'clap'])).on, true);
  assert.equal((await one(cai, 'select public.toggle_reaction($1, $2) as on', [activityId, 'clap'])).on, true);
  assert.equal((await one(ana, 'select public.toggle_reaction($1, $2) as on', [activityId, 'clap'])).on, false);
  assert.equal((await rpc(ben, 'select * from public.reactions where activity_id = $1', [activityId])).length, 1);
  await rejects(rpc(outsider, 'select public.toggle_reaction($1, $2)', [activityId, 'clap']), 'not_allowed');
  await rejects(rpc(ana, 'select public.toggle_reaction($1, $2)', [privateId, 'clap']), 'not_allowed');
  await rejects(rpc(ana, 'select public.toggle_reaction($1, $2)', [activityId, 'fire']), 'check constraint');
  assert.equal((await rpc(outsider, 'select * from public.reactions')).length, 0);
});

test('comments: members add, outsiders cannot read, author or check-in owner can delete', async () => {
  const c1 = (await one(ana, 'select public.add_comment($1, $2) as id', [activityId, ' Nice run! '])).id;
  const c2 = (await one(cai, 'select public.add_comment($1, $2) as id', [activityId, 'Go Ben'])).id;
  assert.deepEqual((await rpc(ben, 'select body from public.comments order by created_at')).map((r) => r.body), ['Nice run!', 'Go Ben']);
  assert.equal((await rpc(outsider, 'select * from public.comments')).length, 0);
  await rejects(rpc(outsider, 'select public.add_comment($1, $2)', [activityId, 'hi']), 'not_allowed');
  await rejects(rpc(ana, 'select public.add_comment($1, $2)', [activityId, '   ']), 'check constraint');
  await rejects(rpc(cai, 'select public.delete_comment($1)', [c1]), 'not_allowed'); // not author, not owner
  await rpc(ben, 'select public.delete_comment($1)', [c2]); // check-in owner
  await rpc(ana, 'select public.delete_comment($1)', [c1]); // author
  assert.equal((await rpc(ben, 'select * from public.comments')).length, 0);
});

test('reports are write-only', async () => {
  await rpc(ana, `select public.report_content('activity', $1, 'spam', 'test', $2)`, [activityId, groupId]);
  await rejects(rpc(ana, 'select * from public.reports'), 'permission denied');
  await rejects(rpc(outsider, `select public.report_content('activity', $1, 'spam', null, $2)`, [activityId, groupId]), 'not_allowed');
});

test('photo path must be the caller folder and the caller activity', async () => {
  await rpc(ben, 'select public.attach_activity_photo($1, $2)', [activityId, `${ben}/${activityId}.jpg`]);
  assert.equal((await one(ana, 'select photo_path from public.activities where id = $1', [activityId])).photo_path, `${ben}/${activityId}.jpg`);
  await rejects(rpc(ben, 'select public.attach_activity_photo($1, $2)', [activityId, `${ana}/${activityId}.jpg`]), 'invalid_path');
  await rejects(rpc(ana, 'select public.attach_activity_photo($1, $2)', [activityId, `${ana}/${activityId}.jpg`]), 'not_allowed');
});

test('roles: owner promotes and transfers; admins remove members but not admins or the owner', async () => {
  await rejects(rpc(ben, 'select public.set_member_role($1, $2, $3)', [groupId, cai, 'admin']), 'not_allowed');
  await rpc(ana, 'select public.set_member_role($1, $2, $3)', [groupId, ben, 'admin']);
  await rejects(rpc(ben, 'select public.remove_member($1, $2)', [groupId, ana]), 'not_allowed'); // owner
  await rpc(ana, 'select public.transfer_ownership($1, $2)', [groupId, ben]);
  const roles = Object.fromEntries((await rpc(ana, 'select user_id, role from public.group_members where group_id = $1', [groupId])).map((r) => [r.user_id, r.role]));
  assert.equal(roles[ben], 'owner');
  assert.equal(roles[ana], 'admin');
  await rejects(rpc(ana, 'select public.remove_member($1, $2)', [groupId, ben]), 'not_allowed');
  await rpc(ana, 'select public.remove_member($1, $2)', [groupId, cai]);
  assert.equal((await rpc(cai, 'select * from public.groups')).length, 0);
  await rpc(ana, 'select public.update_group($1, $2, 3)', [groupId, 'Crew 2']);
  assert.equal((await one(ben, 'select name from public.groups where id = $1', [groupId])).name, 'Crew 2');
});

test('seasons can be ended by an admin, then a new one started', async () => {
  const monday = (await db.query(`select date_trunc('week', now() at time zone 'Europe/Helsinki')::date as d`)).rows[0].d;
  const s1 = (await one(ben, `select public.start_season($1, 'One', 'Europe/Helsinki', $2, 4, 2) as id`, [groupId, monday])).id;
  await rejects(rpc(outsider, 'select public.end_season($1)', [s1]), 'not_allowed');
  await rpc(ana, 'select public.end_season($1)', [s1]);
  await rpc(ben, `select public.start_season($1, 'Two', 'Europe/Helsinki', $2, 4, 2)`, [groupId, monday]);
});

test('account deletion requests are recorded once and readable by the requester only', async () => {
  await rpc(cai, 'select public.request_account_deletion()');
  await rpc(cai, 'select public.request_account_deletion()');
  assert.equal((await rpc(cai, 'select * from public.deletion_requests')).length, 1);
  assert.equal((await rpc(ana, 'select * from public.deletion_requests')).length, 0);
});
