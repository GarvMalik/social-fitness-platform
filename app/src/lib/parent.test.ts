import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parentOf } from './parent.ts';

test('every pushed screen has a sensible parent', () => {
  assert.deepEqual(parentOf('group/[id]/training', { id: 'g1' }), { pathname: '/group/[id]', params: { id: 'g1' } });
  assert.deepEqual(parentOf('group/[id]/week/[week]', { id: 'g1', week: '2' }), { pathname: '/group/[id]', params: { id: 'g1' } });
  assert.equal(parentOf('group/[id]', { id: 'g1' }), '/groups');
  assert.equal(parentOf('group/[id]/index', { id: 'g1' }), '/groups', 'the group page itself is not its own child');
  assert.equal(parentOf('discover'), '/groups');
  assert.equal(parentOf('settings/privacy'), '/you');
  assert.equal(parentOf('activity/[id]', { id: 'a' }), '/activity');
  assert.equal(parentOf('group/[id]/members'), '/', 'no id: home');
});
