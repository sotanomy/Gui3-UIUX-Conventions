// v0.9.0 hold graduations, each with positive tests and GOV-COV-001 deliberate-fault tests.
//   1. N12 @gui3/patterns MasterDetail H-1..H-3 (+ ID 0, Escape focus return) and the offline flagship page
//   2. Charts F-1c isolated-sample markers in the SVG and Canvas renderers (offline ECharts bridge)
//   3. F-03-006 coverage replay bound to frozen catalog v1.1.0 (a39a7a65), not archived v1.0.0 (0631330d)
// A fault fixture reintroduces the original bug in a throw-away copy of the source; the SAME checker must then fail.
// Real Chromium and Firefox run every browser behaviour with all non-file network requests aborted.
import test, { after, before, describe } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium, firefox } from 'playwright';
import { buildMasterDetailFlagship, gui3SourcePlugin } from '../../packages/gui3-patterns/flagship/build.mjs';
import { FROZEN, isAncestor, verifyCoverageReplay } from '../../tools/conformance/coverage-replay.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const patternsDir = join(root, 'packages', 'gui3-patterns');
const bridgeFile = join(root, 'packages', 'gui3-echarts-offline-bridge', 'index.js');
const work = mkdtempSync(join(tmpdir(), 'gui3-holds-'));
const read = file => readFileSync(file, 'utf8');
const ENGINES = [['chromium', chromium], ['firefox', firefox]];

// ---------------------------------------------------------------- bundling helpers
const CSS = ['tokens/tokens', 'primitives/styles', 'containers/styles', 'tree/styles', 'forms/styles', 'table/styles', 'charts/styles', 'patterns/styles'].map(p => `import '@gui3/${p}.css';`).join('\n');

async function bundlePage(name, entrySource, { echarts = bridgeFile, dir = join(work, name) } = {}) {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'entry.tsx'), entrySource);
  const result = await build({
    entryPoints: [join(dir, 'entry.tsx')], bundle: true, write: false, outdir: join(dir, 'out'), format: 'iife', target: 'es2022',
    jsx: 'automatic', loader: { '.css': 'css' }, define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [gui3SourcePlugin(join(root, 'packages'), { echarts })], nodePaths: [join(root, 'node_modules')], logLevel: 'silent',
  });
  const out = ext => result.outputFiles.find(f => f.path.endsWith(ext))?.text ?? '';
  const file = join(dir, 'index.html');
  writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>html,body{margin:0}${out('.css')}</style></head><body><div id="root"></div><script>${out('.js').replace(/<\/script/gi, '<\\/script')}</script></body></html>`);
  return pathToFileURL(file).href;
}

/** Copy of a source tree with named files rewritten; every patch must change its file (no silent no-op fault). */
function faultCopy(name, files, patches = {}) {
  const dir = join(work, name);
  for (const file of files) {
    const target = join(dir, file);
    mkdirSync(join(target, '..'), { recursive: true });
    let text = read(join(patternsDir, file));
    for (const [from, to] of patches[file] ?? []) {
      assert.ok(text.includes(from), `fault pattern not found in ${file}: ${from}`);
      text = text.replace(from, to);
    }
    writeFileSync(target, text);
  }
  return dir;
}

// ---------------------------------------------------------------- browsers
const browsers = {};
before(async () => { for (const [name, type] of ENGINES) browsers[name] = await type.launch(); });
after(async () => { for (const b of Object.values(browsers)) await b?.close(); rmSync(work, { recursive: true, force: true }); });

async function newPage(engine, { width = 1500, height = 800 } = {}) {
  const context = await browsers[engine].newContext({ viewport: { width, height } });
  const blocked = [];
  const errors = [];
  await context.route('**/*', route => {
    const url = route.request().url();
    if (/^(file|data|blob|about):/.test(url)) return route.continue();
    blocked.push(url);
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  return { page, blocked, errors, close: () => context.close() };
}
const withPage = async (engine, fn, size) => {
  const session = await newPage(engine, size);
  try { return await fn(session.page, session); } finally { await session.close(); }
};

// ================================================================ 2. Charts F-1c
const chartEntry = `
import { createRoot } from 'react-dom/client';
import * as echarts from 'echarts';
${CSS}
import { LineChart } from '@gui3/charts';
const q = new URLSearchParams(location.search);
const n = Number(q.get('n') || 0);
let values;
switch (q.get('case')) {
  case 'repro': values = [0, 2, 4, null, 3, null]; break;
  case 'edges': values = [0, null, 1.5, 3, null, 2, null, 0]; break; // leading zero, interior, terminal zero
  default: {
    values = Array.from({ length: n }, (_, i) => Math.sin(i / 9));
    const step = Math.max(40, Math.floor(n / 12));
    for (let k = step; k < n - step; k += step) { values[k - 1] = null; values[k] = k === step ? 0 : 2 + Math.cos(k); values[k + 1] = null; }
    values[0] = 0; values[1] = null; values[n - 2] = null; values[n - 1] = 1.5;
  }
}
const x = values.map((_, i) => i);
window.__x = x; window.__values = values;
window.__expected = values.flatMap((v, i) => (v !== null && (i === 0 || values[i - 1] === null) && (i === values.length - 1 || values[i + 1] === null) ? [i] : []));
window.__instance = () => echarts.getInstanceByDom(document.querySelector('[_echarts_instance_]'));
createRoot(document.getElementById('root')).render(<main className="gui3-root" data-gui3-theme="light" style={{ width: 640 }}>
  <LineChart title="Rail trace" x={x} series={[{ id: 'vdd', label: 'VDD_CORE', values }]} renderer={q.get('r')} showPoints={q.get('sp')} height={240} showToolbar={false} /></main>);
