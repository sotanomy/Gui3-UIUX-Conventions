#!/usr/bin/env node
// npx gui3 add <item> [--dry-run] [--target src/gui3]   copy a registry item's source into your project
// npx gui3 list [query]                                  list federated registry items
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planAdd } from '../src/index.js';

const pkgRoot = fileURLToPath(new URL('../', import.meta.url));
const index = JSON.parse(readFileSync(join(pkgRoot, 'registry/index.registry.json'), 'utf8'));
const repoRoot = resolve(pkgRoot, '../..');
const [command, ...rest] = process.argv.slice(2);
const flag = name => rest.includes(name);
const opt = name => { const at = rest.indexOf(name); return at >= 0 ? rest[at + 1] : undefined; };
const positional = rest.filter((a, i) => !a.startsWith('--') && !(i > 0 && rest[i - 1] === '--target'));

if (command === 'add') {
  if (!positional[0]) { console.error('usage: gui3 add <item> [--dry-run] [--target DIR]'); process.exit(2); }
  const plan = planAdd(index, positional[0], { target: opt('--target') ?? 'src/gui3' });
  if (!plan.ok) { console.error(`${plan.message}${plan.suggestions.length ? `; did you mean ${plan.suggestions.join(', ')}?` : ''}`); process.exit(1); }
  const dry = flag('--dry-run');
  console.log(JSON.stringify({ dryRun: dry, ...plan }, null, 2));
  if (!dry) for (const f of plan.files) { mkdirSync(dirname(resolve(f.to)), { recursive: true }); copyFileSync(join(repoRoot, f.from), resolve(f.to)); }
} else if (command === 'list') {
  const q = (positional[0] ?? '').toLowerCase();
  for (const i of index.items.filter(i => i.id.toLowerCase().includes(q))) console.log(`${i.id}\t${i.kind}`);
} else { console.error('usage: gui3 add <item> [--dry-run] | gui3 list [query]'); process.exit(2); }
