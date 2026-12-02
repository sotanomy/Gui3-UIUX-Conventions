import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const checksums = readFileSync(resolve(root, 'SHA256SUMS.txt'), 'utf8').trim().split(/\r?\n/);
for (const line of checksums) {
  const entry = /^([\da-f]{64})  (.+)$/.exec(line);
  assert.ok(entry, 'Invalid checksum entry: ' + line);
  const [, expected, relative] = entry;
  const path = resolve(root, relative);
  assert.ok(path.startsWith(root + sep), 'Path outside the kit: ' + relative);
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex');
  assert.equal(digest, expected, relative + ' differs from SHA256SUMS.txt');
}
console.log('Verified ' + checksums.length + ' files against SHA256SUMS.txt');
