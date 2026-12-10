import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/opt/react-compiler/package.json');
const esbuild = require('esbuild');

const suiteRoot = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/intermediate/gui3-v0.12.0-rc1-atlas-suite'
);
const coreDir = path.join(suiteRoot, 'packages/gui3-atlas-framework-core');
const distDir = path.join(suiteRoot, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const woff2B64 = fs
  .readFileSync(path.join(coreDir, 'fonts/custom-icons.woff2'))
  .toString('base64');
const cssContent = fs.readFileSync(path.join(coreDir, 'workbench.css'), 'utf8');

// Copy verified Atlas-01 (honoring latest Canvas-synced output file)
const atlas01Src = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/output/gui3-v0120-icons-atlas-preview.html'
);
fs.copyFileSync(atlas01Src, path.join(distDir, 'Atlas-01-Icons-and-Product-Icons.html'));

const targets = [
  {
    dir: 'atlas-00-suite-portal',
    out: 'index.html',
    title: 'GUI3 v0.12.0-rc1 — Separated Multi-Atlas Suite Hub (VS Code 1.150.0 Core)',
  },
  {
    dir: 'atlas-02-table-and-csr-regmap',
    out: 'Atlas-02-Table-and-CSR-RegMap.html',
    title: 'GUI3 Atlas-02 — @gui3/table (N10) Data Grid & 1,024-Row CSR Register Map v0.12.0',
  },
  {
    dir: 'atlas-03-ui-containers-727-and-workbench',
    out: 'Atlas-03-UI-Containers-727-and-Workbench.html',
    title: 'GUI3 Atlas-03 — 727 Adopted UI-Containers & 29 N07 Dual-Host Shells v0.12.0',
  },
  {
    dir: 'atlas-04-primitives-and-forms',
    out: 'Atlas-04-Primitives-and-Forms.html',
    title: 'GUI3 Atlas-04 — @gui3/primitives (37), @gui3/forms (N09) & @gui3/ux-core v0.12.0',
  },
  {
    dir: 'atlas-05-charts-and-telemetry',
    out: 'Atlas-05-Charts-and-Telemetry.html',
    title: 'GUI3 Atlas-05 — @gui3/charts (N11) & 50,000-Point LTTB Telemetry Studio v0.12.0',
  },
  {
    dir: 'atlas-06-tree-patterns-graph-governance',
    out: 'Atlas-06-Tree-Patterns-Graph-and-Governance.html',
    title: 'GUI3 Atlas-06 — 10k Tree, N12 Patterns, 23-Pkg DAG & Sovereign Governance v0.12.0',
  },
];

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
    nodePaths: ['/opt/react-compiler/node_modules'],
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.css': 'empty' },
  });

  const jsCode = res.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${tgt.title}</title>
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
  <style id="gui3-workbench-styles">${cssContent}</style>
</head>
<body>
  <div id="root"></div>
  <script>${jsCode}</script>
</body>
</html>
`;
  const outPath = path.join(distDir, tgt.out);
  fs.writeFileSync(outPath, html, 'utf8');
}

// Compute SHA-256 & enforce < 1 MiB across all 7 built HTML files
const allBuilt = [
  'index.html',
  'Atlas-01-Icons-and-Product-Icons.html',
  'Atlas-02-Table-and-CSR-RegMap.html',
  'Atlas-03-UI-Containers-727-and-Workbench.html',
  'Atlas-04-Primitives-and-Forms.html',
  'Atlas-05-Charts-and-Telemetry.html',
  'Atlas-06-Tree-Patterns-Graph-and-Governance.html',
];

const shaLines = [];
for (const fn of allBuilt) {
  const full = path.join(distDir, fn);
  const buf = fs.readFileSync(full);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  const size = buf.length;
  console.log(
    `[BUILT] ${fn.padEnd(48)} ${(size / 1024).toFixed(1).padStart(7)} KiB  sha256:${sha.slice(0, 16)}…`
  );
  if (size >= 1048576) {
    throw new Error(`${fn} exceeded 1 MiB Canvas limit (${size} B)`);
  }
  shaLines.push(`${sha}  dist/${fn}`);
}

fs.writeFileSync(path.join(suiteRoot, 'SHA256SUMS.txt'), shaLines.join('\n') + '\n', 'utf8');
console.log('[SHA256SUMS.txt WRITTEN]');
