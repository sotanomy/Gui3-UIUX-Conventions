import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const outFile = process.argv[2] ? resolve(process.argv[2]) : resolve('dist/host-offline.html');

const { outputFiles } = await build({
  entryPoints: ['main.tsx'],
  outfile: 'host.js',
  jsx: 'automatic',
  bundle: true,
  minify: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
});

const content = (ext) => outputFiles.find((f) => f.path.endsWith(ext)).text;

const hostCss = [
  'html,body{margin:0;padding:0}',
  'body.gui3-root{min-block-size:100dvh;background:var(--gui3-editor-bg);color:var(--gui3-editor-fg);font-family:var(--gui3-font-ui);font-size:var(--gui3-font-size);line-height:var(--gui3-line-height)}',
  '.host-shell{box-sizing:border-box;inline-size:100%;max-inline-size:53.75rem;margin:0 auto;padding:var(--gui3-space-3) var(--gui3-space-2);display:flex;flex-direction:column;gap:var(--gui3-space-3)}',
  '.host-header{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:var(--gui3-space-2)}',
  '.host-title-block{min-inline-size:0;flex:1 1 14rem}',
  '.host-title-block h1{margin:0 0 var(--gui3-space-1) 0;font-size:1.25rem;line-height:1.3;color:var(--gui3-editor-fg)}',
  '.host-title-block p{margin:0;color:var(--gui3-muted-fg);font-size:var(--gui3-font-size)}',
  '.host-controls{display:flex;flex-wrap:wrap;align-items:center;gap:var(--gui3-space-2)}',
  '.host-control-label{display:inline-flex;align-items:center;gap:var(--gui3-space-1);font-size:var(--gui3-font-size-small);color:var(--gui3-editor-fg)}',
  '.host-select{box-sizing:border-box;min-block-size:max(var(--gui3-control-height),var(--gui3-action-target-size));padding:0 var(--gui3-space-2);border:var(--gui3-border-width) solid var(--gui3-input-border);border-radius:var(--gui3-radius-control);background:var(--gui3-input-bg);color:var(--gui3-input-fg);font-family:var(--gui3-font-ui);font-size:var(--gui3-font-size);max-inline-size:100%}',
  '.host-select:focus-visible{outline:var(--gui3-focus-width) solid var(--gui3-focus-ring);outline-offset:1px}',
  '.gui3-root .host-shell .g3-table{block-size:18rem;max-inline-size:100%}',
  '.host-runtime-meta{margin:0;font-family:var(--gui3-font-mono);font-size:var(--gui3-font-size-small);color:var(--gui3-muted-fg);overflow-wrap:anywhere}',
  '@media (max-width:26rem){.gui3-root .g3-dialog{inline-size:calc(100vw - 1rem);max-inline-size:calc(100vw - 1rem)}.gui3-root .g3-dialog-body{padding:var(--gui3-space-2)}}',
].join('');

const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Signal history · GUI3</title><style>' +
  content('.css') +
  hostCss +
  '</style></head><body class="gui3-root" data-gui3-theme="light" data-gui3-density="compact"><div id="root"></div><script>' +
  content('.js').replace(/<\/script/gi, '<\\/script') +
  '</script></body></html>';

writeFileSync(outFile, html);
console.log('Built', outFile, 'bytes=' + Buffer.byteLength(html));
