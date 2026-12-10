// Run after installing the site's qa/package.json dependencies.
// node n07/qa/offline-workframe.mjs [path/to/portable.html] [screenshot-directory]
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const qaRequire = createRequire(new URL('../../qa/package.json', import.meta.url));
const { chromium } = qaRequire('playwright');
const defaultFile = fileURLToPath(new URL('../../assets/n07-container-atlas.html', import.meta.url));
const fileUrl = pathToFileURL(resolve(process.argv[2] || defaultFile)).href;
const screenshots = process.argv[3];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
const requests = [];
const errors = [];
const ctx = await browser.newContext({ offline: true, viewport: { width: 1440, height: 900 } });
ctx.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()); });
ctx.on('page', p => p.on('pageerror', e => errors.push(e.message)));
ctx.setDefaultTimeout(5000);
const page = await ctx.newPage();
const button = (name, scope = page) => scope.getByRole('button', { name, exact: true });
const link = (name) => page.getByRole('link', { name, exact: true });
const subject = (id) => page.waitForFunction(expected =>
  document.querySelector('[data-testid="editor-subject"]')?.textContent === expected, id);
const screenshot = async (name) => {
  if (screenshots) {
    await mkdir(screenshots, { recursive: true });
    await page.screenshot({ path: join(screenshots, name + '.png') });
  }
};
const fitsWidth = async () => {
  const metrics = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  assert.ok(metrics[0] <= metrics[1] + 1, 'Horizontal overflow: ' + metrics.join(' / '));
};

const routes = [
  ['preview', 'Pinned preview'], ['panes', 'Pane resizing'], ['tabs', 'Tabs and sections'],
  ['commands', 'Shared commands'], ['layers', 'Nested overlays'], ['windows', 'Window scope']
];
try {
  await page.goto(fileUrl + '#preview');
  await subject('CAP-A');
  await fitsWidth();
  await screenshot('desktop');
  const layout = await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    return { rail: box('.wf-rail').width, strip: box('.wf-editor-tabs').height,
      row: box('.wf-leaves a').height, status: box('.wf-status').height,
      viewportBottom: box('.wf-status').bottom, viewportHeight: innerHeight };
  });
  assert.deepEqual([layout.rail, layout.strip, layout.row, layout.status], [48, 35, 22, 22]);
  assert.equal(layout.viewportBottom, layout.viewportHeight);
  console.log('PASS full-viewport workframe geometry', layout);
  await button('Search scenarios').click();
  const filter = page.getByRole('searchbox', { name: 'Filter scenarios' });
  await filter.fill('pane');
  await link('Pane resizing').waitFor();
  assert.equal(await link('Pinned preview').count(), 0);
  await filter.fill('');
  for (const [id, name] of routes) {
    const entry = link(name); await entry.click();
    await page.waitForURL(url => url.hash === '#' + id);
    const inspector = page.getByRole('complementary', { name: 'Scenario inspector' });
    await inspector.getByRole('heading', {name, exact: true}).waitFor();
    assert.equal(await inspector.getByRole('link', {name: 'GUI3 Latest Standard'}).getAttribute('href'),
      'https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK');
    await page.waitForFunction(hash =>
      document.querySelector('a[aria-current="page"][href="' + hash + '"]'), '#' + id);
  }
  await page.goBack();
  await page.waitForURL(url => url.hash === '#layers');
  assert.equal(await link('Nested overlays').getAttribute('aria-current'), 'page');
  console.log('PASS all six explorer routes and browser Back');

  await link('Pinned preview').click();
  const preview = button('Preview capture');
  await preview.click(); await button('Pin preview').click();
  await button('Select CAP-B Link training').click();
  await subject('CAP-B');
  assert.equal(await page.getByTestId('preview-subject').textContent(), 'CAP-A');
  await button('Expand preview').click(); await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Preview capture');
  await subject('CAP-B');
  console.log('PASS pinned A, selected B and Escape focus return');

  const draft = page.getByRole('textbox', { name: 'Review note' });
  await draft.fill('Verified capture B');
  const themeSelect = page.getByLabel('Workbench theme', { exact: true });
  for (const theme of ['dark', 'hc-light', 'hc-dark', 'light']) {
    await themeSelect.selectOption(theme);
    await page.waitForFunction(t => document.querySelector('.gui3-root')?.dataset.gui3Theme === t, theme);
    await subject('CAP-B');
    assert.equal(await draft.inputValue(), 'Verified capture B');
  }
  const specimenTab = page.getByRole('tab', {name: 'Live preview', exact: true});
  await specimenTab.focus(); await specimenTab.press('ArrowRight');
  const sourcePanel = page.getByRole('tabpanel', {name: 'React source', exact: true});
  await sourcePanel.waitFor();
  assert.match(await sourcePanel.locator('.src-active code').innerText(), /<PreviewModal/);
  await sourcePanel.getByRole('button', {name: 'Copy source', exact: true}).waitFor();
  await page.getByRole('tab', {name: 'React source', exact: true}).press('Home');
  await subject('CAP-B'); assert.equal(await draft.inputValue(), 'Verified capture B');
  console.log('PASS four themes and source tabs retain selected capture and draft');

  await link('Nested overlays').click();
  const settings = button('Capture settings');
  await settings.click();
  const nested = button('Open command palette', page.getByRole('dialog', { name: 'Capture settings' }));
  await nested.click(); await page.getByRole('dialog', {name:'Command palette'}).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', {name:'Command palette'}).waitFor({ state: 'hidden' });
  assert.equal(await nested.evaluate(e => e === document.activeElement), true);
  await page.keyboard.press('Escape');
  await page.getByRole('dialog', {name:'Capture settings'}).waitFor({ state: 'hidden' });
  assert.equal(await settings.evaluate(e => e === document.activeElement), true);
  console.log('PASS overlay stack returns focus one level at a time');

  await link('Window scope').click();
  const popupEvent = page.waitForEvent('popup');
  await button('Open companion window').click();
  const popup = await popupEvent;
  try {
    await popup.getByTestId('editor-subject').waitFor();
    assert.equal(new URL(popup.url()).searchParams.get('window'), 'companion');
    assert.equal(await popup.getByTestId('editor-subject').textContent(), 'CAP-A');
    await subject('CAP-B');
  } finally { await popup.close(); }
  console.log('PASS companion opens with independent selection');

  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(fileUrl + '#preview'); await page.reload(); await subject('CAP-A');
  await fitsWidth(); await screenshot('narrow-editor');
  const explorer = button('Scenario explorer');
  if (await explorer.getAttribute('aria-expanded') !== 'true') await explorer.click();
  await link('Pane resizing').waitFor();
  await screenshot('narrow-explorer');
  await link('Pane resizing').click(); await page.waitForURL(url => url.hash === '#panes');
  await fitsWidth(); await subject('CAP-A');
  const details = button('Scenario details');
  if (await details.getAttribute('aria-expanded') !== 'true') await details.click();
  await page.getByRole('heading', { name: 'Scenario inspector', exact: true }).waitFor();
  await fitsWidth(); await screenshot('narrow-inspector');
  console.log('PASS 320px editor, explorer and inspector');

  assert.deepEqual(requests, [], 'Portable Atlas attempted HTTP(S) requests');
  assert.deepEqual(errors, [], 'Console page errors');
  console.log('PASS no HTTP(S) requests or runtime errors in offline mode · Chromium ' + browser.version());
} finally {
  await ctx.close();
  await browser.close();
}
