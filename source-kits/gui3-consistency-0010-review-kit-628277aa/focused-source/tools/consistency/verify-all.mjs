import { readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const directory = dirname(fileURLToPath(import.meta.url));
const root = resolve(directory, '../..');
const tests = readdirSync(directory).filter(name => name.endsWith('.test.mjs')).sort()
  .map(name => join(directory, name));
const extra = process.argv.slice(2);
if (extra[0] === '--') extra.shift();
const stages = [
  ['Canonical instructions', ['tools/consistency/check-guidelines.mjs']],
  ['Generated catalogs', ['tools/consistency/generate-registries.mjs', '--check']],
  ['Package boundaries', ['tools/consistency/check-boundaries.mjs']],
  ['Repository contracts', ['tools/repository/package-workflow.mjs', 'check']],
  ['Consistency and repository regressions', ['--test', ...tests, 'tools/repository/package-workflow.test.mjs']],
  ['Release-checker regressions', ['--test', 'tools/repository/verify-release.test.mjs']],
  ['Changed package gates', ['tools/consistency/check-affected.mjs', ...extra]]
];
for (const [name, args] of stages) {
  console.log('\n' + name);
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('\nAll applicable consistency gates passed.');
