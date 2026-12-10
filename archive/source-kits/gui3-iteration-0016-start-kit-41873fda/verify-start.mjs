import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const local = name => fileURLToPath(new URL(name, import.meta.url));
const json = name => JSON.parse(readFileSync(local(name), 'utf8'));
const manifest = json('checksums.json');
for (const [name, expected] of Object.entries(manifest)) {
  const bytes = readFileSync(local(name));
  const received = createHash('sha256').update(bytes).digest('hex');
  if (received !== expected) throw new Error('Unexpected SHA-256 for ' + name);
}
const source = json('codeoss-source-index.json');
const fixture = json('fixture.json');
const total = source.roots.reduce((sum, folder) => sum + folder.entries.length, 0);
if (source.commit !== '07f806f999227108933c2e30515b26eecc1fda74' ||
    total !== 324 || Object.keys(source.layoutSymbol.values).length !== 10 ||
    fixture.object.id !== 0 || fixture.targetView !== 'L17') {
  throw new Error('Unexpected source index or fixture identity');
}
console.log('Verified ' + Object.keys(manifest).length + ' planning inputs, 10 layout parts and ' +
            total + ' discovery entries.');
