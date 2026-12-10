import { build } from 'esbuild';
import { publishPackageReview } from './host-package-review.mjs';
import { readFileSync as read, writeFileSync, mkdirSync, copyFileSync, cpSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const req = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../', import.meta.url));
const entries = JSON.parse(
  read(req.resolve('@gui3/ux-core/registry'), 'utf8')
).entries;
const { entries: catalog, groups } = await import('../src/catalog.js');
if (
  new Set(catalog.map((x) => x.id)).size !== entries.length ||
  entries.some((e) => !catalog.some((x) => x.id === e.name))
)
  throw Error('Atlas inventory differs from installed UX Core registry');
for (const e of catalog)
  if (
    !e.example ||
    !e.params ||
    !groups.some((g) => g.id === e.group) ||
    e.related.some((id) => !catalog.some((r) => r.id === id))
  )
    throw Error('Invalid catalog entry ' + e.id);
const references = JSON.parse(
  read(join(root, 'src/patterns/references.json'), 'utf8')
);
const { atlasPages } = await import('../src/atlasPages.js');
const appNames = new Set();
for (const item of references) {
  if (
    !item.app ||
    !item.family ||
    !item.pattern ||
    !item.use ||
    new URL(item.url).protocol !== 'https:' ||
    appNames.has(item.app)
  ) {
    throw Error('Invalid design reference: ' + item.app);
  }
  if (
    item.demo &&
    (!item.demo.label ||
      !(
        atlasPages.has(item.demo.route) ||
        catalog.some((entry) => entry.id === item.demo.route)
      ))
  ) {
    throw Error('Missing Atlas demo for ' + item.app);
  }
  appNames.add(item.app);
}
const packageRoot = dirname(req.resolve('@gui3/ux-core/package.json'));
const fileNames = {
  Icon: 'Icon.js',
  CommercialIcon: 'commercial-icons.js',
  toThemeIcon: 'Icon.js',
  fromThemeIcon: 'Icon.js',
  isIconName: 'Icon.js',
  iconNameById: 'Icon.js',
  createIconAdapter: 'Icon.js',
  BasePressable: 'BasePressable.js',
  Portal: 'Portal.js',
  createPortalHost: 'dom/portal.js',
  registerOverlay: 'dom/overlay.js',
  attachHoverIntent: 'dom/hover-intent.js',
  inSafeTriangle: 'dom/hover-intent.js',
  attachRovingFocus: 'dom/roving-focus.js',
};
const sources = Object.fromEntries(
  [...new Set(Object.values(fileNames))].map((file) => [
    file,
    read(join(packageRoot, 'src', file), 'utf8'),
  ])
);
const built = await build({
  plugins: [
    {
      name: 'public-source',
      setup(b) {
        b.onResolve({ filter: /^atlas:source$/ }, () => ({
          path: 'source',
          namespace: 'atlas',
        }));
        b.onLoad({ filter: /.*/, namespace: 'atlas' }, () => ({
          contents:
            'export const files=' +
            JSON.stringify(fileNames) +
            ';export const source=' +
            JSON.stringify(sources) +
            ';export const registry=' +
            JSON.stringify(entries) +
            ';',
          loader: 'js',
        }));
      },
    },
  ],
  absWorkingDir: root,
  entryPoints: ['src/App.jsx'],
  outdir: 'dist',
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'inline',
  charset: 'utf8',
});
const js = built.outputFiles.find((f) => f.path.endsWith('.js')).text,
  css = built.outputFiles.find((f) => f.path.endsWith('.css')).text;
const tokens = read(req.resolve('@gui3/tokens/tokens.css'), 'utf8');
const pkg = dirname(req.resolve('@gui3/ux-core/package.json')),
  tok = dirname(req.resolve('@gui3/tokens/package.json'));
const notices = [
  read(join(pkg, 'THIRD-PARTY-NOTICES.md'), 'utf8'),
  read(join(pkg, 'notices/ATLAS-NOTICES.md'), 'utf8'),
  read(join(pkg, 'notices/atlas-credits.tsv'), 'utf8'),
  read(join(pkg, 'notices/Codicons-CC-BY-4.0.txt'), 'utf8'),
  read(join(tok, 'licenses/GitHub-Light-Default-LICENSE.txt'), 'utf8'),
  read(join(tok, 'licenses/One-Dark-Pro-LICENSE.txt'), 'utf8'),
  read(join(dirname(req.resolve('react/package.json')), 'LICENSE'), 'utf8'),
].join('\n\n');
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Try every GUI3 UX Core interaction. Inspect live state, API contracts and React code."><title>UX Core Atlas · GUI3</title><style data-gui3-tokens>' +
  tokens +
  '</style><style data-atlas-style>' +
  css +
  '</style></head><body style="margin:0"><div id="app"></div><script>' +
  js.replace(/<\/script/gi, '<\\/script') +
  '</script><script type="text/plain" id="notices">' +
  notices.replace(/<\/script/gi, '<\\/script') +
  '</script></body></html>';
mkdirSync(join(root, 'dist'), { recursive: true });
const rootEntry = join(root, 'dist/index.html');
if (process.argv.includes('--preserve-v11-root')) {
  if (!existsSync(rootEntry)) throw new Error('The reviewed staging build needs the tracked v11 root entry.');
} else {
  writeFileSync(rootEntry, html);
}
// Serve the released runtime separately so HTML transforms cannot rewrite
// markup literals used by the second-document overlay scenario.
function writeHostedDemo(name, source = read(join(root, 'assets', name + '.html'), 'utf8'), wrapScript = script => script) {
  const start = source.indexOf('<script>');
  const end = source.indexOf('</script>', start);
  if (start < 0 || end <= start) throw Error('Missing runtime in ' + name);
  writeFileSync(join(root, 'dist', name + '.js'), wrapScript(source.slice(start + '<script>'.length, end)));
  const scriptTag = '<script src="./' + name + '.js"></script>';
  writeFileSync(join(root, 'dist', name + '.html'), source.slice(0, start) + scriptTag + source.slice(end + '</script>'.length));
}
writeHostedDemo('n06-scenario-atlas');
writeHostedDemo('capture-review');
writeHostedDemo('n07-container-atlas');
writeHostedDemo('gui3-atlas-framework', read(join(root, 'gui3-atlas-framework/demo/gui3-atlas-framework.html'), 'utf8'));
const casebook = join(root, 'gui3-atlas-framework/casebook');
const publishedCasebook = join(root, 'dist/atlas-casebook');
mkdirSync(publishedCasebook, { recursive: true });
for (const file of ['index.html', 'registry.json', 'AUTHORING.md']) {
  copyFileSync(join(casebook, file), join(publishedCasebook, file));
}
cpSync(join(casebook, 'pages'), join(publishedCasebook, 'pages'), { recursive: true });
copyFileSync(join(root, 'vendor/gui3-atlas-framework-0.1.0-alpha.1.tgz'),
  join(root, 'dist/gui3-atlas-framework-0.1.0-alpha.1.tgz'));
publishPackageReview(root, writeHostedDemo);
for (const file of ["charts.registry.json", "charts.registry.schema.json", "charts.registry-0.1.0.json", "charts.registry.schema-0.1.0.json", "n11-integration-evidence.json"]) {
  copyFileSync(join(root, "assets", file), join(root, "dist", file));
}
const containerPackage = 'gui3-containers-0.1.0-alpha.3.tgz';
copyFileSync(join(root, 'vendor', containerPackage), join(root, 'dist', containerPackage));
console.log(
  catalog.length +
    ' registry entries · ' +
    Buffer.byteLength(html) +
    ' bytes · dist/index.html'
);
