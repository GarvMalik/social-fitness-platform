// Exports individual avatar parts from the exploration generator as standalone SVGs,
// then converts each one to RML with `rive svg` (the CLI's supported SVG import).
//
// Run once per art revision:  node characters/rive/tools/export-parts.mjs
// Output: characters/rive/parts/svg/*.svg and characters/rive/parts/rml/*.rml
//
// The parts/rml files are REFERENCE material for hand-assembly into the rig
// (characters/rive/avatar-rig/avatar.rml). They are kept outside the Rive project
// folder on purpose: every .rml inside a project compiles into the same document.
// The rig itself is hand-maintained source; never regenerate it from these files.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const Avatar = require('../../explorations/lib/avatar.js');
const out = join(here, '..', 'parts');
mkdirSync(join(out, 'svg'), { recursive: true });
mkdirSync(join(out, 'rml'), { recursive: true });

// [file name, config, layer, expression]
const PARTS = [
  ['face-oval', { face: 'face-oval' }, 'face'],
  ['face-round', { face: 'face-round' }, 'face'],
  ['face-square', { face: 'face-square' }, 'face'],
  ['ears', {}, 'ears'],
  ['nose-button', { nose: 'nose-button' }, 'nose'],
  ['mouth-smile', { mouth: 'mouth-soft' }, 'mouth', 'smile'],
  ['hairfront-crop', { hair: 'hair-crop' }, 'hairFront'],
  ['hairfront-long', { hair: 'hair-long' }, 'hairFront'],
  ['hairfront-afro', { hair: 'hair-afro' }, 'hairFront'],
  ['hairfront-bun', { hair: 'hair-bun' }, 'hairFront'],
  ['hairback-long', { hair: 'hair-long' }, 'hairBack'],
  ['hairback-afro', { hair: 'hair-afro' }, 'hairBack'],
  ['hairback-bun', { hair: 'hair-bun' }, 'hairBack'],
  ['beard-short', { facialHair: 'fh-short' }, 'facialHair'],
  ['headwear-beanie', { headwear: 'hw-beanie' }, 'headwear'],
  ['outfit-tee', { outfit: 'top-tee' }, 'outfit'],
  ['neck', {}, 'neck'],
];

for (const [name, cfg, layer, expression] of PARTS) {
  const layers = Avatar.svg(cfg, { layersOnly: true, expression: expression || 'neutral' });
  const hit = layers.find((l) => l[0] === layer);
  if (!hit || !hit[1]) throw new Error(`no ${layer} layer for ${name}`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">${hit[1]}</svg>`;
  const svgPath = join(out, 'svg', `${name}.svg`);
  writeFileSync(svgPath, svg);
  execFileSync('rive', ['svg', svgPath, '--fragment', '--force', '--quiet', '--no-fit', '--no-center', '--size=240x240', `--artboard=${name}`, `--out=${join(out, 'rml', name + '.rml')}`]);
  console.log('exported', name);
}
