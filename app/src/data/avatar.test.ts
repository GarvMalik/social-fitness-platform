import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanAvatar, DEFAULT_AVATAR, randomAvatar, seededAvatar } from './avatar.ts';

test('cleanAvatar keeps a complete, known avatar', () => {
  assert.deepEqual(cleanAvatar(DEFAULT_AVATAR), DEFAULT_AVATAR);
  assert.deepEqual(cleanAvatar({ ...DEFAULT_AVATAR, extra: 'ignored' }), DEFAULT_AVATAR);
});

test('cleanAvatar rejects unknown or missing parts', () => {
  assert.equal(cleanAvatar(null), null);
  assert.equal(cleanAvatar('panda'), null);
  assert.equal(cleanAvatar({ ...DEFAULT_AVATAR, hair: 'mohawk' }), null);
  assert.equal(cleanAvatar({ ...DEFAULT_AVATAR, skin: 6 }), null);
  assert.equal(cleanAvatar({ ...DEFAULT_AVATAR, top: 1.5 }), null);
  const { hat: _hat, ...noHat } = DEFAULT_AVATAR;
  assert.equal(cleanAvatar(noHat), null);
});

test('random and seeded avatars are always valid; seeded ones are stable', () => {
  for (let i = 0; i < 200; i++) assert.ok(cleanAvatar(randomAvatar()));
  assert.deepEqual(seededAvatar('Aino'), seededAvatar('Aino'));
  assert.ok(cleanAvatar(seededAvatar('Leo')));
});
