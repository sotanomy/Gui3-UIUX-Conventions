#!/usr/bin/env node
// Builds the offline MasterDetail flagship: one self-contained index.html (inline JS and CSS, no external URLs).
//   node packages/gui3-patterns/flagship/build.mjs [--out DIR]     default DIR: packages/gui3-patterns/flagship/dist
//   import { buildMasterDetailFlagship } from './build.mjs'; await buildMasterDetailFlagship({ outDir })
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const packagesDir = resolve(here, '..', '..');
const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:";

/** esbuild plugin: resolve `@gui3/<name>[/subpath]` to this checkout's source and `echarts` to the offline bridge. */
export function gui3SourcePlugin(root = packagesDir, { echarts = join(root, 'gui3-echarts-offline-bridge', 'index.js') } = {}) {
  return {
    name: 'gui3-workspace-source',
    setup(b) {
      b.onResolve({ filter: /^echarts$/ }, () => ({ path: echarts }));
      // esbuild takes a file's CommonJS interop mode from how it was first resolved: a plugin path carries no
      // package.json "type", a relative import does. ux-core's Icon.js is reached both ways (`@gui3/ux-core/icons` and
      // `./Icon.js`), so its `__toESM(react)` flag depended on scheduling and two builds differed by one byte. Resolving
      // relative imports inside the workspace packages through this plugin too gives every workspace file one mode.
      b.onResolve({ filter: /^\.\.?\// }, async args => {
        if (args.pluginData?.gui3Relative || !args.importer.startsWith(root + sep)) return undefined;
        const hit = await b.resolve(args.path, { kind: args.kind, resolveDir: args.resolveDir, importer: args.importer, pluginData: { gui3Relative: true } });
        if (hit.errors.length || !hit.path.startsWith(root + sep) || hit.path.includes(sep + 'node_modules' + sep)) return hit.errors.length ? { errors: hit.errors } : undefined;
        return { path: hit.path, sideEffects: hit.sideEffects };
      });
      b.onResolve({ filter: /^@gui3\/[a-z0-9-]+(\/.*)?$/ }, args => {
        const [, name, sub = ''] = args.path.match(/^@gui3\/([a-z0-9-]+)(\/.*)?$/);
        const dir = join(root, 'gui3-' + name);
        const direct = { '/styles.css': 'src/styles.css', '/tokens.css': 'dist/tokens.css', '/dom': 'src/dom/index.js', '/icons': 'src/Icon.js' }[sub];
        const candidates = sub === '' ? ['src/index.ts', 'src/index.js', 'dist/index.mjs'] : direct ? [direct] : [`src${sub}.tsx`, `src${sub}.ts`];
        const hit = candidates.map(c => join(dir, c)).find(existsSync);
        return hit ? { path: hit } : { errors: [{ text: `flagship: cannot map ${args.path} to workspace source` }] };
      });
    },
  };
}

/** dist/tokens.css is a gitignored build product of @gui3/tokens; generate it when a fresh checkout lacks it. */
function ensureTokensCss() {
  const tokens = join(packagesDir, 'gui3-tokens');
  if (existsSync(join(tokens, 'dist', 'tokens.css'))) return;
  const run = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: tokens, encoding: 'utf8' });
  if (run.status !== 0 || !existsSync(join(tokens, 'dist', 'tokens.css'))) throw new Error('flagship: @gui3/tokens build failed\n' + run.stdout + run.stderr);
}

export async function buildMasterDetailFlagship({ outDir = join(here, 'dist') } = {}) {
  ensureTokensCss();
  const result = await build({
    absWorkingDir: resolve(packagesDir, '..'), // cwd-independent output: the CLI and an import from any directory emit identical bytes
    entryPoints: [join(here, 'main.tsx')],
    bundle: true,
    write: false,
    outdir: 'out',
    format: 'iife',
    target: 'es2022',
    minify: true,
    jsx: 'automatic',
    loader: { '.css': 'css' },
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [gui3SourcePlugin()],
    logLevel: 'silent',
  });
  const out = kind => result.outputFiles.find(f => f.path.endsWith(kind))?.text ?? '';
  const css = out('.css');
  const js = out('.js').replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>GUI3 register workbench · @gui3/patterns MasterDetail flagship</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, 'index.html');
  writeFileSync(file, html);
  return { file, bytes: Buffer.byteLength(html) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--out');
  const outDir = at > 0 ? resolve(process.argv[at + 1]) : join(here, 'dist');
  const { file, bytes } = await buildMasterDetailFlagship({ outDir });
  console.log(`flagship: ${file} (${bytes} bytes)`);
}
