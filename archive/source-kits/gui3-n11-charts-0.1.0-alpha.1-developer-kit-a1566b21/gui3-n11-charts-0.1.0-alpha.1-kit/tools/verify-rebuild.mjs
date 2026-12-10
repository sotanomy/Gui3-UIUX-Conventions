#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const project = join(root, 'source', 'gui3-charts');
const { version } = JSON.parse(readFileSync(join(project, 'package.json'), 'utf8'));
const archive = `gui3-charts-${version}.tgz`;
const digest = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

const output = mkdtempSync(join(tmpdir(), 'gui3-n11-pack-'));
try {
  const npmCli = process.env.npm_execpath || 'npm';
  if (npmCli.endsWith('.js') || npmCli.endsWith('.mjs') || npmCli.endsWith('.cjs')) {
    execFileSync(process.execPath, [npmCli, 'pack', '--silent', '--pack-destination', output], {
      cwd: project,
      stdio: 'inherit',
    });
  } else {
    execFileSync(npmCli, ['pack', '--silent', '--pack-destination', output], {
      cwd: project,
      stdio: 'inherit',
    });
  }
  const actual = digest(join(output, archive));
  const expected = digest(join(root, 'packages', archive));
  assert.equal(actual, expected, 'Repacked tarball bytes differ from distributed candidate');
  console.log(`${actual}  ${archive} (byte-for-byte reproducible)`);
} finally {
  rmSync(output, { recursive: true, force: true });
}
