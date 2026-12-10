import {before, after, test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium, firefox} from 'playwright';
import {exercise} from './specimens.mjs';

const base = dirname(fileURLToPath(import.meta.url));
const artifact = resolve(process.env.GUI3_ATLAS_FILE || resolve(base, '../dist/index.html'));
const url = pathToFileURL(artifact).href;
const engine = process.env.GUI3_BROWSER || 'chromium';
const {resolve: resolveModule} = createRequire(import.meta.url);
const ids = ['Icon', 'toThemeIcon', 'fromThemeIcon', 'isIconName', 'iconNameById', 'createIconAdapter', 'CommercialIcon', 'BasePressable', 'Portal', 'createPortalHost', 'registerOverlay', 'attachHoverIntent', 'inSafeTriangle', 'attachRovingFocus'];
let browser;
const button = (p, name) => p.getByRole('button', {name, exact:true});
const isFocused = loc => loc.evaluate(el => el === el.ownerDocument.activeElement);
const entry = (page, id) => page.locator(`[data-entry="${id}"]`);
const tabs = (page, name) => page.getByRole('tab', {name, exact:true});

before(async () => {
  if (!['chromium', 'firefox'].includes(engine)) throw new Error('Choose chromium or firefox.');
  browser = await ({chromium, firefox}[engine]).launch({headless:true, executablePath:process.env.GUI3_BROWSER_PATH || undefined});
  const hash = createHash('sha256').update(await readFile(artifact)).digest('hex');
  console.log(`${engine} ${browser.version()} · file://${artifact} · SHA-256 ${hash}`);
});
after(async () => browser?.close());

async function visit(fragment, verify, viewport = {width:1440, height:960}) {
  const context = await browser.newContext({viewport, offline:true, reducedMotion:'reduce'});
  const network = new Set(), errors = [];
  context.on('request', req => {if (/^https?:|^wss?:/.test(req.url())) network.add(req.url());});
  context.on('page', p => {p.on('pageerror', e => errors.push(e.message));p.on('websocket', ws => network.add(ws.url()));});
  const page = await context.newPage();
  page.setDefaultTimeout(4500);
  try {
    await page.goto(url + fragment);
    await page.locator('h1').first().waitFor();
    await verify(page, context);
    assert.deepEqual(errors, [], 'uncaught browser errors');
    assert.deepEqual([...network], [], 'external runtime request attempts');
  } finally { await context.close(); }
}

