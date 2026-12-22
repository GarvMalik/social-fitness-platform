/// <reference types="node" />
// Keeps hard-coded styling out of the app. Rules: docs/design/DESIGN_SYSTEM.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

type Counts = Record<string, Record<string, number>>;

const RULES: Record<string, { pattern: RegExp; fix: string }> = {
  colour: {
    pattern: /['"`]#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl)a?\(|(?:\bcolor|Color|\bfill|\bstroke)(?:=|: *)\{?['"](?:black|white|red|green|blue|yellow|orange|purple|pink|gr[ae]y|brown|teal|navy|gold)['"]/gi,
    fix: 'Use a colour from useTheme().',
  },
  fontSize: { pattern: /\bfontSize: *\d/g, fix: 'Use <Text variant="…">.' },
  radius: { pattern: /\bborder(?:Top|Bottom)?(?:Left|Right|Start|End)?Radius: *[1-9]/g, fix: 'Use radius from @/theme.' },
  nativeText: { pattern: /import \{[^}]*\b(?:Text|Button)\b[^}]*\} from 'react-native'/g, fix: 'Use Text and Button from @/components.' },
};

const src = fileURLToPath(new URL('../', import.meta.url));
const baseline: Counts = JSON.parse(readFileSync(new URL('./design-system.baseline.json', import.meta.url), 'utf8'));

const files = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => /\.tsx?$/.test(f) && !/\.(test|d)\.tsx?$/.test(f));

const found: Counts = Object.fromEntries(Object.keys(RULES).map((r) => [r, {}]));
for (const file of files) {
  const text = readFileSync(src + file, 'utf8');
  for (const [rule, { pattern }] of Object.entries(RULES)) {
    const n = text.match(pattern)?.length ?? 0;
    if (n) found[rule]![file] = n;
  }
}

for (const [rule, { fix }] of Object.entries(RULES)) {
  test(`design system: no new hard-coded ${rule}`, () => {
    const allowed = baseline[rule] ?? {};
    const over = Object.entries(found[rule]!).filter(([f, n]) => n > (allowed[f] ?? 0));
    assert.deepEqual(over.map(([f, n]) => `${f}: ${n} (allowed ${allowed[f] ?? 0})`), [], `${fix} See docs/design/DESIGN_SYSTEM.md. Do not raise the baseline.`);
    const stale = Object.entries(allowed).filter(([f, n]) => (found[rule]![f] ?? 0) < n);
    assert.deepEqual(stale.map(([f]) => `${f}: now ${found[rule]![f] ?? 0}`), [], 'Good, fewer exceptions: lower these numbers in design-system.baseline.json.');
  });
}
