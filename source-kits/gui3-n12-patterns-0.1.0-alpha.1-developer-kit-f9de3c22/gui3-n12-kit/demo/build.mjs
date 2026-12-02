#!/usr/bin/env node
import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const demoDir = resolve(dirname(fileURLToPath(import.meta.url)));
const kitRoot = resolve(demoDir, '..');
const outFile = process.argv[2]
  ? resolve(process.argv[2])
  : join(kitRoot, 'GUI3-N12-Patterns-MasterDetail-0.1.0-alpha.1.html');

let woff2Css = '';
const woff2Path = join(kitRoot, 'node_modules/@gui3/qa/fonts/custom-icons.woff2');
if (existsSync(woff2Path)) {
  const b64 = readFileSync(woff2Path).toString('base64');
  woff2Css = `@font-face{font-family:"AtlasCustomIcons";font-display:block;src:url("data:font/woff2;base64,${b64}") format("woff2");}`;
}

const { outputFiles } = await build({
  absWorkingDir: kitRoot,
  entryPoints: [join(demoDir, 'src/main.tsx')],
  outfile: 'bundle.js',
  jsx: 'automatic',
  bundle: true,
  minify: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
});

const getOut = (ext) => outputFiles.find((f) => f.path.endsWith(ext))?.text ?? '';

const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="atlas-distribution" content="standalone"><meta name="gui3-route-key" content="n12-master-detail-0.1.0-alpha.1"><title>GUI3 N12 · @gui3/patterns MasterDetail (0.1.0-alpha.1)</title><style>' +
  woff2Css +
  getOut('.css') +
  '</style></head><body class="gui3-root" data-gui3-theme="light" data-gui3-density="compact"><div id="root"></div><script>' +
  getOut('.js').replace(/<\/script/gi, '<\\/script') +
  '</script></body></html>';

writeFileSync(outFile, html, 'utf8');
console.log(`Built standalone offline demo: ${outFile} (${Buffer.byteLength(html)} bytes)`);
