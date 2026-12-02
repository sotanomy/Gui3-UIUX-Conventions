#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pairs = [
  ['gui3-lint-0.1.0.tgz', '@gui3/lint'],
  ['gui3-qa-0.1.0-alpha.1.tgz', '@gui3/qa'],
  ['gui3-standards-0.4.1.tgz', '@gui3/standards'],
];
for (const [tgz, targetRel] of pairs) {
  const dest = join(root, 'node_modules', targetRel);
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  execFileSync('tar', ['-xzmf', join(root, 'packages', tgz), '--strip-components=1', '-C', dest]);
}
console.log('Unpacked @gui3/lint, @gui3/qa, and @gui3/standards into node_modules.');
