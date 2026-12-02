import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const cwd = fileURLToPath(new URL('.', import.meta.url));
const run = (args) =>
  spawnSync(process.execPath, args, { cwd, encoding: 'utf8', shell: false });
const unit = run([
  '--test',
  'coverage-delta.test.mjs',
  'git-input.test.mjs',
  'retention.test.mjs',
]);
process.stdout.write(unit.stdout);
process.stderr.write(unit.stderr);
if (unit.status !== 0) process.exit(unit.status ?? 2);
const flags = [
  '--base',
  'samples/latest-before.json',
  '--head',
  'samples/latest-after.json',
  '--base-kit',
  'samples/r5-pilot-registry',
  '--head-kit',
  'samples/r5-pilot-registry',
];
for (const [action, extra, expected] of [
  ['diff', [], 'observed-delta.json'],
  ['check', ['--decisions', 'samples/decisions.json'], 'observed-routing.json'],
]) {
  const cmd = run(['coverage-delta.mjs', action, ...flags, ...extra]);
  if (cmd.status !== 0) throw new Error(cmd.stderr || cmd.stdout);
  assert.equal(
    cmd.stdout,
    readFileSync(new URL('samples/' + expected, import.meta.url), 'utf8'),
  );
}
const bad = run([
  'coverage-delta.mjs',
  'check',
  ...flags,
  '--decisions',
  'samples/missing-mapping.json',
]);
assert.equal(bad.status, 1);
assert.equal(JSON.parse(bad.stdout).mappingStatus, 'HOLD');
console.log(
  'Matched both filed reports byte for byte. The deliberately missing mapping returned HOLD (exit 1).',
);
