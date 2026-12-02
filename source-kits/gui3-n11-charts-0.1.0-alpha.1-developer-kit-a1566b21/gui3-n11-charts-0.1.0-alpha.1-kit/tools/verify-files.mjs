#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checksums = readFileSync(resolve(root, 'SHA256SUMS.txt'), 'utf8').trim().split(/\r?\n/);

for (const line of checksums) {
  const entry = /^([\da-f]{64}) {2}(.+)$/.exec(line);
  assert.ok(entry, `Invalid checksum entry: ${line}`);
  const [, expected, rel] = entry;
  const fullPath = resolve(root, rel);
  assert.ok(fullPath.startsWith(root + sep), `Path outside kit: ${rel}`);
  const actual = createHash('sha256').update(readFileSync(fullPath)).digest('hex');
  assert.equal(actual, expected, `${rel} differs from published SHA256SUMS.txt`);
}

console.log(`Verified ${checksums.length} files against SHA256SUMS.txt`);
