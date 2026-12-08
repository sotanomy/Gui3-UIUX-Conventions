#!/usr/bin/env node
// gui3-govern plan | run [--root DIR] [--json] | matrix
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAYERS, profileMatrix, verifyWorkspace } from '../src/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const at = argv.indexOf('--root');
const findRoot = start => { let d = resolve(start); for (;;) { if (existsSync(join(d, 'packages', 'gui3-design-governance'))) return d; const u = dirname(d); if (u === d) return null; d = u; } };
const root = at >= 0 ? resolve(argv[at + 1]) : findRoot(process.cwd()) ?? findRoot(here);
const command = argv.find(a => !a.startsWith('--') && a !== (at >= 0 ? argv[at + 1] : null)) ?? 'run';
if (command === 'plan') {
  const controls = JSON.parse(readFileSync(join(here, '../policy/controls.json'), 'utf8'));
  for (const c of controls.checks) console.log(`layer ${c.layer} (${LAYERS[c.layer]})  ${c.id}  ${c.expectation}`);
} else if (command === 'matrix') {
  const m = profileMatrix();
  console.log(JSON.stringify({ count: m.length, profiles: m }, null, argv.includes('--json') ? 2 : 0));
} else {
  const debt = JSON.parse(readFileSync(join(here, '../policy/debt.json'), 'utf8'));
  const result = verifyWorkspace(root, { debt });
  if (argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else if (result.ok) console.log(`gui3-govern: 6 layers, 0 findings (layer 5 delegated to ${result.delegated[0].command})`);
  else console.error(`gui3-govern: ${result.findings.length} finding(s)\n` + result.findings.map(f => `  [L${f.layer}] ${f.rule} ${f.path}${f.line ? ':' + f.line : ''} ${f.message}`).join('\n'));
  process.exit(result.ok ? 0 : 1);
}