setTimeout(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = '1'; }), 350);
`;

/** The F-1c checker: every isolated valid sample must paint an explicit, visible marker. Throws when one is missing. */
async function checkIsolatedMarkers(page, url, { renderer, showPoints, mode, n = 0 }) {
  await page.goto(`${url}?r=${renderer}&sp=${showPoints}&case=${mode}&n=${n}`);
  await page.waitForSelector('html[data-ready]');
  const report = await page.evaluate(({ renderer }) => {
    const instance = window.__instance();
    const rows = window.__expected.map(i => {
      const [px, py] = instance.convertToPixel('grid', [window.__x[i], window.__values[i]]);
      if (renderer === 'svg') {
        const el = document.querySelector(`svg [data-data-index="${i}"][data-isolated="true"]`);
        if (!el) return { i, painted: false, why: 'no isolated marker element' };
        const box = el.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return { i, painted: hit === el, why: hit === el ? '' : 'marker is clipped or covered' };
      }
      const canvas = document.querySelector('canvas[data-zr-dom-id="zr_0"]');
      const scale = canvas.width / canvas.getBoundingClientRect().width;
      const ctx = canvas.getContext('2d');
      const bg = ctx.getImageData(1, 1, 1, 1).data;
      let ink = 0;
      for (let k = 0; k < 8; k++) { // pixels on the marker ring (radius 3 CSS px) that differ from the canvas background
        const a = (k / 8) * Math.PI * 2;
        const p = ctx.getImageData(Math.round((px + Math.cos(a) * 3) * scale), Math.round((py + Math.sin(a) * 3) * scale), 1, 1).data;
        if (Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) > 150) ink++;
      }
      return { i, painted: ink >= 5, why: `ring ink ${ink}/8` };
    });
    return { rows, expected: window.__expected };
  }, { renderer });
  assert.ok(report.expected.length >= 1, 'fixture has isolated samples');
  const missing = report.rows.filter(r => !r.painted);
  assert.deepEqual(missing, [], `${renderer}/${showPoints}/${mode}: isolated samples without a visible marker`);
  return report.expected;
}

describe('Charts F-1c: isolated valid samples render explicit markers', () => {
  let url;
  const faults = {};
  before(async () => {
    url = await bundlePage('chart-ok', chartEntry);
    const bridge = read(bridgeFile);
    const variant = (name, from, to, occurrence = 0) => {
      let at = -1;
      for (let k = 0; k <= occurrence; k++) at = bridge.indexOf(from, at + 1);
      assert.ok(at >= 0, `bridge fault pattern #${occurrence} not found: ${from}`);
      const file = join(work, name + '.js');
      writeFileSync(file, bridge.slice(0, at) + to + bridge.slice(at + from.length));
      return bundlePage(name, chartEntry, { echarts: file });
    };
    const marker = 'if (!showAllSymbols && !isIsolated) continue;';
    // Canvas path is the first occurrence, SVG the second. Dropping `!isIsolated` is the pre-F-1c behaviour.
    faults.canvas = await variant('chart-fault-canvas', marker, 'if (!showAllSymbols) continue;', 0);
    faults.svg = await variant('chart-fault-svg', marker, 'if (!showAllSymbols) continue;', 1);
    faults.sampler = await variant('chart-fault-sampler', 'if (iso >= 0) {', 'if (false) {');
  });

  const CASES = [
    ['repro', 'never', 0], ['edges', 'never', 0], ['edges', 'always', 0], ['edges', 'auto', 0],
    ['wide', 'auto', 150], ['wide', 'never', 300], ['wide', 'never', 5000],
  ];
  for (const [engine] of ENGINES) {
    for (const renderer of ['canvas', 'svg']) {
      test(`${engine} ${renderer}: repro [0,2,4,null,3,null], leading/terminal zero, >96 auto and downsampled series`, async () => {
        await withPage(engine, async (page, session) => {
          for (const [mode, showPoints, n] of CASES) await checkIsolatedMarkers(page, url, { renderer, showPoints, mode, n });
          assert.deepEqual(session.blocked, [], 'no external requests');
          assert.deepEqual(session.errors, []);
        });
      });
    }
  }

  test('canvas instrumentation agrees with the pixels: data-gui3-isolated-markers equals the isolated sample count', async () => {
    await withPage('chromium', async page => {
      const expected = await checkIsolatedMarkers(page, url, { renderer: 'canvas', showPoints: 'never', mode: 'edges' });
      const attr = await page.getAttribute('canvas[data-zr-dom-id="zr_0"]', 'data-gui3-isolated-markers');
      assert.equal(Number(attr), expected.length);
      assert.equal(await page.getAttribute('canvas[data-zr-dom-id="zr_0"]', 'data-gui3-markers'), String(expected.length), 'showPoints=never paints only isolated markers');
    });
  });

  // GOV-COV-001: the same checker must fail on the reintroduced bug.
  test('fault: pre-F-1c canvas (isolated markers dropped when showPoints=never) fails the same checker in Chromium and Firefox', async () => {
    for (const [engine] of ENGINES) {
      await withPage(engine, async page => {
        await assert.rejects(checkIsolatedMarkers(page, faults.canvas, { renderer: 'canvas', showPoints: 'never', mode: 'repro' }), /isolated samples without a visible marker/);
        await assert.rejects(checkIsolatedMarkers(page, faults.canvas, { renderer: 'canvas', showPoints: 'auto', mode: 'wide', n: 150 }), /isolated samples without a visible marker/);
        await checkIsolatedMarkers(page, faults.canvas, { renderer: 'svg', showPoints: 'never', mode: 'repro' }); // the fault is canvas-only
      });
    }
  });
  test('fault: SVG renderer without isolated markers fails the same checker', async () => {
    await withPage('chromium', async page => {
      await assert.rejects(checkIsolatedMarkers(page, faults.svg, { renderer: 'svg', showPoints: 'never', mode: 'edges' }), /isolated samples without a visible marker/);
    });
  });
  test('fault: a downsampler that drops isolated samples fails the 5000-point case in both renderers', async () => {
    await withPage('chromium', async page => {
      for (const renderer of ['canvas', 'svg']) {
        await assert.rejects(checkIsolatedMarkers(page, faults.sampler, { renderer, showPoints: 'never', mode: 'wide', n: 5000 }), /isolated samples without a visible marker/);
      }
    });
  });
});

