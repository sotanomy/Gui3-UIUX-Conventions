import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/opt/react-compiler/package.json');
const esbuild = require('esbuild');
const React = require('react');
const ReactDOMServer = require('react-dom/server');

const projectRoot = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/intermediate/gui3-v0120-icons-atlas-react-vite'
);
const htmlOut = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/output/gui3-v0120-icons-atlas-preview.html'
);

// Compile verification harness module in-memory
const verifyEntry = `
  import App from './src/App';
  import { FixturesLabView } from './src/components/FixturesLabView';
  import { QuickOpenPalette } from './src/components/QuickOpenPalette';
  import { ICONS_1300, ICON_CONTAINERS_75, ICON_FAMILIES, ICON_GROUPS, GLYPH_BY_SLUG, matchesGlyphQuery } from './src/data/icons1300Data';
  import { GUI3_ICON_FIXTURES_10, PRODUCT_ICON_CHROME_SLOTS, GUI3_MODULAR_ATLAS_SUITE_V0120 } from './src/data/iconTemplates10Data';
  import { VSCODE_THEMES } from './src/tokens/vscodeTokens';
  export {
    App,
    FixturesLabView,
    QuickOpenPalette,
    ICONS_1300,
    ICON_CONTAINERS_75,
    ICON_FAMILIES,
    ICON_GROUPS,
    GLYPH_BY_SLUG,
    matchesGlyphQuery,
    GUI3_ICON_FIXTURES_10,
    PRODUCT_ICON_CHROME_SLOTS,
    GUI3_MODULAR_ATLAS_SUITE_V0120,
    VSCODE_THEMES,
  };
`;

