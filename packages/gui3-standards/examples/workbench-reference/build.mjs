import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = path.dirname(fileURLToPath(import.meta.url));
const [cssPath, target, licensesDir] = process.argv.slice(2);
const input = cssPath || path.resolve(base, '../../../gui3-tokens/dist/tokens.css');
const out = target || path.resolve(base, '../GUI3-Workbench-Reference.html');
const adjacentLicenses = path.resolve(path.dirname(input), '../licenses');
const notices = licensesDir || (fs.existsSync(adjacentLicenses) ? adjacentLicenses : path.resolve(base, '../../../gui3-tokens/licenses'));
let html = fs.readFileSync(path.join(base, 'workbench.html'), 'utf8');
for (const [marker, file] of Object.entries({
  '/* @tokens */': input,
  '/* @states-css */': path.join(base, 'state-semantics.css'),
  '/* @states */': path.join(base, 'state-semantics.js'),
  '/* @layout */': path.join(base, 'workbench.css'),
  '/* @ribbon-css */': path.join(base, 'compact-ribbon.css'),
  '<!-- @symbols -->': path.join(base, 'atlas-symbols.svg'),
  '/* @data */': path.join(base, 'surfaces.js'),
  '/* @ribbon */': path.join(base, 'compact-ribbon.js'),
  '/* @controller */': path.join(base, 'workbench.js')
})) {
  html = html.replace(marker, () => fs.readFileSync(file, 'utf8'));
}
for (const [marker, name] of [
  ['<!-- @github-license -->', 'GitHub-Light-Default-LICENSE.txt'],
  ['<!-- @one-dark-license -->', 'One-Dark-Pro-LICENSE.txt']
]) {
  const text = fs.readFileSync(path.join(notices, name), 'utf8');
  html = html.replace(marker, () => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;'));
}
fs.writeFileSync(out, html);
console.log('Wrote ' + out);
