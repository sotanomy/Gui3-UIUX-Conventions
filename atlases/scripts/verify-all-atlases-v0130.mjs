import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/opt/react-compiler/package.json');
const esbuild = require('esbuild');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const suiteRoot = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/intermediate/gui3-v0.13.0-whole-repo-enhancement'
);
const distDir = path.join(suiteRoot, 'dist');

// Gate 1: Verify multi-topology Cross-Atlas URL resolution across /, /atlases/icons/, /atlases/, and flat dist/
const navRes = await esbuild.build({
  entryPoints: [path.join(suiteRoot, 'packages/gui3-atlas-framework-core/atlasNavigation.tsx')],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
  target: ['node20'],
  jsx: 'automatic',
  nodePaths: ['/opt/react-compiler/node_modules'],
  external: ['react', 'react-dom'],
});
const navMod = { exports: {} };
new Function('require', 'module', 'exports', navRes.outputFiles[0].text)(
  require,
  navMod,
  navMod.exports
);
const { resolveAtlasHref } = navMod.exports;

assert.equal(resolveAtlasHref('atlas-01', 'dark-2026', undefined, '/Gui3-UIUX-Conventions/'), './atlases/icons/');
assert.equal(resolveAtlasHref('atlas-00', 'dark-2026', undefined, '/Gui3-UIUX-Conventions/atlases/icons/'), '../../');
assert.equal(resolveAtlasHref('atlas-02', 'light-2026', undefined, '/Gui3-UIUX-Conventions/atlases/icons/'), '../table/?theme=light-2026');
assert.equal(resolveAtlasHref('atlas-03', 'dark-2026', undefined, '/Gui3-UIUX-Conventions/atlases/index.html'), './ui-containers/');
assert.equal(resolveAtlasHref('atlas-04', 'dark-2026', undefined, '/dist/Atlas-01-Icons-and-Product-Icons.html'), './Atlas-04-Primitives-and-Forms.html');
console.log('[GATE 1 PASS] Multi-topology resolveAtlasHref() verified across /, /atlases/<slug>/, /atlases/, and flat dist/!');

// Gate 2: React 18 SSR + Zero-CDN + GUI3-LAW-001 + Sub-1 MiB across all 7 Atlases
const checks = [
  {
    id: 'atlas-00',
    dir: 'atlas-00-suite-portal',
    html: 'index.html',
    siteRel: 'index.html',
    mustContain: ['GUI3 v0.13.0', 'Launch Live Atlas', 'v0.13.0 SUITE:', '/legacy-workbench/'],
  },
  {
    id: 'atlas-01',
    dir: 'atlas-01-icons-and-product-icons',
    html: 'Atlas-01-Icons-and-Product-Icons.html',
    siteRel: 'atlases/icons/index.html',
    mustContain: ['GUI3 Icons Atlas v0.13.0', 'v0.13.0 SUITE:', '1,300'],
  },
  {
    id: 'atlas-02',
    dir: 'atlas-02-table-and-csr-regmap',
    html: 'Atlas-02-Table-and-CSR-RegMap.html',
    siteRel: 'atlases/table/index.html',
    mustContain: ['v0.13.0', 'v0.13.0 SUITE:', 'CSR'],
  },
  {
    id: 'atlas-03',
    dir: 'atlas-03-ui-containers-727-and-workbench',
    html: 'Atlas-03-UI-Containers-727-and-Workbench.html',
    siteRel: 'atlases/ui-containers/index.html',
    mustContain: ['727', '29', 'v0.13.0', 'v0.13.0 SUITE:'],
  },
  {
    id: 'atlas-04',
    dir: 'atlas-04-primitives-and-forms',
    html: 'Atlas-04-Primitives-and-Forms.html',
    siteRel: 'atlases/primitives-forms/index.html',
    mustContain: ['v0.13.0', 'v0.13.0 SUITE:', 'PLL'],
  },
  {
    id: 'atlas-05',
    dir: 'atlas-05-charts-and-telemetry',
    html: 'Atlas-05-Charts-and-Telemetry.html',
    siteRel: 'atlases/charts/index.html',
    mustContain: ['v0.13.0', 'v0.13.0 SUITE:', '50,000'],
  },
  {
    id: 'atlas-06',
    dir: 'atlas-06-tree-patterns-graph-governance',
    html: 'Atlas-06-Tree-Patterns-Graph-and-Governance.html',
    siteRel: 'atlases/tree-patterns-graph/index.html',
    mustContain: ['v0.13.0', 'v0.13.0 SUITE:', '10,000'],
  },
];

