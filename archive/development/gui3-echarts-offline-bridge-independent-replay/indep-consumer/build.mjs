import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const out = resolve(process.argv[2]);
const { outputFiles } = await build({ entryPoints: [resolve(process.argv[3] || 'src/main.tsx')], outfile: 'app.js', jsx: 'automatic', bundle: true, minify: false, write: false, define: { 'process.env.NODE_ENV': '"production"' }, nodePaths: [resolve('node_modules')] });
const t = (e) => outputFiles.find((f) => f.path.endsWith(e))?.text ?? '';
writeFileSync(out, '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Executor 03 independent N11 consumer</title><style>' + t('.css') + 'html,body{margin:0}body{background:var(--gui3-editor-bg);color:var(--gui3-editor-fg)}</style></head><body class="gui3-root"><div id="root"></div><script>' + t('.js').replace(/<\/script/gi, '<\\/script') + '</script></body></html>');
console.log('built', out);
