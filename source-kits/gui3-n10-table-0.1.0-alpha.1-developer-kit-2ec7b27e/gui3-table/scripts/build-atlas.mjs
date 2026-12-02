import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const result = await build({
  entryPoints: ['atlas/main.tsx'], outfile: 'atlas.js', bundle: true, platform: 'browser',
  format: 'iife', target: 'es2022', jsx: 'automatic', minify: true, write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.woff': 'dataurl', '.woff2': 'dataurl', '.ttf': 'dataurl', '.svg': 'dataurl', '.png': 'dataurl' },
  legalComments: 'inline'
});
const js = result.outputFiles.find(f => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
const css = result.outputFiles.find(f => f.path.endsWith('.css'))?.text || '';
const libraries = ['react', 'react-dom', 'scheduler', 'use-sync-external-store',
  '@tanstack/react-table', '@tanstack/table-core', '@tanstack/react-virtual',
  '@tanstack/virtual-core', '@tanstack/react-store', '@tanstack/store'];
const noticePaths = libraries.map(name => [name, 'node_modules/' + name + '/LICENSE']);
noticePaths.push(['Codicons', 'notices/codicons-LICENSE.txt'],
  ['GUI3 theme and icon credits', 'node_modules/@gui3/ux-core/THIRD-PARTY-NOTICES.md'],
  ['GitHub Light Default', 'node_modules/@gui3/qa/notices/GitHub-Light-Default-LICENSE.txt'],
  ['One Dark Pro', 'node_modules/@gui3/qa/notices/One-Dark-Pro-LICENSE.txt']);
const notices = (await Promise.all(noticePaths.map(async ([label, filename]) =>
  label + '\n' + await readFile(filename, 'utf8')))).join('\n\n');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GUI3 Table Atlas</title><style>${css.replace(/<\/style/gi, '<\\/style')}</style></head>
<body style="margin:0"><script type="text/plain" id="third-party-notices">${notices.replace(/<\/script/gi, '<\\/script')}</script><div id="root"></div><script>${js}</script></body></html>
`;
await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/GUI3-N10-Table-Atlas-0.1.0-alpha.1.html', html);
console.log('Wrote offline Atlas (' + Buffer.byteLength(html).toLocaleString('en-US') + ' bytes).');
