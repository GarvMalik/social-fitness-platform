// Copies the design-token source of truth into the app. Run: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const src = fileURLToPath(new URL('../../docs/design/DESIGN_TOKENS.json', import.meta.url));
const dest = fileURLToPath(new URL('../src/theme/tokens.json', import.meta.url));
const json = JSON.parse(readFileSync(src, 'utf8'));
writeFileSync(dest, JSON.stringify(json, null, 2) + '\n');
console.log(`Synced tokens v${json.version} -> src/theme/tokens.json`);