for (const id of ids) {
  test(`${id} · actual interaction and local reference`, () => visit(`#/api/${id}`, async (page, context) => {
    await exercise[id](page, context);
    await tabs(page, 'API reference').click();
    assert.ok((await page.locator('main').innerText()).includes(id), 'API reference identifies export');
    await tabs(page, 'Source').click();
    const source = await page.locator('pre').allTextContents();
    assert.ok(source.some(text => text.includes(id)), 'usage contains export name');
    await page.getByLabel('Source selection').selectOption('Package implementation');
    const implementation = await page.locator('pre').innerText();
    assert.ok(implementation.includes(id), 'package implementation contains export name');
    assert.notEqual(implementation, source[0]);
    assert.match(await page.locator('.file-caption').textContent(), /@gui3\/ux-core\/src\//);
    await tabs(page, 'Playground').click();
    await entry(page, id).first().waitFor({state:'attached'});
  }));
}

test('Catalog collections, full export search, family filtering and saved membership', () => visit('#/catalog', async page => {
  await button(page, 'All exports').click();
  const index = page.getByRole('region', {name:'Interaction catalog'});
  assert.equal(await index.locator('tbody tr').count(), 14);
  const search = page.getByRole('searchbox', {name:'Search all exports'});
  await search.fill('registerOverlay');
  assert.equal(await index.locator('tbody tr').count(), 1);
  await button(index, 'Save registerOverlay').click();
  await button(index, 'Unsave registerOverlay').waitFor();
  await search.fill('not-a-gui3-export');
  await button(index, 'Clear filters').click();
  await page.getByLabel('Filter by family').selectOption('pointer');
  assert.equal(await index.locator('tbody tr').count(), 2);
  await page.goto(url + '#/saved');
  await page.locator('main').getByText('registerOverlay', {exact:true}).first().waitFor();
  await page.goto(url + '#/api/registerOverlay');
  await button(page, 'Remove saved feature').waitFor();
  await page.reload();
  await button(page, 'Remove saved feature').click();
  await button(page, 'Save feature').waitFor();
}));

test('Four themes and three densities reach the main workbench and a live portal', () => visit('#/api/Portal', async page => {
  const theme = page.getByLabel('Theme', {exact:true});
  const density = page.getByLabel('Density', {exact:true});
  await button(page, 'Mount portal').click();
  const themes = await theme.locator('option').evaluateAll(options=>options.map(o=>o.value));
  const densities = await density.locator('option').evaluateAll(options=>options.map(o=>o.value));
  assert.ok(['light','dark','hc-light','hc-dark'].every(value => themes.includes(value)));
  assert.ok(['compact','comfortable','touch'].every(value => densities.includes(value)));
  for (const name of ['light','dark','hc-light','hc-dark']) {
    await theme.selectOption(name);
    for (const [mode,target] of [['compact','24px'],['comfortable','32px'],['touch','44px']]) {
      await density.selectOption(mode);
      await page.waitForFunction(({name, mode, target}) => {
        const el = document.querySelector('[data-gui3-portal]');
        return el?.dataset.gui3Theme === name && el.dataset.gui3Density === mode && getComputedStyle(el).getPropertyValue('--gui3-action-target-size').trim() === target;
      }, {name, mode, target});
    }
  }
}));

test('Mobile, narrow tablet and desktop pages fit viewport', () => visit('#/catalog', async page => {
  for (const width of [320,360,768,1024,1440]) {
    await page.setViewportSize({width, height:820});
    for (const route of ['#/catalog','#/api/attachHoverIntent','#/api/registerOverlay','#/api/CommercialIcon']) {
      await page.goto(url + route);
      await page.locator('h1').first().waitFor();
      const actual = await page.evaluate(() => ({width:document.documentElement.clientWidth, content:document.documentElement.scrollWidth}));
      assert.ok(actual.content <= actual.width + 1, `${width} ${route}: scrollWidth ${actual.content}, viewport ${actual.width}`);
      if (route === '#/catalog') await button(page, 'All exports').click();
    }
  }
}));

test('Filter explorer, quick-open keyboard navigation, cancel restores focus', () => visit('#/catalog', async page => {
  const query = page.getByRole('searchbox', {name:'Filter features'});
  await page.keyboard.press('/');
  assert.equal(await isFocused(query), true);
  await query.fill('roving');
  assert.equal(await page.locator('[data-entry]').count(), 1);
  await entry(page, 'attachRovingFocus').click();
  await page.waitForURL(/#\/api\/attachRovingFocus$/);
  const quick = button(page, 'Quick open');
  await quick.click();
  const choices = page.getByRole('combobox', {name:'Search public APIs'});
  assert.equal(await isFocused(choices), true);
  await page.keyboard.press('Escape');
  assert.equal(await isFocused(quick), true);
  await page.keyboard.press('Control+k');
  await choices.fill('ThemeIcon');
  assert.equal(await page.getByRole('listbox', {name:'Matching features'}).getByRole('option').count(), 2);
  await page.keyboard.press('ArrowDown');
  const picked = await choices.getAttribute('aria-activedescendant');
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#/api/' + picked.slice('palette-item-'.length));
}));

test('Inspect parts leaves the command unchanged, inspect pin and note survive navigation', () => visit('#/api/BasePressable', async page => {
  const inspector = page.getByRole('complementary', {name:'Inspector', exact:true});
  const press = button(page, 'Inspect object');
  await page.getByLabel('Specimen mode').selectOption('Inspect parts');
  await press.locator('svg').click();
  assert.equal(await press.getAttribute('data-part-selected'), '');
  await inspector.getByRole('heading', {name:'Selected part'}).waitFor();
  assert.equal(await page.locator('.ix-count strong').textContent(), '00');
  await page.getByLabel('Specimen mode').selectOption('Try controls');
  await press.click();
  assert.equal(await page.locator('.ix-count strong').textContent(), '01');
  await button(page, 'Reset specimen').click();
  assert.equal(await page.locator('.ix-count strong').textContent(), '00');
  const note = inspector.getByRole('textbox', {name:'Review note'});
  await note.fill('Review focus retention');
  await button(inspector, 'Pin inspector').click();
  await entry(page, 'Icon').click();
  await page.waitForURL(/#\/api\/Icon$/);
  await inspector.getByText('BasePressable', {exact:true}).first().waitFor();
  await button(inspector, 'Unpin inspector').click();
  await inspector.getByText('Icon', {exact:true}).first().waitFor();
  await entry(page, 'BasePressable').click();
  await page.getByRole('heading', {level:1, name:'Command button'}).waitFor();
  assert.equal(await note.inputValue(), 'Review focus retention');
}));

test('Event log exports actual ordered commands and local notes, clear leaves the specimen intact', () => visit('#/api/BasePressable', async page => {
  await button(page, 'Inspect object').click();
  await page.getByRole('textbox', {name:'Review note'}).fill('Input test');
  await button(page, 'Toggle event log').click();
  const panel = page.getByRole('region', {name:'Event log', exact:true});
  await panel.getByRole('cell', {name:'press', exact:true}).waitFor();
  const [download] = await Promise.all([page.waitForEvent('download'), button(panel, 'Export session JSON').click()]);
  assert.equal(download.suggestedFilename(), 'gui3-ux-core-session.json');
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const session = JSON.parse(Buffer.concat(chunks));
  assert.equal(session.notes.BasePressable, 'Input test');
  assert.ok(session.events.some(e=>e.api==='BasePressable' && e.event==='press' && JSON.parse(e.detail).entityId===42));
  assert.deepEqual(session.events.map(e=>e.seq), session.events.map(e=>e.seq).sort((a,b)=>a-b));
  await button(panel, 'Clear events').click();
  assert.equal(await button(panel, 'Clear events').isDisabled(), true);
  assert.equal(await page.locator('.ix-count strong').textContent(), '01');
  await page.keyboard.press('Control+j');
  await panel.waitFor({state:'hidden'});
}));

test('Narrow-screen explorer and inspector drawers support keyboard exit and focus recovery',()=>visit('#/catalog', async page=>{
  const nav = button(page, 'Toggle explorer'), inspect = button(page, 'Toggle inspector');
  await nav.focus();
  await page.keyboard.press('Enter');
  let dialog = page.getByRole('dialog',{name:'Feature explorer'});
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await isFocused(nav), true);
  await nav.click();
  await dialog.locator('[data-entry="registerOverlay"]').click();
  await page.waitForURL(/#\/api\/registerOverlay$/);
  await dialog.waitFor({state:'hidden'});
  await inspect.click();
  dialog = page.getByRole('dialog',{name:'Feature inspector'});
  await dialog.getByLabel('Theme').selectOption('dark');
  await dialog.getByLabel('Density').selectOption('touch');
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  assert.equal(await isFocused(inspect), true);
  await page.setViewportSize({width:320, height:800});
  const toolbar = await page.locator('.topbar').evaluate(el => ({available:el.clientWidth, required:el.scrollWidth}));
  assert.ok(toolbar.required <= toolbar.available + 1, 'Touch density must keep the 320px toolbar fully visible');
  assert.ok((await inspect.boundingBox()).x + (await inspect.boundingBox()).width <= 321, 'rightmost toolbar control remains reachable');
}, {width:360,height:800}));

if (engine === 'chromium') {
  test('Copy code places the exact shown source on the system clipboard', () => visit('#/api/Icon', async (page, context) => {
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    await tabs(page, 'Source').click();
    for (const choice of ['Usage example','Package implementation']) {
      await page.getByLabel('Source selection').selectOption(choice);
      const shown = await page.locator('pre').innerText();
      await button(page, 'Copy code').click();
      await button(page, 'Copied').waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), shown);
    }
  }));
}
