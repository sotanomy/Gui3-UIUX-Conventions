import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolveWorkspace } from '../../packages/gui3-gallery/workbench/resolve-workspace.mjs';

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

// The Workbench Base atlas's IDE layout (`?layout=ide&view=nested`) mounts the shipped @gui3/containers
// NestedActivityBar. Its stylesheet and the @gui3/tokens roles it reads are scoped to `.gui3-ide-nested`, so
// they reach only that view, and every host color resolves through the workbench theme's `--gui3-wb-*` roles.
// tokens.css is generated (not committed), as the gallery build does.
if (!fs.existsSync(path.join(repoRoot, 'packages/gui3-tokens/dist/tokens.css'))) {
  execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: path.join(repoRoot, 'packages/gui3-tokens'), stdio: 'ignore' });
}
const scopeToIdeNested = (css) => css.replaceAll('.gui3-root', '.gui3-ide-nested');
const ideNestedCss = scopeToIdeNested(
  [
    path.join(repoRoot, 'packages/gui3-tokens/dist/tokens.css'),
    path.join(repoRoot, 'packages/gui3-containers/src/styles.css'),
  ]
    .map((file) => fs.readFileSync(file, 'utf8'))
    .join('\n')
);
// `@gui3/*` imports bundle from this checkout's package source.
const workspaceSource = {
  name: 'gui3-workspace-source',
  setup(b) {
    b.onResolve({ filter: /^@gui3\// }, (args) => {
      const hit = resolveWorkspace(args.path);
      return hit ? { path: hit } : { errors: [{ text: `no workspace source for ${args.path}` }] };
    });
  },
};

// atlases/catalog.json is the one list of atlases: number, name, route, file and package.
const catalog = JSON.parse(fs.readFileSync(path.join(atlasesRoot, 'catalog.json'), 'utf8'));
const targets = catalog.atlases.map((a) => ({
  id: a.id,
  dir: a.dir,
  out: a.file,
  previewOut: a.slug ? a.file : 'Atlas-Gui3-Suite-Directory.html',
  route: a.slug ? `atlases/${a.slug}/` : '',
  pkg: a.package.replace('@gui3/', 'gui3-'),
  css:
    a.id === 'atlas-01'
      ? `${combinedBaseCss}\n${atlas01Css}`
      : a.id === 'atlas-00-shell'
        ? `${combinedBaseCss}\n${ideNestedCss}`
        : combinedBaseCss,
  title: `${a.title} \u00b7 GUI3 v${catalog.suiteVersion}`,
}));

const fontFaceCss = `@font-face{font-family:"AtlasCustomIcons";font-display:block;src:url("data:font/woff2;base64,${woff2B64}") format("woff2");font-weight:normal;font-style:normal;}@font-face{font-family:"codicon";font-display:block;src:url("data:font/woff2;base64,${woff2B64}") format("woff2");font-weight:normal;font-style:normal;}`;

// GUI3_ATLAS_ONLY=atlas-07,atlas-19 builds just those atlases (handy while editing one).
const only = (process.env.GUI3_ATLAS_ONLY || '').split(',').filter(Boolean);
const selected = only.length ? targets.filter((t) => only.includes(t.id)) : targets;
for (const t of selected) {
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
    plugins: [workspaceSource],
    nodePaths: ['/opt/react-compiler/node_modules'],
    define: { 'process.env.NODE_ENV': '"production"' },
  });

  const jsCode = res.outputFiles[0].text
    .replaceAll('</script', '<\\/script');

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
<div id="gui3-workbench" class="gui3-root g3af-frame" data-route="${t.route}" data-gui3-atlas="${t.id}" data-gui3-version="${catalog.suiteVersion}" data-gui3-host-baseline="1.152.0" data-vscode-rich-core="1.152.0" data-shell-architecture="native-dom-chrome+react-editor-page">Loading ${t.title}…</div>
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
console.log(`Built ${selected.length} separated Atlas-Gui3-*.html demos!`);
