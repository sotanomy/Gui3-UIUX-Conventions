import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.resolve(import.meta.dirname, '../../../package.json'));
const esbuild = require('esbuild');

// Portable (repo-relative) build: bundles every Track 05 atlas into one zero-CDN HTML file under ./dist/.
const suiteRoot = path.resolve(import.meta.dirname, '..');
const coreDir = path.join(suiteRoot, 'packages/gui3-atlas-framework-core');
const distDir = path.join(suiteRoot, 'dist');

fs.mkdirSync(distDir, { recursive: true });

const woff2B64 = fs
  .readFileSync(path.join(coreDir, 'fonts/custom-icons.woff2'))
  .toString('base64');
const sharedCss = fs.readFileSync(path.join(coreDir, 'workbench.css'), 'utf8');
const atlas01CssPath = path.join(
  suiteRoot,
  'atlases/atlas-01-icons-and-product-icons/src/styles/workbench.css'
);
const atlas01Css = fs.existsSync(atlas01CssPath)
  ? fs.readFileSync(atlas01CssPath, 'utf8')
  : sharedCss;

const targets = [
  {
    id: 'atlas-00',
    dir: 'atlas-00-suite-portal',
    out: 'index.html',
    siteRel: 'index.html',
    route: '',
    pkg: 'gui3-gallery',
    css: sharedCss,
    title: 'GUI3 v0.13.0 — Sovereign Multi-Atlas Suite Hub (Primary GitHub Pages · VS Code 1.150.0 Core)',
  },
  {
    id: 'atlas-01',
    dir: 'atlas-01-icons-and-product-icons',
    out: 'Atlas-01-Icons-and-Product-Icons.html',
    siteRel: 'atlases/icons/index.html',
    route: 'atlases/icons/',
    pkg: 'gui3-icons',
    css: atlas01Css,
    title: 'GUI3 Atlas-01 — @gui3/icons@6.6.0 & Product-Icons v0.13.0 (1,300 Glyphs · 75 Collections · 10 Silicon Fixtures)',
  },
  {
    id: 'atlas-02',
    dir: 'atlas-02-table-and-csr-regmap',
    out: 'Atlas-02-Table-and-CSR-RegMap.html',
    siteRel: 'atlases/table/index.html',
    route: 'atlases/table/',
    pkg: 'gui3-table',
    css: sharedCss,
    title: 'GUI3 Atlas-02 — @gui3/table@0.13.0 (N10) Data Grid & 1,024-Row CSR Register Map v0.13.0',
  },
  {
    id: 'atlas-03',
    dir: 'atlas-03-ui-containers-727-and-workbench',
    out: 'Atlas-03-UI-Containers-727-and-Workbench.html',
    siteRel: 'atlases/ui-containers/index.html',
    route: 'atlases/ui-containers/',
    pkg: 'gui3-containers',
    css: sharedCss,
    title: 'GUI3 Atlas-03 — 727 Adopted UI-Containers & 29 Implemented N07 Dual-Host Shells v0.13.0',
  },
  {
    id: 'atlas-04',
    dir: 'atlas-04-primitives-and-forms',
    out: 'Atlas-04-Primitives-and-Forms.html',
    siteRel: 'atlases/primitives-forms/index.html',
    route: 'atlases/primitives-forms/',
    pkg: 'gui3-primitives',
    css: sharedCss,
    title: 'GUI3 Atlas-04 — @gui3/primitives@0.13.0 (37), @gui3/forms@0.13.0 (N09) & @gui3/ux-core v0.13.0',
  },
  {
    id: 'atlas-05',
    dir: 'atlas-05-charts-and-telemetry',
    out: 'Atlas-05-Charts-and-Telemetry.html',
    siteRel: 'atlases/charts/index.html',
    route: 'atlases/charts/',
    pkg: 'gui3-charts',
    css: sharedCss,
    title: 'GUI3 Atlas-05 — @gui3/charts@0.13.0 (N11) & 50,000-Point LTTB Telemetry Studio v0.13.0',
  },
  {
    id: 'atlas-06',
    dir: 'atlas-06-tree-patterns-graph-governance',
    out: 'Atlas-06-Tree-Patterns-Graph-and-Governance.html',
    siteRel: 'atlases/tree-patterns-graph/index.html',
    route: 'atlases/tree-patterns-graph/',
    pkg: 'gui3-tree',
    css: sharedCss,
    title: 'GUI3 Atlas-06 — 10k Virtualized Tree, N12 Patterns, 23-Pkg DAG & Sovereign Governance v0.13.0',
  },
];

