#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkgDir = join(root, 'packages');
const evidenceDir = join(root, 'evidence');
mkdirSync(evidenceDir, { recursive: true });

const sha256File = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

const consumerDir = mkdtempSync(join(tmpdir(), 'gui3-n12-fresh-consumer-'));
const cacheDir = mkdtempSync(join(tmpdir(), 'gui3-n12-empty-cache-'));
const tableOnlyDir = mkdtempSync(join(tmpdir(), 'gui3-n10-standalone-consumer-'));
const tableCacheDir = mkdtempSync(join(tmpdir(), 'gui3-n10-empty-cache-'));

function runNpmInstall(cwd, cache) {
  const npmCli = process.env.npm_execpath || 'npm';
  const args = [
    'install',
    '--offline',
    '--no-audit',
    '--no-fund',
    '--strict-peer-deps',
    '--cache',
    cache,
  ];
  if (npmCli.endsWith('.js') || npmCli.endsWith('.mjs') || npmCli.endsWith('.cjs')) {
    execFileSync(process.execPath, [npmCli, ...args], { cwd, stdio: 'pipe' });
  } else {
    execFileSync(npmCli, args, { cwd, stdio: 'pipe' });
  }
}

try {
  const consumerPkg = {
    name: 'gui3-n12-isolated-consumer-check',
    version: '0.0.0',
    private: true,
    type: 'module',
    dependencies: {
      '@gui3/tokens': `file:${join(pkgDir, 'gui3-tokens-0.4.0.tgz')}`,
      '@gui3/ux-core': `file:${join(pkgDir, 'gui3-ux-core-0.1.0.tgz')}`,
      '@gui3/primitives': `file:${join(pkgDir, 'gui3-primitives-0.1.0-alpha.2.tgz')}`,
      '@gui3/containers': `file:${join(pkgDir, 'gui3-containers-0.1.0-alpha.3.tgz')}`,
      '@gui3/tree': `file:${join(pkgDir, 'gui3-tree-0.1.0-alpha.1.tgz')}`,
      '@gui3/forms': `file:${join(pkgDir, 'gui3-forms-0.1.0-alpha.1.tgz')}`,
      '@gui3/table': `file:${join(pkgDir, 'gui3-table-0.1.0-alpha.2.tgz')}`,
      '@gui3/charts': `file:${join(pkgDir, 'gui3-charts-0.1.0.tgz')}`,
      '@gui3/patterns': `file:${join(pkgDir, 'gui3-patterns-0.1.0-alpha.1.tgz')}`,
      echarts: `file:${join(pkgDir, 'gui3-echarts-offline-bridge-5.6.0.tgz')}`,
      react: `file:${join(pkgDir, 'react-19.2.0.tgz')}`,
      'react-dom': `file:${join(pkgDir, 'react-dom-19.2.0.tgz')}`,
      scheduler: `file:${join(pkgDir, 'scheduler-0.27.0.tgz')}`,
      '@tanstack/react-table': `file:${join(pkgDir, 'tanstack-react-table-9.3.1.tgz')}`,
      '@tanstack/table-core': `file:${join(pkgDir, 'tanstack-table-core-9.3.1.tgz')}`,
      '@tanstack/react-virtual': `file:${join(pkgDir, 'tanstack-react-virtual-3.14.28.tgz')}`,
      '@tanstack/virtual-core': `file:${join(pkgDir, 'tanstack-virtual-core-3.19.13.tgz')}`,
      '@tanstack/react-store': `file:${join(pkgDir, 'tanstack-react-store-0.11.4.tgz')}`,
      '@tanstack/store': `file:${join(pkgDir, 'tanstack-store-0.11.3.tgz')}`,
      'use-sync-external-store': `file:${join(pkgDir, 'use-sync-external-store-1.7.0.tgz')}`,
      esbuild: `file:${join(pkgDir, 'esbuild-wasm-0.28.2.tgz')}`,
    },
  };

  writeFileSync(join(consumerDir, 'package.json'), JSON.stringify(consumerPkg, null, 2) + '\n', 'utf8');
  runNpmInstall(consumerDir, cacheDir);

  const probeCode = `
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'esbuild';
import {
  MasterDetail,
  createSyntheticRegisters,
  resolveEffectiveLayout,
} from '@gui3/patterns';
import { MasterDetail as SubMasterDetail } from '@gui3/patterns/MasterDetail';

const require = createRequire(import.meta.url);
const readJson = (s) => JSON.parse(readFileSync(require.resolve(s), 'utf8'));

const meta = readJson('@gui3/patterns/package.json');
const registry = readJson('@gui3/patterns/registry/patterns.registry.json');
const graph = readJson('@gui3/patterns/node.graph.json');

assert.equal(meta.name, '@gui3/patterns');
assert.equal(meta.version, '0.1.0-alpha.1');
assert.equal(MasterDetail, SubMasterDetail);
assert.equal(registry.recipes.length, 1);
assert.equal(registry.recipes[0].name, 'MasterDetail');

const css = readFileSync(require.resolve('@gui3/patterns/styles.css'), 'utf8');
assert.match(css, /\\.gui3-root \\.g3-md-shell/);

const packedSsr = renderToStaticMarkup(createElement(MasterDetail, { initialSelectedId: 0, chartRenderer: 'svg' }));
assert.match(packedSsr, /data-selected-id="0"/);
assert.match(packedSsr, /SYS_CORE_CLK_CTRL/);

// 1. Transpile exact copied recipe from patterns.registry.json and SSR render in Node
const recipeFile = registry.recipes[0].files[0];
const cleanTsx = recipeFile.content.replace(/^import\\s+['"][^'"]+\\.css['"];?\\s*$/gm, '');
writeFileSync(join(process.cwd(), recipeFile.path), recipeFile.content, 'utf8');
writeFileSync(join(process.cwd(), 'MasterDetailRecipe.ssr.tsx'), cleanTsx, 'utf8');

const ssrCompile = await build({
  absWorkingDir: process.cwd(),
  entryPoints: [join(process.cwd(), 'MasterDetailRecipe.ssr.tsx')],
  outfile: join(process.cwd(), 'copied-recipe.mjs'),
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  bundle: true,
  packages: 'external',
});
assert.equal(ssrCompile.errors.length, 0);

const copiedMod = await import(pathToFileURL(join(process.cwd(), 'copied-recipe.mjs')).href);
const copiedSsr = renderToStaticMarkup(createElement(copiedMod.default));
assert.match(copiedSsr, /Subject ID 0 · SYS_CORE_CLK_CTRL/);

// 2. Also bundle exact copied recipe (with all CSS imports) for browser production
const browserBundle = await build({
  absWorkingDir: process.cwd(),
  entryPoints: [join(process.cwd(), recipeFile.path)],
  outfile: join(process.cwd(), 'copied-recipe.browser.js'),
  platform: 'browser',
  jsx: 'automatic',
  bundle: true,
  minify: true,
  write: false,
});
assert.equal(browserBundle.errors.length, 0);
const jsBytes = browserBundle.outputFiles.find((f) => f.path.endsWith('.js'))?.contents.byteLength ?? 0;
const cssBytes = browserBundle.outputFiles.find((f) => f.path.endsWith('.css'))?.contents.byteLength ?? 0;
assert.ok(jsBytes > 10_000 && cssBytes > 5_000);

const installedPeers = {};
for (const peerName of Object.keys(meta.peerDependencies)) {
  installedPeers[peerName] = readJson(peerName + '/package.json').version;
}

console.log(JSON.stringify({
  ok: true,
  package: meta.name,
  version: meta.version,
  nodeId: graph.id,
  installedPeers,
  packedEntrySsrBytes: packedSsr.length,
  copiedRecipeFile: recipeFile.path,
  copiedRecipeSsrBytes: copiedSsr.length,
  copiedRecipeBrowserJsBytes: jsBytes,
  copiedRecipeBrowserCssBytes: cssBytes,
}));
`;

  writeFileSync(join(consumerDir, 'probe.mjs'), probeCode, 'utf8');
  const consumerOut = JSON.parse(
    execFileSync(process.execPath, [join(consumerDir, 'probe.mjs')], {
      cwd: consumerDir,
      encoding: 'utf8',
    }).trim()
  );
  assert.equal(consumerOut.ok, true);

  // Verify standalone @gui3/table@0.1.0-alpha.2 without @gui3/charts installed
  const tableOnlyPkg = {
    name: 'gui3-n10-standalone-without-n11',
    version: '0.0.0',
    private: true,
    type: 'module',
    dependencies: {
      '@gui3/tokens': `file:${join(pkgDir, 'gui3-tokens-0.4.0.tgz')}`,
      '@gui3/ux-core': `file:${join(pkgDir, 'gui3-ux-core-0.1.0.tgz')}`,
      '@gui3/primitives': `file:${join(pkgDir, 'gui3-primitives-0.1.0-alpha.2.tgz')}`,
      '@gui3/containers': `file:${join(pkgDir, 'gui3-containers-0.1.0-alpha.3.tgz')}`,
      '@gui3/table': `file:${join(pkgDir, 'gui3-table-0.1.0-alpha.2.tgz')}`,
      react: `file:${join(pkgDir, 'react-19.2.0.tgz')}`,
      'react-dom': `file:${join(pkgDir, 'react-dom-19.2.0.tgz')}`,
      scheduler: `file:${join(pkgDir, 'scheduler-0.27.0.tgz')}`,
      '@tanstack/react-table': `file:${join(pkgDir, 'tanstack-react-table-9.3.1.tgz')}`,
      '@tanstack/table-core': `file:${join(pkgDir, 'tanstack-table-core-9.3.1.tgz')}`,
      '@tanstack/react-virtual': `file:${join(pkgDir, 'tanstack-react-virtual-3.14.28.tgz')}`,
      '@tanstack/virtual-core': `file:${join(pkgDir, 'tanstack-virtual-core-3.19.13.tgz')}`,
      '@tanstack/react-store': `file:${join(pkgDir, 'tanstack-react-store-0.11.4.tgz')}`,
      '@tanstack/store': `file:${join(pkgDir, 'tanstack-store-0.11.3.tgz')}`,
      'use-sync-external-store': `file:${join(pkgDir, 'use-sync-external-store-1.7.0.tgz')}`,
    },
  };
  writeFileSync(join(tableOnlyDir, 'package.json'), JSON.stringify(tableOnlyPkg, null, 2) + '\n', 'utf8');
  runNpmInstall(tableOnlyDir, tableCacheDir);

  const tableProbe = `
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DataGrid } from '@gui3/table';

const html = renderToStaticMarkup(createElement(DataGrid, {
  label: 'Standalone Table',
  source: { mode: 'client', rows: [{ id: 0, name: 'REG_0' }] },
  columns: [{ id: 'name', label: 'Name', value: (r) => r.name }],
  getRowId: (r) => r.id,
}));
assert.match(html, /Standalone Table/);
console.log(JSON.stringify({ ok: true, standaloneTableWithoutCharts: true, ssrBytes: html.length }));
`;
  writeFileSync(join(tableOnlyDir, 'table-probe.mjs'), tableProbe, 'utf8');
  const tableOut = JSON.parse(
    execFileSync(process.execPath, [join(tableOnlyDir, 'table-probe.mjs')], {
      cwd: tableOnlyDir,
      encoding: 'utf8',
    }).trim()
  );
  assert.equal(tableOut.ok, true);

  const report = {
    generatedAt: new Date().toISOString(),
    patternsTarballSha256: sha256File(join(pkgDir, 'gui3-patterns-0.1.0-alpha.1.tgz')),
    freshPatternsConsumer: consumerOut,
    standaloneTableIndependence: tableOut,
    downstreamCliGate: {
      command: 'npx gui3 add MasterDetail --dry-run',
      status: 'untested_separate_m7_gate',
      reason: 'N14 (@gui3/gallery / npx gui3 CLI) is not yet published in Dev or Latest Standard; patterns.registry.json schema, SSR, and browser bundle compilation of copied MasterDetailRecipe.tsx verified directly.',
    },
  };

  writeFileSync(
    join(evidenceDir, 'fresh-consumer-report.json'),
    JSON.stringify(report, null, 2) + '\n',
    'utf8'
  );
  console.log('Fresh offline consumer verification (packed @gui3/patterns + copied MasterDetailRecipe.tsx + standalone N10 independence) PASSED.');
} finally {
  rmSync(consumerDir, { recursive: true, force: true });
  rmSync(cacheDir, { recursive: true, force: true });
  rmSync(tableOnlyDir, { recursive: true, force: true });
  rmSync(tableCacheDir, { recursive: true, force: true });
}
