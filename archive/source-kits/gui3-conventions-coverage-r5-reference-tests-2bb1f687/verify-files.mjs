import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
const entries = JSON.parse(readFileSync(join(root, 'files.sha256.json'), 'utf8'));
for (const [path, expected] of Object.entries(entries)) {
  const actual = createHash('sha256').update(readFileSync(join(root, path))).digest('hex');
  if (actual !== expected) throw Error('SHA-256 mismatch: ' + path);
}
console.log('Verified SHA-256 of', Object.keys(entries).length, 'listed files');