const suiteContentIndex = [
  ...targets.map((t) => ({
    id: t.id,
    kind: 'atlas',
    pkg: t.pkg,
    title: t.title,
    href: t.route || './',
    version: '0.13.0',
    core: '1.150.0',
  })),
  {
    id: 'legacy-workbench',
    kind: 'archive',
    pkg: 'gui3-workbench-reviewer',
    title: 'Legacy v0.8–v0.12 Reviewer Guides & 66 Conformance Receipts',
    href: 'legacy-workbench/',
    version: '0.12.0',
  },
];

const shaLines = [];

for (const tgt of targets) {
  const entry = path.join(suiteRoot, 'atlases', tgt.dir, 'src/main.tsx');
  const res = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    jsx: 'automatic',
    nodePaths: [path.resolve(import.meta.dirname, '../../../node_modules')],
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.css': 'empty' },
  });

  const jsCode = res.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>');
  const indexJson = JSON.stringify(suiteContentIndex).replace(/<\/script>/gi, '<\\/script>');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${tgt.title.replace(/&/g, '&amp;')}</title>
  <meta name="description" content="GUI3 UI/UX Conventions v0.13.0 on Clean-Room VS Code 1.150.0 Core — Zero-CDN Separated Multi-Atlas Suite." />
  <link rel="icon" href="data:," />
  <style id="gui3-embedded-woff2">
    @font-face {
      font-family: "AtlasCustomIcons";
      font-display: block;
      src: url("data:font/woff2;base64,${woff2B64}") format("woff2");
      font-weight: normal;
      font-style: normal;
    }
    @font-face {
      font-family: "codicon";
      font-display: block;
      src: url("data:font/woff2;base64,${woff2B64}") format("woff2");
      font-weight: normal;
      font-style: normal;
    }
  </style>
  <style id="gui3-workbench-styles">${tgt.css}</style>
</head>
<body>
  <!-- GUI3-LAW-001: every route mounts this sovereign @gui3/workbench v0.13.0 frame (VS Code 1.150.0 Core). -->
  <div id="gui3-workbench" class="gui3-root g3af-frame" data-route="${tgt.route}" data-gui3-theme="dark-2026" data-gui3-version="0.13.0" data-gui3-host-baseline="1.150.0"><noscript>The GUI3 v0.13.0 workbench requires JavaScript.</noscript></div>
  <script type="application/json" id="gui3-content-index">${indexJson}</script>
  <script>${jsCode}</script>
</body>
</html>
`;

  const distPath = path.join(distDir, tgt.out);
  fs.writeFileSync(distPath, html, 'utf8');

  const buf = Buffer.from(html, 'utf8');
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  console.log(
    `[BUILT v0.13.0] ${tgt.out.padEnd(48)} ${(buf.length / 1024).toFixed(1).padStart(7)} KiB  sha256:${sha.slice(0, 16)}… -> ${tgt.siteRel}`
  );
  if (buf.length >= 1048576) {
    throw new Error(`${tgt.out} exceeded 1 MiB Canvas ceiling (${buf.length} B)`);
  }
  shaLines.push(`${sha}  dist/${tgt.out}`);
}

fs.writeFileSync(path.join(suiteRoot, 'SHA256SUMS.txt'), shaLines.join('\n') + '\n', 'utf8');
console.log('[v0.13.0 ALL 7 ATLASES BUILT & WRITTEN TO dist/]');
