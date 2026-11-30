// Regenerate the standalone SVG subset from the extracted N02 release.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [atlasDir] = process.argv.slice(2);
if (!atlasDir) throw new Error('Usage: node sync-atlas.mjs <extracted GUI3 App Icon Atlas 6.5.0 directory>');
const read = path => JSON.parse(readFileSync(join(atlasDir,path),'utf8'));
const atlas = read('public/fonts/iconify-atlas.json');
const metadata = new Map(read('src/catalog/glyphs.json').map(record => [record.n,record]));
if (atlas.info.version !== '6.5.0' || atlas.width !== 1200 || atlas.height !== 1200) {
  throw new Error('Expected GUI3 App Icon Atlas 6.5.0 on the 1200-unit drawing grid.');
}
const slugs = [
  'address-map-table','chevron-down-compact','chevron-right','chevron-right-compact','close-compact',
  'cloud-download','copy','editor-layout','ellipsis','error','file','filter','folder','folder-opened','info','inspect',
  'layout','layout-panel','layout-sidebar-left','list-tree','menu','pass','register-database','search',
  'settings','sort-precedence','symbol-color','symbol-property','symbol-ruler','systemrdl-spec','table','tools','warning'
];
const symbols = slugs.map(slug => {
  const record = metadata.get(slug);
  const body = atlas.icons[slug]?.body;
  if (!record || !record.p || body !== '<path fill="currentColor" d="' + record.p + '"/>' ||
      !['CC-BY-4.0','MIT'].includes(record.l)) {
    throw new Error('Unexpected source geometry or license for ' + slug);
  }
  return '<symbol id="atlas-' + slug + '" data-atlas-id="' + record.id + '" viewBox="0 0 1200 1200">' + body + '</symbol>';
});
const credits = `GUI3 App Icon Atlas 6.5.0, unmodified drawing paths.
Microsoft VS Code Codicons, CC BY 4.0: https://github.com/microsoft/vscode-codicons | https://creativecommons.org/licenses/by/4.0/
Chip engineering icons: Copyright (c) 2026 GUI3 App Icon Atlas Contributors. MIT license:

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
const svg = '<svg xmlns="http://www.w3.org/2000/svg" class="symbols" aria-hidden="true" focusable="false"><!-- ' +
  credits + ' --><defs>\n' + symbols.join('\n') + '\n</defs></svg>\n';
writeFileSync(fileURLToPath(new URL('./atlas-symbols.svg',import.meta.url)),svg);
console.log('Extracted ' + symbols.length + ' icons from GUI3 App Icon Atlas ' + atlas.info.version);