const compiled = await esbuild.build({
  stdin: {
    contents: verifyEntry,
    resolveDir: projectRoot,
    sourcefile: 'verify-entry.tsx',
    loader: 'tsx',
  },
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

const {
  App,
  FixturesLabView,
  QuickOpenPalette,
  ICONS_1300,
  ICON_CONTAINERS_75,
  ICON_FAMILIES,
  ICON_GROUPS,
  GLYPH_BY_SLUG,
  matchesGlyphQuery,
  GUI3_ICON_FIXTURES_10,
  PRODUCT_ICON_CHROME_SLOTS,
  GUI3_MODULAR_ATLAS_SUITE_V0120,
  VSCODE_THEMES,
} = mod.exports;

// Gate 1: 1,300 Glyphs, Tiers, Chip-64, Families, Groups & Aliases
assert.equal(ICONS_1300.length, 1300, 'Must contain all 1,300 canonical glyphs');
const ossCount = ICONS_1300.filter((g) => g.tier === 'commercial-oss').length;
const marvellCount = ICONS_1300.filter((g) => g.tier === 'internal-marvell').length;
const chip64Count = ICONS_1300.filter((g) => g.isChip64).length;
assert.equal(ossCount, 1228, 'Must contain 1,228 commercial-oss glyphs');
assert.equal(marvellCount, 72, 'Must contain 72 internal-marvell glyphs');
assert.equal(chip64Count, 64, 'Must contain 64 chip-development MIT glyphs (0xF6D0-0xF70F)');
assert.equal(ICON_FAMILIES.length, 35, 'Must contain 35 icon families');
assert.equal(ICON_GROUPS.length, 32, 'Must contain 32 semantic groups');
assert.ok(GLYPH_BY_SLUG.size >= 2311, `Expected >=2,311 unique slug/alias selectors, got ${GLYPH_BY_SLUG.size}`);

// Gate 2: 75 Collections & Search Matching
assert.equal(ICON_CONTAINERS_75.length, 75, 'Must contain all 75 IconContainer collections');
assert.equal(ICON_CONTAINERS_75[0].glyphIds.length, 1300, 'Master all-glyphs collection must link 1,300 glyphs');
assert.ok(matchesGlyphQuery(GLYPH_BY_SLUG.get('register-database'), '0xf6d0'), 'Hex codepoint search must match');
assert.ok(matchesGlyphQuery(GLYPH_BY_SLUG.get('eye-pam6'), 'pam6'), 'Silicon PAM6 search must match');

// Gate 3: 10 Fixtures (40 States, 39 Parts), 12 Product-Icon Chrome Slots & 6-Atlas Suite
assert.equal(GUI3_ICON_FIXTURES_10.length, 10, 'Must contain all 10 GUI3 & Silicon fixtures');
const totalStates = GUI3_ICON_FIXTURES_10.reduce((acc, f) => acc + f.states.length, 0);
const totalParts = GUI3_ICON_FIXTURES_10.reduce((acc, f) => acc + f.parts.length, 0);
assert.equal(totalStates, 40, 'Must contain all 40 authored fixture states');
assert.equal(totalParts, 39, 'Must contain all 39 authored fixture parts');
assert.equal(PRODUCT_ICON_CHROME_SLOTS.length, 12, 'Must contain 12 @gui3/product-icons chrome slots');
assert.equal(GUI3_MODULAR_ATLAS_SUITE_V0120.length, 6, 'Must list 6 modular v0.12.0 Domain Atlases');

// Gate 4: 8 Official VS Code 1.150.0 Themes
assert.equal(Object.keys(VSCODE_THEMES).length, 8, 'Must include all 8 VS Code 1.150.0 color themes');

// Gate 5: React 18 SSR Render of App, FixturesLabView & Open QuickOpenPalette
const appHtml = ReactDOMServer.renderToString(React.createElement(App));
assert.ok(appHtml.includes('GUI3 Icons Atlas v0.12.0'), 'SSR must render Title Bar');
assert.ok(appHtml.includes('Ctrl+K'), 'SSR must render Ctrl+K Command Center trigger');
assert.ok(appHtml.includes('EXPLORER · 75 COLLECTIONS'), 'SSR must render Collapsible 75-Collection Explorer');
assert.ok(appHtml.includes('16×16 Grid · 1200 UPM'), 'SSR must render 16x16 UPM Pixel-Grid Inspector');

const fixturesHtml = ReactDOMServer.renderToString(
  React.createElement(FixturesLabView, {
    activeGlyph: ICONS_1300[1236],
    onSelectGlyphBySlug: () => {},
    focusedFixtureSlug: null,
    onFocusFixtureSlug: () => {},
  })
);
assert.ok(fixturesHtml.includes('SystemRDL CSR DB'), 'Fixtures SSR must render CSR RegDB specimen');
assert.ok(fixturesHtml.includes('OIF 448G PAM6'), 'Fixtures SSR must render Marvell oDSP PAM6 specimen');

const paletteHtml = ReactDOMServer.renderToString(
  React.createElement(QuickOpenPalette, {
    open: true,
    query: 'register',
    onQueryChange: () => {},
    onClose: () => {},
    onSelectGlyph: () => {},
    onSelectCollection: () => {},
    onSelectFixture: () => {},
    onSwitchTab: () => {},
    onChangeTheme: () => {},
    onToggleBottomPanel: () => {},
    onToggleUiStyle: () => {},
  })
);
assert.ok(paletteHtml.includes('register-database'), 'QuickOpen SSR must match register-database');

// Gate 6: Standalone HTML Bundle Audit (Sub-1 MiB, Embedded WOFF2, Ctrl+K Capture Listener, Zero External Fonts)
const htmlText = fs.readFileSync(htmlOut, 'utf8');
const htmlBytes = Buffer.byteLength(htmlText, 'utf8');
assert.ok(htmlBytes < 1048576, `HTML bundle must be < 1 MiB, got ${htmlBytes}`);
assert.ok(htmlText.includes('data:font/woff2;base64,'), 'HTML bundle must embed custom-icons.woff2 inline');
assert.ok(!htmlText.includes('cdn.jsdelivr.net') && !htmlText.includes('unpkg.com'), 'Zero-CDN sovereignty check');

console.log(
  JSON.stringify(
    {
      status: 'ALL_6_GATES_PASSED',
      glyphs: ICONS_1300.length,
      tiers: { commercialOss: ossCount, internalMarvell: marvellCount, chip64Mit: chip64Count },
      uniqueSelectors: GLYPH_BY_SLUG.size,
      collections: ICON_CONTAINERS_75.length,
      fixtures: GUI3_ICON_FIXTURES_10.length,
      fixtureStates: totalStates,
      fixtureParts: totalParts,
      themes1150: Object.keys(VSCODE_THEMES).length,
      standaloneHtmlBytes: htmlBytes,
    },
    null,
    2
  )
);
