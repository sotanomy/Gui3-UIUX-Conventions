import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/opt/react-compiler/package.json');
const esbuild = require('esbuild');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const suiteRoot = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/intermediate/gui3-v0.12.0-rc1-atlas-suite'
);

const appsToVerify = [
  {
    name: 'Atlas-00 Suite Hub',
    entry: 'atlases/atlas-00-suite-portal/src/App.tsx',
    html: 'dist/index.html',
    mustInclude: ['Separated Multi-Atlas Release Candidate Hub', 'Ctrl+K', 'Atlas-01', 'Atlas-06'],
  },
  {
    name: 'Atlas-01 Icons & Product-Icons',
    entry: 'atlases/atlas-01-icons-and-product-icons/src/App.tsx',
    html: 'dist/Atlas-01-Icons-and-Product-Icons.html',
    mustInclude: ['GUI3 Icons Atlas v0.12.0', 'Ctrl+K', 'EXPLORER · 75 COLLECTIONS', '16×16 Grid · 1200 UPM'],
  },
  {
    name: 'Atlas-02 N10 Table & CSR RegMap',
    entry: 'atlases/atlas-02-table-and-csr-regmap/src/App.tsx',
    html: 'dist/Atlas-02-Table-and-CSR-RegMap.html',
    mustInclude: ['Atlas-02', 'Ctrl+K', 'CSR Register Grid', 'LINK_CTRL_L0', '0x40000000'],
  },
  {
    name: 'Atlas-03 727 UI-Containers & 29 N07 Shells',
    entry: 'atlases/atlas-03-ui-containers-727-and-workbench/src/App.tsx',
    html: 'dist/Atlas-03-UI-Containers-727-and-Workbench.html',
    mustInclude: ['Atlas-03', 'Ctrl+K', '727 / 727 Adopted', 'UIC-SHL-001', 'Workbench root'],
  },
  {
    name: 'Atlas-04 Primitives, Forms & UX-Core',
    entry: 'atlases/atlas-04-primitives-and-forms/src/App.tsx',
    html: 'dist/Atlas-04-Primitives-and-Forms.html',
    mustInclude: ['Atlas-04', 'Ctrl+K', 'N06 Primitives Playground', 'ToggleButton'],
  },
  {
    name: 'Atlas-05 Charts & 50k Telemetry',
    entry: 'atlases/atlas-05-charts-and-telemetry/src/App.tsx',
    html: 'dist/Atlas-05-Charts-and-Telemetry.html',
    mustInclude: ['Atlas-05', 'Ctrl+K', '6 Chart Families Gallery', '50,000 Samples'],
  },
  {
    name: 'Atlas-06 10k Tree, N12 Patterns, 23-Pkg Graph & Governance',
    entry: 'atlases/atlas-06-tree-patterns-graph-governance/src/App.tsx',
    html: 'dist/Atlas-06-Tree-Patterns-Graph-and-Governance.html',
    mustInclude: ['Atlas-06', 'Ctrl+K', '10,000 Virtual Nodes', 'chiplet_die_0'],
  },
];

const report = [];

for (const item of appsToVerify) {
  const compiled = await esbuild.build({
    entryPoints: [path.join(suiteRoot, item.entry)],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    external: ['react', 'react-dom', 'react-dom/server'],
    nodePaths: ['/opt/react-compiler/node_modules'],
    loader: { '.css': 'empty' },
  });

  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', compiled.outputFiles[0].text);
  fn(require, mod, mod.exports);
  const AppComp = mod.exports.default;
  assert.ok(typeof AppComp === 'function', `${item.name} must default-export App component`);

  const ssrHtml = ReactDOMServer.renderToString(React.createElement(AppComp));
  for (const needle of item.mustInclude) {
    assert.ok(ssrHtml.includes(needle), `${item.name} SSR output missing "${needle}"`);
  }

  const distPath = path.join(suiteRoot, item.html);
  const rawHtml = fs.readFileSync(distPath, 'utf8');
  const bytes = Buffer.byteLength(rawHtml, 'utf8');
  assert.ok(bytes < 1048576, `${item.html} must be < 1 MiB`);
  assert.ok(rawHtml.includes('data:font/woff2;base64,'), `${item.html} must embed custom-icons.woff2`);
  assert.ok(!rawHtml.includes('cdn.jsdelivr.net') && !rawHtml.includes('unpkg.com'), `${item.html} must be zero-CDN`);

  report.push({ atlas: item.name, file: item.html, bytes, ssrLength: ssrHtml.length, status: 'PASS' });
}

console.log(JSON.stringify({ suiteStatus: 'ALL_7_ATLASES_SSR_AND_BUNDLE_VERIFIED', report }, null, 2));
