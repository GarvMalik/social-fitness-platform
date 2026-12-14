/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrastRatio } from './contrast.ts';

const source = JSON.parse(readFileSync(new URL('../../../docs/design/DESIGN_TOKENS.json', import.meta.url), 'utf8'));
const appCopy = JSON.parse(readFileSync(new URL('./tokens.json', import.meta.url), 'utf8'));

test('app token copy is in sync with docs/design/DESIGN_TOKENS.json', () => {
  assert.deepEqual(appCopy, source, 'Run `npm run tokens` after changing DESIGN_TOKENS.json');
});

for (const scheme of ['light', 'dark'] as const) {
  const palette = source.color[scheme] as Record<string, string>;
  for (const req of source.contrastRequirements as { fg: string; bg: string[]; min: number }[]) {
    for (const bgName of req.bg) {
      const bg = palette[bgName]!;
      const fgs: [string, string][] =
        req.fg === 'member*'
          ? (source.color.member[scheme] as string[]).map((c, i) => [`member[${i}]`, c])
          : [[req.fg, palette[req.fg]!]];
      for (const [name, fg] of fgs) {
        test(`${scheme}: ${name} on ${bgName} >= ${req.min}:1`, () => {
          const ratio = contrastRatio(fg, bg);
          assert.ok(ratio >= req.min, `${ratio.toFixed(2)}:1 is below ${req.min}:1`);
        });
      }
    }
  }
}