// ================================================================ 1. N12 MasterDetail
const consumerEntry = recipeEntry => `
import { createRoot } from 'react-dom/client';
${CSS}
import MasterDetail from '${recipeEntry}';
const q = new URLSearchParams(location.search);
createRoot(document.getElementById('root')).render(
  <main id="host" className="gui3-root" data-gui3-theme={q.get('theme') || 'dark'} data-gui3-density="compact" style={{ width: Number(q.get('w') || 1200), height: 640 }}><MasterDetail /></main>);
document.documentElement.dataset.ready = '1';
`;

const settle = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
async function openConsumer(page, url, { theme = 'dark', w = 1200 } = {}) {
  await page.goto(`${url}?theme=${theme}&w=${w}`);
  await page.waitForSelector('html[data-ready]');
  await page.waitForFunction(() => document.querySelector('.g3-table-scroll')?.clientHeight > 0 && document.querySelector('[role="tree"]'));
  await settle(page);
}
const state = page => page.evaluate(() => {
  const tree = document.querySelector('[role="tree"]');
  const grid = document.querySelector('.g3-table-scroll');
  return {
    layout: document.querySelector('.g3-md').dataset.layout, treeTop: tree.scrollTop, gridTop: grid.scrollTop, active: tree.getAttribute('aria-activedescendant') ?? '',
    heading: document.querySelector('.g3-md-detail .g3-md-heading strong')?.textContent ?? '', overflow: document.getElementById('host').scrollWidth - document.getElementById('host').clientWidth,
  };
});
async function wheelScroll(page, selector, dy) {
  const box = await page.locator(selector).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, dy);
  let last = -1;
  for (let k = 0; k < 20; k++) { // wait for smooth scrolling to finish
    const now = await page.evaluate(sel => document.querySelector(sel).scrollTop, selector);
    if (now === last && now > 0) break;
    last = now;
    await page.waitForTimeout(100);
  }
}
const setHostWidth = async (page, w) => { await page.evaluate(v => { document.getElementById('host').style.width = v + 'px'; }, w); await settle(page); };

