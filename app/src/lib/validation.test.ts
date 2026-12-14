/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isEmail, isInviteCode, normaliseInviteCode } from './validation.ts';

test('email validation', () => {
  assert.ok(isEmail(' ana@example.fi '));
  assert.ok(!isEmail('ana@'));
  assert.ok(!isEmail('ana example.fi'));
});

test('invite codes are normalised and validated', () => {
  assert.equal(normaliseInviteCode('ab cd-23 45xyz'), 'ABCD2345');
  assert.ok(isInviteCode('ABCD2345'));
  assert.ok(!isInviteCode('ABCD0O1I')); // ambiguous characters are never issued
  assert.ok(!isInviteCode('ABC'));
});
