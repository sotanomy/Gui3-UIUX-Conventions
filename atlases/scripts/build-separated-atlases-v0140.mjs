import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const localReq = createRequire(import.meta.url);
let esbuild;
try {
  esbuild = localReq('esbuild');
} catch {
  esbuild = createRequire('/opt/react-compiler/package.json')('esbuild');
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../..');
const atlasesRoot = path.join(repoRoot, 'atlases');
const distDir = path.join(atlasesRoot, 'dist');
const outPreviewDir = process.env.GUI3_PREVIEW_OUT_DIR || '';

fs.mkdirSync(distDir, { recursive: true });
if (outPreviewDir) fs.mkdirSync(outPreviewDir, { recursive: true });

const woff2B64 = fs
  .readFileSync(path.join(repoRoot, 'packages/gui3-icons/fonts/custom-icons.woff2'))
  .toString('base64');

const wb1150Css = fs.readFileSync(
  path.join(repoRoot, 'packages/gui3-atlas-framework/workbench-1150/styles/compiled.css'),
  'utf8'
);
const coreCss = fs.readFileSync(
  path.join(repoRoot, 'packages/gui3-atlas-framework/core/workbench.css'),
  'utf8'
);
const atlas01CssPath = path.join(
  atlasesRoot,
  'apps/atlas-01-icons-and-product-icons/src/styles/workbench.css'
);
const atlas01Css = fs.existsSync(atlas01CssPath) ? fs.readFileSync(atlas01CssPath, 'utf8') : '';
// WCAG 2.2 AA (target-size 2.5.8, contrast) fixes for the shared 35 px title bar and status bar.
const a11yCss = `header[id="workbench.parts.titlebar"] button,header[id="workbench.parts.titlebar"] [role="button"]{min-width:24px;min-height:24px;flex:none}footer[id="workbench.parts.statusbar"] .opacity-85{opacity:1}@media (max-width:1100px){header[id="workbench.parts.titlebar"] button[title^="Switch Desktop OS Frame"]{display:none}}@media (max-width:480px){header[id="workbench.parts.titlebar"] button[title^="Search"],header[id="workbench.parts.titlebar"] button[title^="Application Menu"]{display:none}}`;
const combinedBaseCss = `${wb1150Css}\n${coreCss}\n${a11yCss}`;

const targets = [
  {
    id: 'atlas-00',
    dir: 'atlas-00-suite-portal',
    out: 'index.html',
    previewOut: 'Atlas-Gui3-Suite-Directory.html',
    route: '',
    pkg: 'gui3-gallery',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Suite-Directory \u2014 21 Separated Standalone VS Code 1.150.0 Demos",
  },
  {
    id: 'atlas-00-shell',
    dir: 'atlas-00-workbench-1150-shell',
    out: 'Atlas-Gui3-Workbench-1150-Base.html',
    previewOut: 'Atlas-Gui3-Workbench-1150-Base.html',
    route: 'atlases/workbench-1150/',
    pkg: 'gui3-atlas-framework',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Workbench-1150-Base \u2014 Pure VS Code 1.150.0 Reference Shell (Track 02)",
  },
  {
    id: 'atlas-01',
    dir: 'atlas-01-icons-and-product-icons',
    out: 'Atlas-Gui3-Icons.html',
    previewOut: 'Atlas-Gui3-Icons.html',
    route: 'atlases/icons/',
    pkg: 'gui3-icons',
    css: `${combinedBaseCss}\n${atlas01Css}`,
    title: "Atlas-Gui3-Icons \u2014 @gui3/icons@6.6.0 (1,300 Glyphs \u00b7 75 Collections \u00b7 16\u00d716 UPM Loupe)",
  },
  {
    id: 'atlas-14',
    dir: 'atlas-14-product-icons',
    out: 'Atlas-Gui3-Product-Icons.html',
    previewOut: 'Atlas-Gui3-Product-Icons.html',
    route: 'atlases/product-icons/',
    pkg: 'gui3-product-icons',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Product-Icons \u2014 @gui3/product-icons@6.6.0 Chrome Slot Remapper",
  },
  {
    id: 'atlas-02',
    dir: 'atlas-02-table-and-csr-regmap',
    out: 'Atlas-Gui3-Table.html',
    previewOut: 'Atlas-Gui3-Table.html',
    route: 'atlases/table/',
    pkg: 'gui3-table',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Table \u2014 @gui3/table (N10 \u00b7 1,024-Row CSR Grid & [31:0] Bitfields)",
  },
  {
    id: 'atlas-03',
    dir: 'atlas-03-ui-containers-727-and-workbench',
    out: 'Atlas-Gui3-UI-Containers.html',
    previewOut: 'Atlas-Gui3-UI-Containers.html',
    route: 'atlases/ui-containers/',
    pkg: 'gui3-containers',
    css: combinedBaseCss,
    title: "Atlas-Gui3-UI-Containers \u2014 @gui3/containers (727 Adopted UIC-* & 29/29 N07 Shells)",
  },
  {
    id: 'atlas-04',
    dir: 'atlas-04-primitives',
    out: 'Atlas-Gui3-Primitives.html',
    previewOut: 'Atlas-Gui3-Primitives.html',
    route: 'atlases/primitives/',
    pkg: 'gui3-primitives',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Primitives \u2014 @gui3/primitives (N06 \u00b7 18 Families & 37 Exports)",
  },
  {
    id: 'atlas-05',
    dir: 'atlas-05-charts-and-telemetry',
    out: 'Atlas-Gui3-Charts.html',
    previewOut: 'Atlas-Gui3-Charts.html',
    route: 'atlases/charts/',
    pkg: 'gui3-charts',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Charts \u2014 @gui3/charts & 50,000-Point LTTB Telemetry Studio",
  },
  {
    id: 'atlas-06',
    dir: 'atlas-06-tree-explorer-10k',
    out: 'Atlas-Gui3-Tree.html',
    previewOut: 'Atlas-Gui3-Tree.html',
    route: 'atlases/tree/',
    pkg: 'gui3-tree',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Tree \u2014 @gui3/tree (N08 \u00b7 10,000-Node Virtualized 3nm SoC Hierarchy)",
  },
  {
    id: 'atlas-07',
    dir: 'atlas-07-silicon-forms',
    out: 'Atlas-Gui3-Forms.html',
    previewOut: 'Atlas-Gui3-Forms.html',
    route: 'atlases/forms/',
    pkg: 'gui3-forms',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Forms \u2014 @gui3/forms (N09 \u00b7 PLL VCO, PAM6 FIR, HexAddress & ArrayField)",
  },
  {
    id: 'atlas-08',
    dir: 'atlas-08-engineering-patterns',
    out: 'Atlas-Gui3-Patterns.html',
    previewOut: 'Atlas-Gui3-Patterns.html',
    route: 'atlases/patterns/',
    pkg: 'gui3-patterns',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Patterns \u2014 @gui3/patterns (N12 \u00b7 8 Engineering Workflow Shells)",
  },
  {
    id: 'atlas-09',
    dir: 'atlas-09-tokens-and-1150-themes',
    out: 'Atlas-Gui3-Tokens.html',
    previewOut: 'Atlas-Gui3-Tokens.html',
    route: 'atlases/tokens/',
    pkg: 'gui3-tokens',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Tokens \u2014 @gui3/tokens (8 Official 1.150.0 Themes & 36 Size Tokens)",
  },
  {
    id: 'atlas-10',
    dir: 'atlas-10-ux-core-and-mechanics',
    out: 'Atlas-Gui3-UX-Core.html',
    previewOut: 'Atlas-Gui3-UX-Core.html',
    route: 'atlases/ux-core/',
    pkg: 'gui3-ux-core',
    css: combinedBaseCss,
    title: "Atlas-Gui3-UX-Core \u2014 @gui3/ux-core (583 Behaviors, 919 Mechanics & IME 229)",
  },
  {
    id: 'atlas-11',
    dir: 'atlas-11-package-graph-and-dag',
    out: 'Atlas-Gui3-Graph.html',
    previewOut: 'Atlas-Gui3-Graph.html',
    route: 'atlases/graph/',
    pkg: 'gui3-graph',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Graph \u2014 @gui3/graph (23-Package Wave 0..5 DAG & SHA-256 Catalog)",
  },
  {
    id: 'atlas-12',
    dir: 'atlas-12-dual-host-bridge-and-reviewer',
    out: 'Atlas-Gui3-Host-Bridge.html',
    previewOut: 'Atlas-Gui3-Host-Bridge.html',
    route: 'atlases/host-bridge/',
    pkg: 'gui3-host-bridge',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Host-Bridge \u2014 @gui3/host-bridge & @gui3/workbench Dual-Host IPC",
  },
  {
    id: 'atlas-15',
    dir: 'atlas-15-workbench-reviewer',
    out: 'Atlas-Gui3-Workbench-Reviewer.html',
    previewOut: 'Atlas-Gui3-Workbench-Reviewer.html',
    route: 'atlases/reviewer/',
    pkg: 'gui3-workbench-reviewer',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Workbench-Reviewer \u2014 @gui3/workbench-reviewer Geometry & 66 Guides",
  },
  {
    id: 'atlas-16',
    dir: 'atlas-16-qa-and-lint',
    out: 'Atlas-Gui3-QA-and-Lint.html',
    previewOut: 'Atlas-Gui3-QA-and-Lint.html',
    route: 'atlases/qa-lint/',
    pkg: 'gui3-qa',
    css: combinedBaseCss,
    title: "Atlas-Gui3-QA-and-Lint \u2014 @gui3/qa & @gui3/lint Live AST Linter & Two-Engine Matrix",
  },
  {
    id: 'atlas-13',
    dir: 'atlas-13-governance-qa-and-laws',
    out: 'Atlas-Gui3-Governance-and-Laws.html',
    previewOut: 'Atlas-Gui3-Governance-and-Laws.html',
    route: 'atlases/governance-qa/',
    pkg: 'gui3-design-governance',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Governance-and-Laws \u2014 @gui3/design-governance & 10 GUI3-LAWs",
  },
  {
    id: 'atlas-17',
    dir: 'atlas-17-rtl-waveform-studio',
    out: 'Atlas-Gui3-RTL-Waveform-Studio.html',
    previewOut: 'Atlas-Gui3-RTL-Waveform-Studio.html',
    route: 'atlases/rtl-waveforms/',
    pkg: 'gui3-charts',
    css: combinedBaseCss,
    title: "Atlas-Gui3-RTL-Waveform-Studio \u2014 Multi-Lane AXI5/PAM6 Timing & STA Cursors",
  },
  {
    id: 'atlas-18',
    dir: 'atlas-18-serdes-eye-analyzer',
    out: 'Atlas-Gui3-SERDES-Eye-Analyzer.html',
    previewOut: 'Atlas-Gui3-SERDES-Eye-Analyzer.html',
    route: 'atlases/serdes-eye/',
    pkg: 'gui3-charts',
    css: combinedBaseCss,
    title: "Atlas-Gui3-SERDES-Eye-Analyzer \u2014 448G PAM6 / 224G PAM4 Eye & BER Bathtub",
  },
  {
    id: 'atlas-19',
    dir: 'atlas-19-inside-pages',
    out: 'Atlas-Gui3-Inside-Pages.html',
    previewOut: 'Atlas-Gui3-Inside-Pages.html',
    route: 'atlases/inside-pages/',
    pkg: 'gui3-standards',
    css: combinedBaseCss,
    title: "Atlas-Gui3-Inside-Pages \u2014 Desktop Inside-Page Conventions",
  }
];

const fontFaceCss = `@font-face{font-family:"AtlasCustomIcons";font-display:block;src:url("data:font/woff2;base64,${woff2B64}") format("woff2");font-weight:normal;font-style:normal;}@font-face{font-family:"codicon";font-display:block;src:url("data:font/woff2;base64,${woff2B64}") format("woff2");font-weight:normal;font-style:normal;}`;

for (const t of targets) {
  const entry = path.join(atlasesRoot, 'apps', t.dir, 'src/main.tsx');
  const res = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    minify: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    loader: { '.css': 'empty' },
    nodePaths: ['/opt/react-compiler/node_modules'],
    define: { 'process.env.NODE_ENV': '"production"' },
  });

  const jsCode = res.outputFiles[0].text
    .replaceAll('</script', '<\\/script')
    .replaceAll('--vscode-', '--gui3-wb-');

  const contentIndexJson = JSON.stringify([
    { id: t.id, kind: 'package', pkg: t.pkg, title: t.title, href: t.route },
  ]);

  const html = `<!doctype html>
<html lang="en" data-gui3-theme="dark-2026">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${t.title}</title>
<style id="gui3-embedded-woff2">${fontFaceCss}</style>
<style id="gui3-wb1150-styles">${t.css.replaceAll('</style', '<\\/style')}</style>
</head>
<body style="margin:0;padding:0;overflow:hidden">
<div id="gui3-workbench" class="gui3-root g3af-frame" data-route="${t.route}" data-gui3-atlas="${t.id}" data-gui3-version="0.15.0" data-gui3-host-baseline="1.150.0">Loading ${t.title}…</div>
<script id="gui3-content-index" type="application/json">${contentIndexJson}</script>
<script>${jsCode}</script>
</body>
</html>
`;

  fs.writeFileSync(path.join(distDir, t.out), html, 'utf8');
  if (outPreviewDir) {
    fs.writeFileSync(path.join(outPreviewDir, t.previewOut), html, 'utf8');
  }
}
console.log(`Built ${targets.length} separated Atlas-Gui3-*.html demos!`);