// Each check is one contract clause. A fault fixture must fail exactly its own clause's checker.
const contract = {
  async id0(page, url) {
    await openConsumer(page, url);
    assert.match((await state(page)).heading, /^Subject ID 0 · SYS_CORE_CLK_CTRL$/, 'ID 0 is selected initially');
    assert.equal(await page.getAttribute('[role="treeitem"][data-node-id="0"]', 'aria-selected'), 'true');
    assert.equal(await page.getAttribute('[data-row-id="0"]', 'aria-selected'), 'true');
    await page.click('[data-row-id="5"] [data-master-trigger]');
    assert.match((await state(page)).heading, /Subject ID 5/);
    await page.focus('[role="tree"]');
    for (const key of ['Home', 'ArrowDown', 'ArrowDown']) await page.keyboard.press(key);
    assert.match((await state(page)).active, /-node-0$/, 'keyboard reaches tree node 0');
    await page.keyboard.press('Enter');
    assert.match((await state(page)).heading, /^Subject ID 0 · SYS_CORE_CLK_CTRL$/, 'ID 0 selected again from the tree, not treated as empty');
    assert.equal(await page.getAttribute('[role="treeitem"][data-node-id="0"]', 'aria-selected'), 'true');
    assert.equal(await page.getAttribute('[data-row-id="0"]', 'aria-selected'), 'true');
    assert.equal(await page.inputValue('#div-0'), '1', 'the inspector edits the register with ID 0');
  },
  async treeKeyboard(page, url) { // H-1
    await openConsumer(page, url);
    await page.focus('[role="tree"]');
    const seen = [(await state(page)).active];
    for (const key of ['ArrowDown', 'ArrowDown', 'End', 'Home', 'ArrowDown']) { await page.keyboard.press(key); seen.push((await state(page)).active); }
    assert.match(seen[2], /-node-2$/);
    assert.match(seen[3], /-node-9008$/, 'End reaches the last bank');
    assert.match(seen[4], /-node-9000$/, 'Home reaches the root');
    assert.match(seen[5], /-node-9001$/);
    assert.ok(new Set(seen).size >= 5, 'aria-activedescendant follows the keyboard: ' + seen.join(' '));
  },
  async scrollContinuity(page, url) { // H-2: tree expansion, tree scroll and grid scroll across 1440 / 960 / 320
    await openConsumer(page, url, { w: 1440 });
    await page.focus('[role="tree"]');
    await page.keyboard.type('dma'); // typeahead to the collapsed "DMA bank", then expand it with ArrowRight
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.getAttribute('[role="treeitem"][data-node-id="9004"]', 'aria-expanded'), 'true');
    await wheelScroll(page, '[role="tree"]', 90); // trusted wheel input, as a user scrolls
    await wheelScroll(page, '.g3-table-scroll', 130);
    const base = await state(page);
    assert.ok(base.treeTop > 0 && base.gridTop > 0, 'both master viewports are scrolled: ' + JSON.stringify(base));
    for (const [w, layout] of [[960, 'split'], [320, 'stacked'], [1440, 'split'], [719, 'stacked'], [1000, 'split'], [320, 'stacked'], [1440, 'split']]) {
      await setHostWidth(page, w);
      const now = await state(page);
      assert.equal(now.layout, layout, `layout at ${w}px`);
      assert.deepEqual([now.treeTop, now.gridTop], [base.treeTop, base.gridTop], `scroll offsets at ${w}px`);
      assert.equal(await page.getAttribute('[role="treeitem"][data-node-id="9004"]', 'aria-expanded'), 'true', `tree expansion at ${w}px`);
      assert.ok(now.overflow <= 0, `no horizontal overflow at ${w}px`);
    }
    await page.click('[data-row-id="14"] [data-master-trigger]'); // selecting a row neither resets the grid nor the expansion
    assert.match((await state(page)).heading, /Subject ID 14/);
    assert.ok((await state(page)).gridTop > 0);
    assert.equal(await page.getAttribute('[role="treeitem"][data-node-id="9004"]', 'aria-expanded'), 'true');
  },
  async escapeReturn(page, url) {
    await openConsumer(page, url);
    const trigger = '[data-row-id="5"] [data-master-trigger]';
    await page.click(trigger);
    const gridTop = (await state(page)).gridTop;
    const committed = await page.inputValue('#div-5');
    await page.click('#div-5');
    await page.keyboard.press('Control+A');
    await page.keyboard.type('99');
    await page.keyboard.press('Escape');
    assert.deepEqual(await page.evaluate(() => [document.activeElement.id, document.activeElement.value]), ['div-5', committed], 'Escape 1 reverts the draft and keeps focus in the field');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(sel => document.activeElement.matches(sel) && document.hasFocus(), trigger), true, 'Escape 2 returns focus to the invoking master row');
    assert.equal((await state(page)).gridTop, gridTop, 'focus return does not scroll the grid');
    // tree as the invoking master
    await page.focus('[role="tree"]');
    for (const key of ['Home', 'ArrowDown', 'ArrowDown', 'Enter']) await page.keyboard.press(key);
    assert.match((await state(page)).heading, /Subject ID 0 ·/);
    await page.focus('#div-0');
    for (let k = 0; k < 2 && !(await page.evaluate(() => document.activeElement.getAttribute('role') === 'tree')); k++) await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('role') === 'tree' && document.hasFocus()), true, 'Escape returns focus to the tree that selected ID 0');
    assert.match((await state(page)).active, /-node-0$/);
  },
  async themes(page, url) { // H-3
    const bg = [];
    for (const theme of ['dark', 'light', 'hc-dark', 'hc-light']) {
      await openConsumer(page, url, { theme });
      const probe = await page.evaluate(() => {
        const host = document.getElementById('host');
        const resolve = (property, token) => { const el = document.createElement('div'); el.style[property] = `var(${token})`; host.appendChild(el); const v = getComputedStyle(el)[property]; el.remove(); return v; };
        const detail = getComputedStyle(document.querySelector('.g3-md-detail'));
        const tree = getComputedStyle(document.querySelector('[role="tree"]'));
        const md = document.querySelector('.g3-md');
        return {
          hostTheme: md.closest('[data-gui3-theme]').id, pinned: md.hasAttribute('data-gui3-theme') || md.hasAttribute('data-gui3-density'),
          detailBg: detail.backgroundColor, wantDetailBg: resolve('backgroundColor', '--gui3-editor-bg'),
          treeBg: tree.backgroundColor, wantTreeBg: resolve('backgroundColor', '--gui3-sidebar-bg'), detailFg: detail.color, wantFg: resolve('color', '--gui3-editor-fg'),
        };
      });
      assert.equal(probe.hostTheme, 'host', theme + ': the nearest theme owner is the host');
      assert.equal(probe.pinned, false, theme + ': MasterDetail does not pin theme or density');
      assert.equal(probe.detailBg, probe.wantDetailBg, theme + ': detail background inherits --gui3-editor-bg');
      assert.equal(probe.treeBg, probe.wantTreeBg, theme + ': tree background inherits --gui3-sidebar-bg');
      assert.equal(probe.detailFg, probe.wantFg, theme + ': detail text inherits --gui3-editor-fg');
      bg.push(probe.detailBg);
    }
    assert.notEqual(bg[0], bg[1], 'dark and light hosts give different surfaces');
  },
  async layouts(page, url) {
    for (const [w, layout] of [[1440, 'split'], [960, 'split'], [320, 'stacked']]) {
      await openConsumer(page, url, { w });
      const geometry = await page.evaluate(() => {
        const r = sel => document.querySelector(sel).getBoundingClientRect();
        const m = r('.g3-md-master'), d = r('.g3-md-detail');
        return { layout: document.querySelector('.g3-md').dataset.layout, side: m.right <= d.left + 1 && Math.abs(m.top - d.top) < 2, stacked: m.bottom <= d.top + 1 && Math.abs(m.left - d.left) < 2, overflow: document.getElementById('host').scrollWidth - document.getElementById('host').clientWidth, doc: document.documentElement.scrollWidth - innerWidth };
      });
      assert.equal(geometry.layout, layout, `layout at ${w}px`);
      assert.equal(layout === 'split' ? geometry.side : geometry.stacked, true, `${layout} geometry at ${w}px: ${JSON.stringify(geometry)}`);
      assert.ok(geometry.overflow <= 0 && geometry.doc <= 0, `no horizontal overflow at ${w}px`);
    }
  },
};
const runContract = async (page, url) => { for (const check of Object.values(contract)) await check(page, url); };

