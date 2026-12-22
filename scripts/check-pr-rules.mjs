// Checks the rules in AGENTS.md that need a comparison with main.
// Run: node scripts/check-pr-rules.mjs [base]   (base defaults to origin/main)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? 'origin/main';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
process.chdir(git('rev-parse', '--show-toplevel').trim());

const TOKENS = 'docs/design/DESIGN_TOKENS.json';
const DECISIONS = 'docs/governance/DECISION_LOG.md';
const from = git('merge-base', base, 'HEAD').trim();
const changes = git('diff', '--no-renames', '--name-status', '-z', from).split('\0');
const changed = new Map();
for (let i = 0; i + 1 < changes.length; i += 2) changed.set(changes[i + 1], changes[i]);

const problems = [];

if (changed.has(TOKENS)) {
  const version = (json) => JSON.parse(json).version.split('.').map(Number);
  const before = version(git('show', `${from}:${TOKENS}`));
  const after = version(readFileSync(TOKENS, 'utf8'));
  const i = after.findIndex((n, k) => n !== before[k]);
  if (i < 0 || after[i] < before[i]) problems.push(`${TOKENS} changed: raise its "version".`);
  if (!changed.has(DECISIONS)) problems.push(`${TOKENS} changed: record the approved decision in ${DECISIONS}.`);
}

for (const [file, status] of changed) {
  if (file.startsWith('supabase/migrations/') && status !== 'A') problems.push(`${file}: migrations on main must not be changed or deleted. Add a new migration.`);
  if (/(^|\/)\.env(\.|$)/.test(file) && !file.endsWith('.env.example') && status !== 'D') problems.push(`${file}: env files must not be committed.`);
}

const SECRET = /sb_secret_\w{10,}|\bsbp_\w{20,}|\beyJ[\w-]{20,}\.eyJ[\w-]{20,}\.|\bgh[pousr]_\w{30,}|\bgithub_pat_\w{30,}|\bsk_live_\w{10,}|\bsk-ant-[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/;
let file = '';
for (const line of git('diff', '--no-renames', '--no-ext-diff', '-U0', from).split('\n')) {
  if (line.startsWith('+++ ')) file = line.slice(4).replace(/^b\//, '');
  else if (line.startsWith('+') && SECRET.test(line)) problems.push(`${file}: looks like a secret key. Remove it and revoke the key.`);
}

if (problems.length) {
  console.error(`Project rules broken (see AGENTS.md):\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exit(1);
}
console.log(`Project rules: ${changed.size} changed files, no problems.`);
