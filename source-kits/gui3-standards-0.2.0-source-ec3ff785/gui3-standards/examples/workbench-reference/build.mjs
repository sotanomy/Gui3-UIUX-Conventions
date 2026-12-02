import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = path.dirname(fileURLToPath(import.meta.url));
const [cssPath, target] = process.argv.slice(2);
const input = cssPath || path.resolve(base, '../../../gui3-tokens/dist/tokens.css');
const out = target || path.resolve(base, '../GUI3-Workbench-Reference.html');
let html = fs.readFileSync(path.join(base, 'workbench.html'), 'utf8');
for (const [marker, file] of Object.entries({
  '/* @tokens */': input,
  '/* @layout */': path.join(base, 'workbench.css'),
  '/* @ribbon-css */': path.join(base, 'compact-ribbon.css'),
  '<!-- @symbols -->': path.join(base, 'atlas-symbols.svg'),
  '/* @data */': path.join(base, 'surfaces.js'),
  '/* @ribbon */': path.join(base, 'compact-ribbon.js'),
  '/* @controller */': path.join(base, 'workbench.js')
})) {
  html = html.replace(marker, () => fs.readFileSync(file, 'utf8'));
}
fs.writeFileSync(out, html);
console.log('Wrote ' + out);
