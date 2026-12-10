import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const outFile = process.argv[2]
  ? resolve(process.argv[2])
  : resolve('dist/N11-SVG-Bridge-F1-Fixture-5.6.1-Offline.html');
mkdirSync(dirname(outFile), { recursive: true });

const { outputFiles } = await build({
  entryPoints: ['src/main.tsx'],
  outfile: 'fixture.js',
  jsx: 'automatic',
  bundle: true,
  minify: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
});

const content = (ext) => outputFiles.find((f) => f.path.endsWith(ext)).text;

const fixtureCss = [
  '*,*::before,*::after{box-sizing:border-box}',
  'html,body{margin:0;padding:0}',
  'body.gui3-root{min-block-size:100dvh;background:var(--gui3-editor-bg);color:var(--gui3-editor-fg);font-family:var(--gui3-font-ui);font-size:var(--gui3-font-size);line-height:var(--gui3-line-height)}',
  '.fixture-shell{inline-size:100%;max-inline-size:76rem;margin:0 auto;padding:var(--gui3-space-3) var(--gui3-space-2);display:flex;flex-direction:column;gap:var(--gui3-space-3)}',
  '.fixture-header{display:flex;flex-direction:column;gap:var(--gui3-space-2)}',
  '.fixture-title-group h1{margin:0 0 var(--gui3-space-1) 0;font-size:1.125rem;line-height:1.3;color:var(--gui3-editor-fg)}',
  '.fixture-subtitle{margin:0;color:var(--gui3-muted-fg);font-size:var(--gui3-font-size-small);overflow-wrap:anywhere}',
  '.fixture-controls{display:flex;flex-wrap:wrap;align-items:flex-end;gap:var(--gui3-space-2)}',
  '.fixture-field{display:flex;flex-direction:column;gap:2px;min-inline-size:0;max-inline-size:100%;font-size:var(--gui3-font-size-small);color:var(--gui3-editor-fg)}',
  '.fixture-select{min-block-size:max(var(--gui3-control-height),var(--gui3-action-target-size));padding:0 var(--gui3-space-2);border:var(--gui3-border-width) solid var(--gui3-input-border);border-radius:var(--gui3-radius-control);background:var(--gui3-input-bg);color:var(--gui3-input-fg);font-family:var(--gui3-font-ui);font-size:var(--gui3-font-size-small);max-inline-size:100%}',
  '.fixture-select:focus-visible{outline:var(--gui3-focus-width) solid var(--gui3-focus-ring);outline-offset:1px}',
  '.fixture-case-banner{padding:var(--gui3-space-2) var(--gui3-space-3);border:var(--gui3-border-width) solid var(--gui3-border);border-radius:var(--gui3-radius-widget);background:var(--gui3-sidebar-bg);display:flex;flex-direction:column;gap:var(--gui3-space-1);min-inline-size:0}',
  '.fixture-meta-row{display:flex;flex-wrap:wrap;align-items:center;gap:var(--gui3-space-2);font-size:var(--gui3-font-size-small);overflow-wrap:anywhere}',
  '.fixture-note{margin:0;font-size:var(--gui3-font-size-small);color:var(--gui3-muted-fg);overflow-wrap:anywhere}',
  '.fixture-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,28rem),1fr));gap:var(--gui3-space-3);min-inline-size:0}',
  '.fixture-panel{display:flex;flex-direction:column;gap:var(--gui3-space-2);min-inline-size:0}',
  '.fixture-panel-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--gui3-space-2);padding:var(--gui3-space-1) var(--gui3-space-2);border:var(--gui3-border-width) solid var(--gui3-border);border-radius:var(--gui3-radius-control);background:var(--gui3-sidebar-bg)}',
  '.fixture-badge{display:inline-flex;align-items:center;padding:1px 6px;border-radius:var(--gui3-radius-control);font-size:var(--gui3-font-size-small);font-weight:600;border:var(--gui3-border-width) solid var(--gui3-border)}',
  '.fixture-badge-pass{background:var(--gui3-badge-bg);color:var(--gui3-badge-fg);border-color:var(--gui3-badge-bg)}',
  '.fixture-badge-base{background:var(--gui3-editor-bg);color:var(--gui3-editor-fg)}',
  '.fixture-engine-tag{font-family:var(--gui3-font-mono);font-size:var(--gui3-font-size-small);color:var(--gui3-muted-fg);overflow-wrap:anywhere}',
  '.fixture-spark-wrap{display:inline-flex;align-items:center}',
  '.fixture-footer{border-block-start:var(--gui3-border-width) solid var(--gui3-border);padding-block-start:var(--gui3-space-2)}',
  '.fixture-runtime{margin:0;font-family:var(--gui3-font-mono);font-size:var(--gui3-font-size-small);color:var(--gui3-muted-fg);overflow-wrap:anywhere}',
].join('');

const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>N11 SVG Bridge F-1 Verification · GUI3</title><style>' +
  content('.css') +
  fixtureCss +
  '</style></head><body class="gui3-root" data-gui3-theme="light" data-gui3-density="compact"><div id="root"></div><script>' +
  content('.js').replace(/<\/script/gi, '<\\/script') +
  '</script></body></html>';

writeFileSync(outFile, html);
console.log('Built', outFile, 'bytes=' + Buffer.byteLength(html));
