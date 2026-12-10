#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkgDir = join(root, 'packages');
const evidenceDir = join(root, 'evidence');
mkdirSync(evidenceDir, { recursive: true });

const consumerDir = mkdtempSync(join(tmpdir(), 'gui3-n11-fresh-consumer-'));
const cacheDir = mkdtempSync(join(tmpdir(), 'gui3-n11-empty-cache-'));

try {
  const consumerPkg = {
    name: 'gui3-n11-isolated-consumer-check',
    version: '0.0.0',
    private: true,
    type: 'module',
    dependencies: {
      '@gui3/tokens': `file:${join(pkgDir, 'gui3-tokens-0.4.0.tgz')}`,
      '@gui3/ux-core': `file:${join(pkgDir, 'gui3-ux-core-0.1.0.tgz')}`,
      '@gui3/primitives': `file:${join(pkgDir, 'gui3-primitives-0.1.0-alpha.2.tgz')}`,
      '@gui3/containers': `file:${join(pkgDir, 'gui3-containers-0.1.0-alpha.3.tgz')}`,
      '@gui3/charts': `file:${join(pkgDir, 'gui3-charts-0.1.0-alpha.1.tgz')}`,
      echarts: `file:${join(pkgDir, 'gui3-echarts-offline-bridge-5.6.0.tgz')}`,
      react: `file:${join(pkgDir, 'react-19.2.0.tgz')}`,
      'react-dom': `file:${join(pkgDir, 'react-dom-19.2.0.tgz')}`,
      scheduler: `file:${join(pkgDir, 'scheduler-0.25.0.tgz')}`,
    },
  };

  writeFileSync(join(consumerDir, 'package.json'), JSON.stringify(consumerPkg, null, 2) + '\n', 'utf8');

  const npmCli = process.env.npm_execpath || 'npm';
  const installArgs = [
    'install',
    '--offline',
    '--no-audit',
    '--no-fund',
    '--strict-peer-deps',
    '--cache',
    cacheDir,
  ];
  if (npmCli.endsWith('.js') || npmCli.endsWith('.mjs') || npmCli.endsWith('.cjs')) {
    execFileSync(process.execPath, [npmCli, ...installArgs], { cwd: consumerDir, stdio: 'pipe' });
  } else {
    execFileSync(npmCli, installArgs, { cwd: consumerDir, stdio: 'pipe' });
  }

  const probeScript = `
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  LineChart,
  BarChart,
  AreaChart,
  ScatterChart,
  Heatmap,
  Sparkline,
  ChartsEngineProvider,
  buildLineEChartsOption,
  sliceAndDownsampleAligned,
  collectBrushedPointIds,
  readChartThemeRamp,
} from '@gui3/charts';
import { LineChart as SubLine } from '@gui3/charts/LineChart';
import { BarChart as SubBar } from '@gui3/charts/BarChart';
import { AreaChart as SubArea } from '@gui3/charts/AreaChart';
import { ScatterChart as SubScatter } from '@gui3/charts/ScatterChart';
import { Heatmap as SubHeatmap } from '@gui3/charts/Heatmap';
import { Sparkline as SubSparkline } from '@gui3/charts/Sparkline';
import { buildHeatmapEChartsOption } from '@gui3/charts/echarts-options';

const require = createRequire(import.meta.url);
const readJson = (spec) => JSON.parse(readFileSync(require.resolve(spec), 'utf8'));

const meta = readJson('@gui3/charts/package.json');
const registry = readJson('@gui3/charts/registry/charts.registry.json');
const regSchema = readJson('@gui3/charts/registry/charts.registry.schema.json');
const graphSchema = readJson('@gui3/charts/registry/node.graph.schema.json');
const graph = readJson('@gui3/charts/node.graph.json');

assert.equal(meta.name, '@gui3/charts');
assert.equal(meta.version, '0.1.0-alpha.1');
assert.equal(meta.peerDependencies.echarts, '^5.5.0 || ^6.0.0');
assert.equal(registry.version, meta.version);
assert.equal(registry.node, 'N11');
assert.equal(registry.engine.name, 'echarts');
assert.equal(regSchema.title, 'GUI3 N11 Charts Federated Registry');
assert.ok(graphSchema.properties);
assert.equal(graph.id, 'N11');
assert.deepEqual(graph.links, {
  runtime: [],
  peer: ['N03', 'N05', 'N06', 'N07'],
  dev: ['N04', 'N13'],
});

assert.equal(LineChart, SubLine);
assert.equal(BarChart, SubBar);
assert.equal(AreaChart, SubArea);
assert.equal(ScatterChart, SubScatter);
assert.equal(Heatmap, SubHeatmap);
assert.equal(Sparkline, SubSparkline);
assert.equal(typeof ChartsEngineProvider, 'function');
assert.equal(typeof buildLineEChartsOption, 'function');
assert.equal(typeof buildHeatmapEChartsOption, 'function');

const css = readFileSync(require.resolve('@gui3/charts/styles.css'), 'utf8');
assert.match(css, /\\.gui3-root/);

const installedVersions = {};
for (const [name, expectedVer] of Object.entries(meta.peerDependencies)) {
  const actualVer = readJson(name + '/package.json').version;
  installedVersions[name] = actualVer;
  if (name.startsWith('@gui3/')) {
    assert.equal(actualVer, expectedVer, 'Peer mismatch for ' + name);
  }
}

const ssr = {
  lineCanvas: renderToStaticMarkup(createElement(LineChart, { title: 'Consumer Line', renderer: 'canvas', x: [0, 1], series: [{ id: 0, label: 'S0', values: [0, 2] }] })),
  lineSvg: renderToStaticMarkup(createElement(LineChart, { title: 'Consumer Line SVG', renderer: 'svg', x: [0, 1], series: [{ id: 0, label: 'S0', values: [0, null] }] })),
  bar: renderToStaticMarkup(createElement(BarChart, { title: 'Consumer Bar', categories: ['A'], x: [0], series: [{ id: 0, label: 'B', values: [3] }] })),
  area: renderToStaticMarkup(createElement(AreaChart, { title: 'Consumer Area', stacked: true, x: [0, 1], series: [{ id: 0, label: 'A', values: [1, 4] }] })),
  scatter: renderToStaticMarkup(createElement(ScatterChart, { title: 'Consumer Scatter', series: [{ id: 0, label: 'C', points: [{ id: 0, x: 1, y: 2 }] }] })),
  heatmap: renderToStaticMarkup(createElement(Heatmap, { title: 'Consumer Heatmap', rows: ['R0'], columns: ['C0'], values: [[42]] })),
  sparkline: renderToStaticMarkup(createElement(Sparkline, { label: 'Consumer Spark', seriesId: 0, values: [1, 0, null, 2] })),
};

for (const [k, html] of Object.entries(ssr)) {
  assert.ok(html.length > 40, 'Empty SSR markup for ' + k);
}

console.log(JSON.stringify({
  ok: true,
  package: meta.name,
  version: meta.version,
  enginePeer: meta.peerDependencies.echarts,
  installedVersions,
  recipesCount: registry.recipes.length,
  componentsVerified: Object.keys(ssr),
  offlineInstalled: true,
}));
`;

  writeFileSync(join(consumerDir, 'probe.mjs'), probeScript, 'utf8');
  const stdout = execFileSync(process.execPath, [join(consumerDir, 'probe.mjs')], {
    cwd: consumerDir,
    encoding: 'utf8',
  });

  const parsed = JSON.parse(stdout.trim());
  assert.equal(parsed.ok, true);
  writeFileSync(
    join(evidenceDir, 'fresh-consumer-report.json'),
    JSON.stringify(parsed, null, 2) + '\n',
    'utf8'
  );
  console.log(
    'Fresh isolated consumer install (--offline --strict-peer-deps with empty cache), subpath exports, ECharts option builders, CSS, registry schemas, peer pins, ID 0, and Canvas/SVG SSR passed.'
  );
} finally {
  rmSync(consumerDir, { recursive: true, force: true });
  rmSync(cacheDir, { recursive: true, force: true });
}
