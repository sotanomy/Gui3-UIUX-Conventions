// Executor 03 independent N07 Chromium checks: per-group selection, chooser focus return, axe, visual evidence.
// Usage: node n07-browser.cjs <atlas.html> <reference.png> <outdir> <label>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const [atlas, reference, outDir, label] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function axe(page, name, include) {
  await page.addScriptTag({ content: axeSource }).catch(() => {});
  const r = await page.evaluate(async ({ tags, include }) => {
    const ctx = include ? { include: [include] } : document;
    const res = await window.axe.run(ctx, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] });
    return { violations: res.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map(n => n.target.join(' ')) })),
      incomplete: res.incomplete.map(v => ({ id: v.id, nodes: v.nodes.length })), passes: res.passes.length, engine: window.axe.version };
  }, { tags: AXE_TAGS, include });
  return { state: name, scope: include || 'document', ...r };
}

const describe = el => el ? ({ tag: el.tagName, label: el.getAttribute('aria-label'), text: (el.textContent || '').trim().slice(0, 40), expanded: el.getAttribute('aria-expanded'), haspopup: el.getAttribute('aria-haspopup'), id: el.id || null }) : null;

(async () => {
  const browser = await chromium.launch();
  const results = { label, atlas: path.basename(atlas), atlasSha256: sha(fs.readFileSync(atlas)), browser: 'Chromium ' + browser.version() + ' (Playwright ' + require('playwright/package.json').version + ', headless)',
    platform: process.platform + ' ' + require('os').release(), axeCore: null, steps: [], focus: [], axe: [], visual: [], externalRequests: [], consoleErrors: [] };
  const step = (name, expected, observed, pass) => { results.steps.push({ name, expected, observed, pass }); console.log((pass ? 'PASS ' : 'FAIL ') + name + ' :: ' + JSON.stringify(observed)); };

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.route(u => !u.href.startsWith('file:') && !u.href.startsWith('data:') && !u.href.startsWith('blob:'), r => { results.externalRequests.push(r.request().url()); r.abort(); });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') results.consoleErrors.push(m.text()); });
  page.on('pageerror', e => results.consoleErrors.push(String(e)));
  await page.goto('file://' + atlas);
  await page.getByRole('toolbar', { name: 'Primary activities' }).waitFor();

  const rail = page.getByRole('toolbar', { name: 'Primary activities' });
  const pressed = async loc => (await loc.getAttribute('aria-pressed')) === 'true';
  const panelVisible = async name => page.getByRole('region', { name, exact: true }).isVisible().catch(() => false);

  // 1. Select Search in Workspace's horizontal bar.
  await rail.getByRole('button', { name: 'Workspace', exact: true }).click();
  const wsViews = page.getByRole('toolbar', { name: 'Workspace views' });
  await wsViews.getByRole('button', { name: 'Search', exact: true }).click();
  step('Workspace/Search selected', 'Search aria-pressed=true and region "Search" visible',
    { searchPressed: await pressed(wsViews.getByRole('button', { name: 'Search', exact: true })), searchPanel: await panelVisible('Search'), status: (await page.locator('.atlas-status').innerText()).replace(/\s+/g, ' ') },
    await pressed(wsViews.getByRole('button', { name: 'Search', exact: true })) && await panelVisible('Search'));

  // 2. Switch Analysis on the vertical rail (and choose Events, as the Atlas README does).
  await rail.getByRole('button', { name: 'Analysis', exact: true }).click();
  const anViews = page.getByRole('toolbar', { name: 'Analysis views' });
  await anViews.waitFor();
  await anViews.getByRole('button', { name: 'Events', exact: true }).click();
  step('Analysis/Events selected', 'Analysis pressed, Events pressed, Workspace views hidden',
    { analysisPressed: await pressed(rail.getByRole('button', { name: 'Analysis', exact: true })), eventsPressed: await pressed(anViews.getByRole('button', { name: 'Events', exact: true })), workspaceStripVisible: await wsViews.isVisible().catch(() => false), eventsPanel: await panelVisible('Events') },
    await pressed(rail.getByRole('button', { name: 'Analysis', exact: true })) && await pressed(anViews.getByRole('button', { name: 'Events', exact: true })) && !(await wsViews.isVisible().catch(() => false)));

  // 3. Return to Workspace: Search must still be selected and its panel visible.
  await rail.getByRole('button', { name: 'Workspace', exact: true }).click();
  await wsViews.waitFor();
  const searchBtn = wsViews.getByRole('button', { name: 'Search', exact: true });
  const back = { workspacePressed: await pressed(rail.getByRole('button', { name: 'Workspace', exact: true })), searchPressed: await pressed(searchBtn),
    explorerPressed: await pressed(wsViews.getByRole('button', { name: 'Explorer', exact: true })), searchPanel: await panelVisible('Search'), status: (await page.locator('.atlas-status').innerText()).replace(/\s+/g, ' ') };
  step('Return to Workspace restores Search', 'Workspace pressed, Search pressed, Explorer not pressed, region "Search" visible', back,
    back.workspacePressed && back.searchPressed && !back.explorerPressed && back.searchPanel);
  // Return to Analysis restores Events too (per-group memory in both directions).
  await rail.getByRole('button', { name: 'Analysis', exact: true }).click();
  const evBack = await pressed(anViews.getByRole('button', { name: 'Events', exact: true }));
  step('Return to Analysis restores Events', 'Events aria-pressed=true', { eventsPressed: evBack, eventsPanel: await panelVisible('Events') }, evBack);
  await rail.getByRole('button', { name: 'Workspace', exact: true }).click();
  await wsViews.waitFor();

  results.axe.push(await axe(page, 'Workspace/Search after round trip'));
  results.axeCore = results.axe[0].engine;

  // 4. Keyboard-open "Choose Workspace view" and press Escape.
  async function keyboardChooser(variant, openKey) {
    const chooser = wsViews.getByRole('button', { name: 'Choose Workspace view', exact: true });
    // Reach the strip by keyboard: focus the selected Search item via Tab order, then move with arrow keys.
    await page.locator('body').click({ position: { x: 5, y: 790 } }).catch(() => {});
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    let reached = false, tabs = 0, trail = [];
    for (; tabs < 40; tabs++) {
      await page.keyboard.press('Tab');
      const inStrip = await page.evaluate(() => !!document.activeElement.closest('[role=toolbar][aria-label="Workspace views"]'));
      trail.push(await page.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.tagName)));
      if (inStrip) { reached = true; break; }
    }
    let arrows = 0;
    for (; arrows < 10; arrows++) {
      if (await page.evaluate(() => document.activeElement.getAttribute('aria-label') === 'Choose Workspace view')) break;
      await page.keyboard.press('ArrowRight');
    }
    const openerHandle = await page.evaluateHandle(() => document.activeElement);
    const beforeOpen = await page.evaluate(el => ({ label: el.getAttribute('aria-label'), expanded: el.getAttribute('aria-expanded') }), openerHandle);
    const focusRing = await page.evaluate(el => { const cs = getComputedStyle(el); const root = getComputedStyle(el.closest('.gui3-root') || document.documentElement); return { outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, boxShadow: cs.boxShadow, focusVisible: el.matches(':focus-visible'), token: root.getPropertyValue('--gui3-focus-ring').trim() }; }, openerHandle);
    await page.keyboard.press(openKey);
    await page.waitForTimeout(150);
    const dialog = page.getByRole('dialog');
    const open = { expanded: await chooser.getAttribute('aria-expanded'), dialogVisible: await dialog.first().isVisible().catch(() => false), dialogName: await dialog.first().getAttribute('aria-label').catch(() => null),
      focusInside: await page.evaluate(() => !!document.activeElement.closest('[role=dialog]')), activeInside: await page.evaluate(() => (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent || '').trim().slice(0, 60)) };
    if (variant === 'default-320') results.axe.push(await axe(page, 'Choose Workspace view open (' + variant + ')'));
    if (variant === 'default-320') { const shot = await page.screenshot(); fs.writeFileSync(path.join(outDir, 'n07-chooser-open-light.png'), shot); }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
    const after = await page.evaluate(opener => { const a = document.activeElement; return { activeElement: { tag: a.tagName, ariaLabel: a.getAttribute('aria-label'), ariaExpanded: a.getAttribute('aria-expanded'), ariaHaspopup: a.getAttribute('aria-haspopup'), className: a.className }, isOpener: a === opener, dialogOpen: !!document.querySelector('[role=dialog]') }; }, openerHandle);
    const rec = { variant, openKey, tabsToReachStrip: tabs + 1, tabTrail: trail, arrowsToChooser: arrows, opener: beforeOpen, focusRing, open, afterEscape: after };
    results.focus.push(rec);
    step('Chooser keyboard open/Escape (' + variant + ', ' + openKey + ')', 'dialog opens with focus inside; after Escape dialog closed and document.activeElement === opener "Choose Workspace view"',
      { opened: open.dialogVisible, focusInside: open.focusInside, activeElement: after.activeElement.ariaLabel, isOpener: after.isOpener, dialogOpen: after.dialogOpen },
      reached && beforeOpen.label === 'Choose Workspace view' && open.dialogVisible && open.focusInside && after.isOpener && !after.dialogOpen && after.activeElement.ariaLabel === 'Choose Workspace view');
    // Selection must survive opening and dismissing the chooser.
    step('Search still selected after chooser dismissal (' + variant + ')', 'Search aria-pressed=true', { searchPressed: await pressed(searchBtn) }, await pressed(searchBtn));
  }
  await keyboardChooser('default-320', 'Enter');
  await keyboardChooser('default-320', 'Space');
  await page.getByRole('combobox', { name: 'Sidebar width' }).selectOption('120');
  await page.waitForTimeout(200);
  await keyboardChooser('narrow-120', 'Enter');
  await page.getByRole('combobox', { name: 'Sidebar width' }).selectOption('320');

  // 5. Visual evidence: light and dark themes on the same state, plus run-to-run determinism.
  for (const [themeValue, themeName] of [['light', 'GitHub Light Default'], ['dark', 'One Dark Pro'], ['hc-dark', 'High Contrast Dark']]) {
    await page.getByRole('combobox', { name: 'Color theme' }).selectOption(themeValue);
    await page.waitForTimeout(200);
    await page.mouse.move(1270, 790);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    const a = await page.screenshot(); await page.waitForTimeout(100); const b = await page.screenshot();
    const file = 'n07-workspace-search-' + themeValue + '.png';
    fs.writeFileSync(path.join(outDir, file), a);
    const pa = PNG.sync.read(a), pb = PNG.sync.read(b);
    const diff = pixelmatch(pa.data, pb.data, null, pa.width, pa.height, { threshold: 0.1 });
    results.visual.push({ fixture: 'N07 Atlas alpha.5 Workspace/Search', theme: themeName, browser: results.browser, viewport: '1280x800@1', file, sha256: sha(a), repeatDiffPixels: diff });
    results.axe.push(await axe(page, 'Workspace/Search theme ' + themeValue));
  }
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('light');

  // Reference comparison: same composition as atlas/activity-bar-preview.png (Explorer active, chooser open, DSF 2 crop 546x244 CSS px).
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await ctx2.route(u => !u.href.startsWith('file:') && !u.href.startsWith('data:') && !u.href.startsWith('blob:'), r => r.abort());
  const p2 = await ctx2.newPage();
  await p2.goto('file://' + atlas);
  await p2.getByRole('toolbar', { name: 'Primary activities' }).waitFor();
  await p2.getByRole('combobox', { name: 'Sidebar width' }).selectOption('240');
  await p2.waitForTimeout(150);
  await p2.getByRole('button', { name: 'Choose Workspace view', exact: true }).click();
  await p2.waitForTimeout(200);
  await p2.mouse.move(1270, 790);
  const railBox = await p2.getByRole('toolbar', { name: 'Primary activities' }).boundingBox();
  const crop = await p2.screenshot({ clip: { x: railBox.x, y: railBox.y, width: 546, height: 244 } });
  fs.writeFileSync(path.join(outDir, 'n07-reference-composition.png'), crop);
  const ref = PNG.sync.read(fs.readFileSync(reference)), got = PNG.sync.read(crop);
  let refDiff = null;
  if (ref.width === got.width && ref.height === got.height) {
    const out = new PNG({ width: ref.width, height: ref.height });
    refDiff = pixelmatch(ref.data, got.data, out.data, ref.width, ref.height, { threshold: 0.1 });
    fs.writeFileSync(path.join(outDir, 'n07-reference-diff.png'), PNG.sync.write(out));
  }
  results.visual.push({ fixture: 'N07 Atlas alpha.5 chooser open (Explorer)', theme: 'GitHub Light Default', browser: results.browser, viewport: '1280x800@2, sidebar 240 px, crop 546x244 CSS px',
    reference: path.basename(reference), referenceSha256: sha(fs.readFileSync(reference)), referenceSize: ref.width + 'x' + ref.height, capturedSize: got.width + 'x' + got.height,
    diffPixels: refDiff, diffRatio: refDiff == null ? null : +(refDiff / (ref.width * ref.height)).toFixed(4), file: 'n07-reference-composition.png', diffFile: refDiff == null ? null : 'n07-reference-diff.png' });
  await ctx2.close();

  results.summary = { steps: results.steps.length, passed: results.steps.filter(s => s.pass).length,
    axeViolations: results.axe.map(a => ({ state: a.state, violations: a.violations.map(v => v.id + '(' + v.impact + ',' + v.nodes + ')') })), externalRequests: results.externalRequests.length, consoleErrors: results.consoleErrors.length };
  fs.writeFileSync(path.join(outDir, 'n07-browser-results.json'), JSON.stringify(results, null, 2) + '\n');
  console.log(JSON.stringify(results.summary, null, 2));
  console.log(JSON.stringify(results.focus.map(f => ({ v: f.variant, k: f.openKey, after: f.afterEscape, ring: f.focusRing })), null, 2));
  console.log(JSON.stringify(results.visual, null, 2));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
