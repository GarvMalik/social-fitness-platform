/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Avatar = require('./lib/avatar.js');

for (const name of ['avatar', 'panda']) {
  test(`${name}.js is in sync with characters/explorations/lib`, () => {
    const src = readFileSync(new URL(`../../../characters/explorations/lib/${name}.js`, import.meta.url), 'utf8');
    const app = readFileSync(new URL(`./lib/${name}.js`, import.meta.url), 'utf8');
    assert.equal(app.slice(app.indexOf('\n') + 1), src, 'Run `npm run characters`');
  });
}

test('every catalogue id fits the server-side pattern in set_avatar()', () => {
  const c = Avatar.catalogue();
  const ids = [...Object.values(c.categories).flat(), ...Object.values(c.palettes).flat()].map((p: any) => p.id);
  for (const id of ids) assert.match(id, /^[a-z]{1,6}-[a-z0-9]{1,16}$/);
});

test('random avatars draw without NaN or undefined', () => {
  for (let s = 1; s <= 200; s++) {
    const xml: string = Avatar.svg(Avatar.random(s), { size: 40 });
    assert.ok(!/NaN|undefined/.test(xml), `seed ${s}`);
  }
});

test('a turban with headphones is blocked with a reason', () => {
  const r = Avatar.resolve({ headwear: 'hw-turban', audio: 'audio-headphones' });
  assert.equal(r.valid, false);
  assert.equal(r.errors[0].rule, 'R-AU-001');
});
