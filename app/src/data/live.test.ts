import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canCheer, cheersByPerson, liveMinutes, sortMates, unseenCheers, type LiveCheer, type LiveMate } from './live.ts';

const aino = { userId: 'a', name: 'Aino', colorIndex: 1 };
const leo = { userId: 'l', name: 'Leo', colorIndex: 5 };
const c = (id: string, from: typeof aino, kind: LiveCheer['kind'], at: number): LiveCheer => ({ id, from, kind, createdAt: new Date(at * 1000).toISOString() });

test('cheers: unseen first-to-last, grouped per friend', () => {
  const list = [c('2', leo, 'clap', 20), c('1', aino, 'strong', 10), c('3', aino, 'heart', 30)];
  assert.deepEqual(unseenCheers(list, new Set(['1'])).map((x) => x.id), ['2', '3']);
  assert.deepEqual(cheersByPerson(list).map((p) => [p.name, p.kinds]), [['Aino', ['strong', 'heart']], ['Leo', ['clap']]]);
});

test('mates: limit, minutes and order', () => {
  const m = (name: string, startedAt: string, sent: LiveMate['sent'] = []): LiveMate => ({ userId: name, name, colorIndex: 0, startedAt, exercise: null, sent });
  assert.equal(canCheer(m('a', '', ['clap', 'clap'])), true);
  assert.equal(canCheer(m('a', '', ['clap', 'clap', 'heart'])), false);
  assert.equal(liveMinutes('2026-12-22T10:00:00Z', Date.parse('2026-12-22T10:18:59Z')), 18);
  assert.equal(liveMinutes('2026-12-22T10:01:00Z', Date.parse('2026-12-22T10:00:00Z')), 0, 'never negative');
  assert.deepEqual(sortMates([m('Old', '2026-12-22T09:00:00Z'), m('New', '2026-12-22T10:00:00Z')]).map((x) => x.name), ['New', 'Old']);
});
