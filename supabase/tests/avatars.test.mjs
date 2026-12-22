import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb, newUser, as, rejects } from './harness.mjs';

let db, ana, ben, outsider;
const rpc = (u, sql, params) => as(db, u, sql, params).then((r) => r.rows);
const avatar = (extra = {}) => JSON.stringify({ schema: 'talkoot.avatar/1', catalogue: '0.1.0', face: 'face-oval', hair: 'hair-afro', motion: { idle: 'idle-calm' }, ...extra });

before(async () => {
  db = await freshDb();
  [ana, ben, outsider] = await Promise.all([newUser(db), newUser(db), newUser(db)]);
  for (const [u, n] of [[ana, 'Ana'], [ben, 'Ben'], [outsider, 'Olli']]) await rpc(u, 'select public.upsert_profile($1)', [n]);
  const g = (await rpc(ana, 'select public.create_group($1) as id', ['Crew']))[0].id;
  const code = (await rpc(ana, 'select public.create_invite($1) as c', [g]))[0].c;
  await rpc(ben, 'select public.join_group($1)', [code]);
});

test('new profiles have no avatar (initials)', async () => {
  assert.equal((await rpc(ana, 'select avatar from public.profiles where id = $1', [ana]))[0].avatar, null);
});

test('set_avatar saves a config; group members can read it, outsiders cannot', async () => {
  await rpc(ana, 'select public.set_avatar($1::jsonb)', [avatar()]);
  const [mine] = await rpc(ana, 'select avatar from public.profiles where id = $1', [ana]);
  assert.equal(mine.avatar.hair, 'hair-afro');
  assert.equal((await rpc(ben, 'select avatar from public.profiles where id = $1', [ana]))[0].avatar.face, 'face-oval');
  assert.equal((await rpc(outsider, 'select avatar from public.profiles where id = $1', [ana])).length, 0);
});

test('set_avatar(null) goes back to initials', async () => {
  await rpc(ben, 'select public.set_avatar($1::jsonb)', [avatar()]);
  await rpc(ben, 'select public.set_avatar(null)');
  assert.equal((await rpc(ben, 'select avatar from public.profiles where id = $1', [ben]))[0].avatar, null);
});

test('set_avatar only changes the caller and rejects bad shapes', async () => {
  for (const bad of [
    '[]', '"x"', JSON.stringify({ face: 'face-oval' }), avatar({ schema: 'talkoot.avatar/9' }),
    avatar({ face: 'Face Oval' }), avatar({ hair: 42 }), avatar({ imageUrl: 'https://example.com/a.png' }),
    avatar({ catalogue: 'latest' }), avatar({ motion: 'big' }), avatar({ face: '<script>' }),
  ]) await rejects(rpc(ana, 'select public.set_avatar($1::jsonb)', [bad]), 'invalid_avatar');
  await rejects(rpc(ana, 'select public.set_avatar($1::jsonb)', [avatar({ motion: { pad: 'x'.repeat(3000) } })]), 'check constraint');
  await rejects(rpc(null, 'select public.set_avatar($1::jsonb)', [avatar()]), 'permission denied');
  await rejects(rpc(ana, `update public.profiles set avatar = null where id = $1`, [ana]), 'permission denied');
});