const receiptItems = [];

for (const chk of checks) {
  const appPath = path.join(suiteRoot, 'atlases', chk.dir, 'src/App.tsx');
  const ssrBuild = await esbuild.build({
    entryPoints: [appPath],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    target: ['node20'],
    jsx: 'automatic',
    nodePaths: ['/opt/react-compiler/node_modules'],
    external: ['react', 'react-dom'],
    loader: { '.css': 'empty' },
  });

  const mod = { exports: {} };
  new Function('require', 'module', 'exports', ssrBuild.outputFiles[0].text)(
    require,
    mod,
    mod.exports
  );
  const App = mod.exports.default;
  const ssrHtml = ReactDOMServer.renderToString(React.createElement(App));
  assert.ok(ssrHtml.length > 4000, `${chk.id} SSR output unexpectedly short (${ssrHtml.length})`);
  for (const tok of chk.mustContain) {
    assert.ok(ssrHtml.includes(tok), `${chk.id} SSR missing expected token: ${tok}`);
  }

  const builtFile = path.join(distDir, chk.html);
  const siteFile = path.join(suiteRoot, 'repo-overlay/site', chk.siteRel);
  assert.ok(fs.existsSync(builtFile), `Missing dist/${chk.html}`);
  assert.ok(fs.existsSync(siteFile), `Missing repo-overlay/site/${chk.siteRel}`);

  const rawHtml = fs.readFileSync(builtFile, 'utf8');
  const byteSize = Buffer.byteLength(rawHtml, 'utf8');
  assert.ok(byteSize < 1048576, `${chk.html} >= 1 MiB (${byteSize} B)`);

  // GUI3-LAW-001 assertions
  assert.ok(
    rawHtml.includes('id="gui3-workbench" class="gui3-root g3af-frame"'),
    `${chk.html} missing GUI3-LAW-001 #gui3-workbench.gui3-root.g3af-frame`
  );
  assert.ok(
    rawHtml.includes('id="gui3-content-index"'),
    `${chk.html} missing GUI3-LAW-001 #gui3-content-index`
  );
  assert.ok(
    rawHtml.includes('data:font/woff2;base64,'),
    `${chk.html} missing embedded custom-icons.woff2`
  );
  // Zero external script/link/img CDN tags
  assert.ok(
    !/<(?:script|link|img)\b[^>]+(?:src|href)=["']https?:\/\//i.test(rawHtml),
    `${chk.html} contains external CDN tag`
  );
  // GUI3-LAW-009: Zero --vscode- CSS variable leaks in built HTML
  assert.ok(!rawHtml.includes('--vscode-'), `${chk.html} leaked --vscode- CSS variable`);
  // Zero stale v0.12.0-rc1 titles
  assert.ok(!rawHtml.includes('v0.12.0-rc1'), `${chk.html} still contains stale v0.12.0-rc1`);

  const sha256 = crypto.createHash('sha256').update(rawHtml, 'utf8').digest('hex');
  receiptItems.push({
    id: chk.id,
    distFile: `dist/${chk.html}`,
    pagesSiteFile: `site/${chk.siteRel}`,
    bytes: byteSize,
    sha256,
    ssrChars: ssrHtml.length,
    law001Frame: true,
    zeroCdn: true,
    crossAtlasBar: true,
  });
  console.log(`[GATE 2 PASS] ${chk.id.padEnd(10)} SSR=${ssrHtml.length} chars | ${byteSize} B | GUI3-LAW-001=PASS | 0-CDN=PASS`);
}

const receipt = {
  schema: 'gui3/v0.13.0-whole-repo-verification-receipt/v1',
  version: '0.13.0',
  vscodeCoreBaseline: '1.150.0',
  verifiedAt: new Date().toISOString(),
  atlasesVerified: receiptItems.length,
  allSub1MiB: true,
  allZeroCdn: true,
  allGui3Law001Compliant: true,
  multiTopologyRouterVerified: true,
  items: receiptItems,
};

fs.writeFileSync(
  path.join(suiteRoot, 'gui3_v0130_whole_repo_verification_receipt.json'),
  JSON.stringify(receipt, null, 2) + '\n',
  'utf8'
);
console.log('[ALL 7 V0.13.0 ATLASES PASSED SSR + GUI3-LAW-001 + ZERO-CDN + SUB-1MIB VERIFICATION]');
