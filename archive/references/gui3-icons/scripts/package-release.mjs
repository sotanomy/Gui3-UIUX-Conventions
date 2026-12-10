import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateRawSync } from 'node:zlib';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFileSync(path.join(root, name));
const version = read('VERSION').toString().trim();
const stem = `gui3-app-icon-atlas-v${version}`;
const release = path.join(root, 'release');
mkdirSync(release, { recursive: true });

// Small ZIP32 files with sorted UTF-8 paths, fixed DOS timestamps and normal file modes.
// No host-dependent metadata or native archiving commands enter the release.
function zip(suffix, entries) {
  const local = [], directory = [];
  let offset = 0;
  for (const [name, bytes] of [...entries.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    const utf8Name = Buffer.from(name);
    const data = deflateRawSync(bytes, { level: 9 });
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);           // ZIP 2.0
    header.writeUInt16LE(0x0800, 6);       // UTF-8 names
    header.writeUInt16LE(8, 8);            // deflate
    header.writeUInt16LE(0x21, 12);        // 1980-01-01 00:00:00
    header.writeUInt32LE(crc32(bytes), 14);
    header.writeUInt32LE(data.length, 18);
    header.writeUInt32LE(bytes.length, 22);
    header.writeUInt16LE(utf8Name.length, 26);
    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50);
    record.writeUInt16LE(0x0314, 4);       // Unix creator, ZIP 2.0
    header.copy(record, 6, 4, 30);
    record.writeUInt32LE(0o100644 * 65536, 38);
    record.writeUInt32LE(offset, 42);
    local.push(header, utf8Name, data);
    directory.push(record, utf8Name);
    offset += header.length + utf8Name.length + data.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.size, 8);
  end.writeUInt16LE(entries.size, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  const name = `${stem}-${suffix}.zip`;
  writeFileSync(path.join(release, name + '.tmp'), Buffer.concat([...local, central, end]));
  renameSync(path.join(release, name + '.tmp'), path.join(release, name));
  console.log(`Packaged release/${name} (${entries.size} files)`);
}

const excluded = new Set(['.git', 'node_modules', 'release', 'dist', 'out', '__pycache__']);
function walk(dir, entries) {
  for (const item of readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (excluded.has(item.name) || item.name.startsWith('.offline-') || /(?:\.tsbuildinfo|\.pyc|\.tmp|~)$/.test(item.name)) continue;
    const name = path.posix.join(dir, item.name);
    if (item.isDirectory()) walk(name, entries);
    else if (item.isFile()) entries.set(name, read(name));
  }
}

const notices = new Map([['THIRD-PARTY-NOTICES.md', read('THIRD-PARTY-NOTICES.md')]]);
for (const file of readdirSync(path.join(root, 'public/licenses'))) notices.set(`licenses/${file}`, read(`public/licenses/${file}`));
const font = new Map(notices);
for (const file of ['custom-icons.css', 'custom-icons.woff2', 'custom-icons.ttf', 'iconify-atlas.json']) font.set(file, read(`public/fonts/${file}`));
for (const name of ['src/catalog/glyphs.json', 'src/catalog/icon-ids.ts', 'tokens/gui3-icon-tokens.dtcg.json', 'sbom/gui3-icon-atlas-v6.5.0.spdx.json']) font.set(name, read(name));
font.set('gui3-icon.css', read('src/components/icon.css'));
font.set('tokens.css', read('src/styles/themes/gui3-tokens.css'));
font.set('README.md', Buffer.from(`# GUI3 App Icon Atlas ${version} font assets\n\nThe artwork is the 6.5.0 atlas. Load custom-icons.css next to its WOFF2 and TTF. Load gui3-icon.css for the 24, 16, 14 and 12 px workbench slots. The optional tokens.css supplies GUI3 theme values on a .gui3-root.\n\nThe full font and Iconify JSON contain all 1,300 entries (1,299 drawable), including 72 restricted internal-marvell entries. Restrict distribution accordingly. The source manifest src/catalog/glyphs.json records the license, tier, stable ID, codepoint and source of each glyph. See THIRD-PARTY-NOTICES.md, licenses/ and sbom/.\n`));
zip('font', font);
if (!process.argv.includes('--font')) {
  const html = new Map(notices);
  for (const name of [`${stem}.html`, `${stem}-react.html`]) html.set(name, read(`dist/${name}`));
  zip('html', html);
  const source = new Map();
  walk('', source);
  assert.ok(source.has('package-lock.json') && source.has('generator/build-full-atlas.mjs'));
  zip('source', source);
}