describe('N12 MasterDetail holds H-1..H-3 graduate', () => {
  const urls = {};
  const faultUrls = {};
  before(async () => {
    const registry = JSON.parse(read(join(patternsDir, 'registry', 'patterns.registry.json')));
    const files = registry.recipes[0].files.map(f => f.path);
    // The registry recipe copied verbatim into a fresh consumer directory (the path that failed in alpha.1).
    const recipeDir = join(work, 'recipe-ok');
    for (const file of files) { mkdirSync(join(recipeDir, file, '..'), { recursive: true }); cpSync(join(patternsDir, file), join(recipeDir, file)); }
    urls.recipe = await bundlePage('recipe-consumer', consumerEntry(join(recipeDir, 'src', 'MasterDetail.tsx')));
    urls.entry = await bundlePage('public-consumer', consumerEntry(join(patternsDir, 'src', 'index.ts')).replace("import MasterDetail from", 'import { MasterDetail } from'));
    const fault = (name, patches) => bundlePage(name, consumerEntry(join(faultCopy(name + '-src', files, patches), 'src', 'MasterDetail.tsx')));
    faultUrls.h1 = await fault('fault-h1', { 'src/state.ts': [["if (command.type === 'focus') setTreeActiveId(command.id);", "if (command.type === 'focus') { /* alpha.1: focus commands ignored */ }"]] });
    faultUrls.h2 = await fault('fault-h2', { 'src/MasterDetail.tsx': [['useScrollMemory(rootRef, effective);', ''], ['<div className="g3-md-master">', '<div className="g3-md-master" key={effective}>']] });
    faultUrls.h3 = await fault('fault-h3', { 'src/MasterDetail.tsx': [["theme ? 'gui3-root' : ''", "'gui3-root'"], ['data-gui3-theme={theme}', 'data-gui3-theme="light"'], ['data-gui3-density={density}', 'data-gui3-density="compact"']] });
    faultUrls.id0 = await fault('fault-id0', { 'src/state.ts': [['setSelectedId(id);', 'setSelectedId(id || null);']] });
    faultUrls.escape = await fault('fault-escape', { 'src/MasterDetail.tsx': [['if (returnFocusToMaster(state)) event.preventDefault();', 'event.preventDefault();']] });
    faultUrls.layout = await fault('fault-layout', { 'src/state.ts': [['return width < breakpoint ? \'stacked\' : \'split\';', "return 'split';"]] });
  });

  for (const [engine] of ENGINES) {
    for (const which of ['recipe', 'entry']) {
      test(`${engine}: ${which === 'recipe' ? 'registry recipe copied into a fresh consumer' : 'public entry point'} passes ID 0, H-1 keyboard tree, H-2 scroll/expansion, Escape return, H-3 themes and 1440/960/320 layouts`, async () => {
        await withPage(engine, async (page, session) => {
          await runContract(page, urls[which]);
          assert.deepEqual(session.blocked, [], 'no external requests');
          assert.deepEqual(session.errors, []);
        });
      });
    }
  }

  // GOV-COV-001: each fault reintroduces one alpha.1 defect and must fail the same clause checker.
  const FAULTS = [['h1', 'treeKeyboard', /aria-activedescendant follows the keyboard|node-2/], ['h2', 'scrollContinuity', /scroll offsets|tree expansion/], ['h3', 'themes', /theme owner|pin|inherits/],
    ['id0', 'id0', /ID 0/], ['escape', 'escapeReturn', /Escape/], ['layout', 'layouts', /layout at 320px/]];
  for (const [fault, clause, message] of FAULTS) {
    test(`fault ${fault}: reintroduced defect fails the ${clause} checker in Chromium${fault === 'h1' || fault === 'h2' || fault === 'h3' ? ' and Firefox' : ''}`, async () => {
      for (const [engine] of ENGINES) {
        if (engine === 'firefox' && !['h1', 'h2', 'h3'].includes(fault)) continue;
        await withPage(engine, async page => {
          await assert.rejects(contract[clause](page, faultUrls[fault]), message, `${fault} must fail ${clause} (${engine})`);
        });
      }
    });
  }
});

