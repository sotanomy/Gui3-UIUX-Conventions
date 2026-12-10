import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('.', import.meta.url));
const catalog = JSON.parse(readFileSync(join(root, 'suites.json'), 'utf8'));
const [filter, ...extra] = process.argv.slice(2);
if (filter === '--list') {
  console.log(catalog.map(suite => suite.id).join('\n'));
  process.exit(0);
}
const suites = filter ? catalog.filter(suite => suite.id === filter) : catalog;
if (!suites.length || extra.length) {
  console.error('Use node run-tests.mjs [suite ID | --list]');
  process.exit(2);
}
let passed = 0;
for (const suite of suites) {
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...suite.files], {
    cwd: join(root, suite.cwd), encoding: 'utf8',
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }
  });
  const counts = Object.fromEntries([...(run.stdout ?? '').matchAll(/^# (tests|pass|fail|cancelled|skipped|todo) (\d+)$/gm)].map(([, label, n]) => [label, Number(n)]));
  const ok = run.status === 0 && counts.tests > 0 && counts.pass === counts.tests &&
    (!suite.expected || suite.expected === counts.tests) &&
    ['fail','cancelled','skipped','todo'].every(key => counts[key] === 0);
  console.log(suite.id, ok ? 'PASS' : 'FAIL', counts.pass ?? 0, '/', counts.tests ?? 0);
  if (!ok) {
    console.error(run.error ?? '', run.stdout ?? '', run.stderr ?? '');
    process.exitCode = 1;
  }
  passed += counts.pass ?? 0;
}
console.log('Passing named Node tests:', passed);