describe('N12 flagship: offline Atlas workbench with MasterDetail', () => {
  let file;
  before(async () => {
    const built = await buildMasterDetailFlagship({ outDir: join(work, 'flagship') });
    file = pathToFileURL(built.file).href;
  });

  test('build contract: self-contained index.html, no external URLs, exported function and CLI', () => {
    const html = read(join(work, 'flagship', 'index.html'));
    assert.ok(html.length < 1_500_000);
    assert.doesNotMatch(html, /<(?:script|img|iframe|source)[^>]+src=["']?(?:https?:)?\/\//i);
    assert.doesNotMatch(html, /<link[^>]+href=/i);
    assert.doesNotMatch(html, /@import|url\(\s*["']?https?:/i);
    assert.match(html, /Content-Security-Policy/);
    // Other agents may rebuild shared CSS while the suite runs, so compare two consecutive builds (retry once).
    let same = false;
    return (async () => {
      for (let attempt = 0; attempt < 2 && !same; attempt++) {
        const out = join(work, 'flagship-fn-' + attempt);
        await buildMasterDetailFlagship({ outDir: out });
        const cli = spawnSync(process.execPath, [join(patternsDir, 'flagship', 'build.mjs'), '--out', join(work, 'flagship-cli-' + attempt)], { encoding: 'utf8' });
        assert.equal(cli.status, 0, cli.stderr);
        same = read(join(out, 'index.html')) === read(join(work, 'flagship-cli-' + attempt, 'index.html'));
      }
      assert.ok(same, 'CLI and function builds are identical');
    })();
  });

  for (const [engine] of ENGINES) {
    test(`${engine}: 1440 layout geometry, real engineering data, ready flag, four themes, 960 and 320 stacks, ID 0 detail`, async () => {
      await withPage(engine, async (page, session) => {
        const surfaces = new Set();
        for (const theme of ['dark', 'light', 'hc-dark', 'hc-light']) {
          await page.goto(`${file}?theme=${theme}`);
          await page.waitForSelector('html[data-flagship-ready="true"]');
          await page.waitForSelector('svg [data-zr-dom-id], .g3-md-detail svg');
          await settle(page);
          const info = await page.evaluate(() => {
            const box = sel => document.querySelector(sel)?.getBoundingClientRect();
            const frame = document.querySelector('.g3af-frame');
            return {
              theme: frame.dataset.gui3Theme, activity: box('.g3af-activitybar').width, explorer: box('.g3af-explorer').width, inspector: box('.g3af-inspector').width, status: box('.g3af-statusbar').height,
              tree: document.querySelector('.g3af-explorer [role="tree"]') !== null, grid: document.querySelector('.g3af-editor .g3-table-scroll') !== null,
              chart: document.querySelectorAll('.g3af-editor .g3-md-detail svg path').length > 0, hex: [...document.querySelectorAll('.g3af-inspector input')].map(i => i.value),
              layout: document.querySelector('.g3-md').dataset.layout, text: document.body.innerText, bg: getComputedStyle(frame).backgroundColor, overflow: document.documentElement.scrollWidth - innerWidth,
              isolated: document.querySelectorAll('.g3-md-detail svg [data-isolated="true"]').length,
            };
          });
          assert.equal(info.theme, theme);
          assert.deepEqual([info.activity, info.explorer, info.inspector, info.status], [48, 320, 280, 22], `${theme}: 48/320/280/22 geometry`);
          assert.ok(info.tree && info.grid && info.chart, 'tree, DataGrid and SVG line chart are present');
          assert.ok(info.hex.includes('0x4000_0000'), 'HexAddressField shows the ID 0 address');
          assert.equal(info.layout, 'split');
          assert.match(info.text, /SYS_CORE_CLK_CTRL/);
          assert.match(info.text, /VDD_CORE/);
          assert.doesNotMatch(info.text, /Row \d|Series \d/);
          assert.ok(info.isolated >= 1, 'the ID 0 rails show isolated-sample markers');
          assert.ok(info.overflow <= 0);
          surfaces.add(info.bg);
        }
        assert.ok(surfaces.size >= 3, 'four theme requests produce distinct surfaces: ' + [...surfaces].join(' | '));
        await page.goto(file); // default theme is dark
        await page.waitForSelector('html[data-flagship-ready]');
        assert.equal(await page.getAttribute('.g3af-frame', 'data-gui3-theme'), 'dark');
        await page.goto(file + '?via=hash#hc-light');
        await page.waitForSelector('html[data-flagship-ready]');
        assert.equal(await page.getAttribute('.g3af-frame', 'data-gui3-theme'), 'hc-light', 'hash selects the theme');
        for (const [w, layout] of [[960, 'stacked'], [320, 'stacked']]) {
          await page.setViewportSize({ width: w, height: 700 });
          await settle(page);
          const now = await page.evaluate(() => ({ layout: document.querySelector('.g3-md').dataset.layout, overflow: document.documentElement.scrollWidth - innerWidth }));
          assert.deepEqual(now, { layout, overflow: 0 }, `flagship at ${w}px`);
        }
        assert.deepEqual(session.blocked, [], 'no external requests');
        assert.deepEqual(session.errors, []);
      }, { width: 1440, height: 900 });
    });
  }
});

// ================================================================ 3. F-03-006
describe('F-03-006: coverage replay must bind frozen catalog v1.1.0 (a39a7a65)', () => {
  const fixture = name => JSON.parse(read(join(root, 'tools', 'conformance', 'fixtures', name)));
  const bound = () => fixture('coverage-replay-v1.1.0-bound.json');
  const codes = result => result.issues.map(i => i.code);
  const mutate = fn => { const r = bound(); fn(r.evidence); return verifyCoverageReplay(r); };
  const cli = (receipt, ...args) => spawnSync(process.execPath, [join(root, 'tools', 'conformance', 'coverage-replay.mjs'), receipt, ...args], { encoding: 'utf8' });

  test('frozen identities are the recorded ones', () => {
    assert.equal(FROZEN.required, '1.1.0');
    assert.equal(FROZEN.catalogs['1.1.0'].commit, 'a39a7a6561cba074f4f510c468a856d6ecd0b3e0');
    assert.equal(FROZEN.catalogs['1.0.0'].commit, '0631330d757de420f1b406b37d705339e4c2d2d3');
  });
  test('positive: the repaired runner receipt (parent a39a7a65) passes version, hashes and ancestry', () => {
    const result = verifyCoverageReplay(bound());
    assert.deepEqual(result.issues, []);
    assert.equal(result.ok, true);
    const run = cli(join(root, 'tools', 'conformance', 'fixtures', 'coverage-replay-v1.1.0-bound.json'));
    assert.equal(run.status, 0, run.stdout);
  });
  test('fault: the stale v1.0.0 replay (0631330d, F-03-006 as filed) fails version, binding, hash and ancestry checks, exit 1', () => {
    const result = verifyCoverageReplay(fixture('coverage-replay-v1.0.0-stale.json'));
    assert.equal(result.ok, false);
    for (const code of ['BOUND_CATALOG_VERSION_SUPERSEDED', 'BOUND_COMMIT_NOT_ACTIVE', 'BOUND_MANIFEST_HASH_MISMATCH', 'BOUND_INDEX_HASH_MISMATCH', 'TESTED_PARENT_NOT_ACTIVE_CATALOG', 'ANCESTRY_ACTIVECATALOGINTESTEDHISTORY']) assert.ok(codes(result).includes(code), code);
    const run = cli(join(root, 'tools', 'conformance', 'fixtures', 'coverage-replay-v1.0.0-stale.json'));
    assert.equal(run.status, 1);
    assert.equal(JSON.parse(run.stdout).ok, false);
  });
  test('fault: each single deviation from the frozen binding fails on its own', () => {
    assert.ok(codes(mutate(e => { e.runnerCatalogBinding.manifestSha256 = '0'.repeat(64); })).includes('BOUND_MANIFEST_HASH_MISMATCH'));
    assert.ok(codes(mutate(e => { e.runnerCatalogBinding.catalogIndexSha256 = 'f'.repeat(64); })).includes('BOUND_INDEX_HASH_MISMATCH'));
    assert.ok(codes(mutate(e => { e.runnerCatalogBinding.tree = 'b'.repeat(40); })).includes('BOUND_TREE_MISMATCH'));
    assert.ok(codes(mutate(e => { e.activeCatalog.manifestSha256 = '1'.repeat(64); })).includes('ACTIVE_MANIFEST_HASH_MISMATCH'));
    assert.ok(codes(mutate(e => { e.runnerTested.parents = ['6db2fa4720dd21761ae8a3631e52c732efa4282a']; })).includes('TESTED_PARENT_NOT_ACTIVE_CATALOG'));
    assert.ok(codes(mutate(e => { e.runnerTested.commit = 'c'.repeat(40); })).includes('TESTED_COMMIT_NOT_HANDOFF'));
    assert.ok(codes(mutate(e => { e.ancestry.activeCatalogInTestedHistory = false; })).includes('ANCESTRY_FLAG_CONTRADICTS_GRAPH_ACTIVECATALOGINTESTEDHISTORY'));
    assert.ok(codes(mutate(e => { e.catalogVersion = '1.0.0'; })).includes('DECLARED_CATALOG_VERSION'));
    assert.ok(codes(mutate(e => { e.runnerCatalogBinding.commit = 'zz'; })).includes('MALFORMED_BOUND_COMMIT'));
    assert.equal(verifyCoverageReplay({}).ok, false, 'an empty receipt never passes');
  });
  test('manifest file hash: the raw manifest bytes must hash to the frozen manifestSha256', () => {
    const file = join(work, 'manifest.json');
    writeFileSync(file, '{"not":"the frozen manifest"}');
    assert.ok(codes(verifyCoverageReplay(bound(), { manifestFile: file })).includes('MANIFEST_FILE_HASH_MISMATCH'));
    const frozen = structuredClone(FROZEN);
    frozen.catalogs['1.1.0'].manifestSha256 = createHashHex(read(file));
    const receipt = bound();
    receipt.evidence.runnerCatalogBinding.manifestSha256 = receipt.evidence.activeCatalog.manifestSha256 = frozen.catalogs['1.1.0'].manifestSha256;
    assert.ok(!codes(verifyCoverageReplay(receipt, { frozen, manifestFile: file })).includes('MANIFEST_FILE_HASH_MISMATCH'));
  });
  test('git ancestry: merge-base decides in a real repository; a runner on a sibling catalog is not a descendant', () => {
    const repo = join(work, 'ancestry');
    mkdirSync(repo, { recursive: true });
    const git = (...args) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', '-c', 'commit.gpgsign=false', ...args], { cwd: repo, encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' } }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
    git('init', '-q', '-b', 'base');
    const commit = message => { writeFileSync(join(repo, 'f.txt'), message); git('add', '.'); git('commit', '-q', '-m', message); return git('rev-parse', 'HEAD'); };
    const base = commit('base');
    const catalog = commit('catalog v1.1.0');
    const runner = commit('runner');
    git('checkout', '-q', '-b', 'archived', base);
    const archived = commit('catalog v1.0.0');
    const stale = commit('stale runner');
    assert.equal(isAncestor(catalog, runner, { repo }), true);
    assert.equal(isAncestor(catalog, stale, { repo }), false);
    assert.equal(isAncestor(archived, stale, { repo }), true);
  });
});

import { createHash } from 'node:crypto';
function createHashHex(text) { return createHash('sha256').update(text).digest('hex'); }
