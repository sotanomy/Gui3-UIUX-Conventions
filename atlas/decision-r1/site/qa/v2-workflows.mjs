import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, firefox } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const artifact = resolve(process.env.GUI3_ATLAS_FILE || resolve(here, '../dist/index.html'));
const url = pathToFileURL(artifact).href;
const engine = process.env.GUI3_BROWSER || 'chromium';
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const btn = (page, name) => page.getByRole('button', { name, exact: true });
const radio = (page, id) => page.getByRole('radio', {name: new RegExp('^' + id + ' ·')});
const rowButton = (page, id) => page.getByRole('table', {name: 'Capture event list'}).getByRole('button', {name: new RegExp('^Select ' + id + ' ·')});
const themes = ['light', 'dark', 'hc-light', 'hc-dark'];
const studies = JSON.parse(await readFile(resolve(here, '../src/patterns/references.json'), 'utf8'));
let browser;

before(async () => {
  if (!['chromium', 'firefox'].includes(engine)) throw new Error('Choose chromium or firefox.');
  browser = await ({ chromium, firefox }[engine]).launch({ executablePath: process.env.GUI3_BROWSER_PATH || undefined });
  console.log(engine, browser.version(), 'SHA-256', createHash('sha256').update(await readFile(artifact)).digest('hex'));
});
after(async () => browser?.close());

async function visit(route, run, viewport = {width: 1440, height: 960}) {
  const context = await browser.newContext({offline: true, viewport, reducedMotion: 'reduce'});
  const errors = [], network = [];
  context.on('request', req => { if (/^https?:/.test(req.url())) network.push(req.url()); });
  context.on('page', page => {
    page.on('pageerror', error => errors.push(error.message));
    page.on('websocket', ws => network.push(ws.url()));
  });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    await page.goto(url + '#/' + route);
    await page.locator('main h1').waitFor();
    await run(page);
    assert.deepEqual(errors, [], 'uncaught browser errors');
    assert.deepEqual(network, [], 'external HTTP or WebSocket request attempts');
  } finally {
    await context.close();
  }
}

test('Timeline, event list and keyboard operate on one selection', () => visit('linked', async page => {
  const timeline = page.getByRole('radiogroup', {name: 'Timeline events'});
  assert.equal(await timeline.getByRole('radio').count(), 6);
  assert.ok(await radio(timeline, 'E01').isChecked());
  assert.equal(await rowButton(page, 'E01').getAttribute('aria-pressed'), 'true');

  await rowButton(page, 'E02').click();
  assert.ok(await radio(timeline, 'E02').isChecked());
  await radio(timeline, 'E02').focus();
  await page.keyboard.press('ArrowRight');
  assert.ok(await radio(timeline, 'E03').isChecked());
  assert.equal(await rowButton(page, 'E03').getAttribute('aria-pressed'), 'true');

  await btn(page, 'Next on Worker').click();
  assert.ok(await radio(timeline, 'E05').isChecked());
  assert.equal(await rowButton(page, 'E05').getAttribute('aria-pressed'), 'true');
}));

test('Reference comparison survives changed selection and perspective', () => visit('linked', async page => {
  await btn(page, 'Set comparison reference').click();
  await rowButton(page, 'E02').click();
  const compare = page.getByRole('region', {name: 'Event comparison'});
  await compare.getByText(/\+14\s*µs/).first().waitFor();
  assert.match(await compare.innerText(), /E01/);
  assert.match(await compare.innerText(), /E02/);
  await btn(page, 'Details').click();
  assert.equal(await btn(page, 'Details').getAttribute('aria-pressed'), 'true');
  assert.match(await compare.innerText(), /\+14\s*µs/);
  await btn(page, 'Timing').click();
  assert.ok(await radio(page, 'E02').isChecked());
  await btn(page, 'Clear comparison reference').click();
  await btn(page, 'Set comparison reference').waitFor();
  assert.equal(await rowButton(page, 'E02').getAttribute('aria-pressed'), 'true');
}));

test('Workspace context, pinned inspector and exported events identify the active capture subject', () => visit('linked', async page => {
  const inspector = page.getByRole('complementary', {name:'Inspector', exact:true});
  await inspector.getByText('E01 · Request issued', {exact:true}).waitFor();
  await btn(inspector, 'Pin inspector').click();
  await rowButton(page, 'E03').click();
  await inspector.getByRole('heading', {name:'Captured state'}).waitFor();
  await inspector.getByText('E01 · Request issued', {exact:true}).waitFor();
  await btn(inspector, 'Unpin inspector').click();
  await inspector.getByText('E03 · Worker started', {exact:true}).waitFor();
  await btn(page, 'Toggle event log').click();
  const panel = page.getByRole('region', {name:'Event log', exact:true});
  const [download] = await Promise.all([
    page.waitForEvent('download'), btn(panel, 'Export session JSON').click()
  ]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const session = JSON.parse(Buffer.concat(chunks));
  assert.ok(session.events.some(event => event.api === 'linked' && event.event === 'capture.select' && event.detail.includes('E03')));
}));

test('References expose verified models, searchable evidence and recoverable filters', () => visit('references', async page => {
  const query = page.getByRole('searchbox', {name: 'Search references'});
  const family = page.getByRole('combobox', {name: 'Filter by family'});
  const count = page.getByRole('status', {name: 'Reference count'});
  const names = await page.getByRole('main').getByRole('radio').count();
  assert.ok(names >= 40);
  await query.fill('Figma');
  await page.getByRole('radio', {name:'Figma', exact:true}).check();
  await page.getByRole('heading', {name:'Figma', exact:true}).waitFor();
  for (const name of ['Observed workflow','Possible GUI3 use']) {
    await page.getByRole('heading', {name}).waitFor();
  }
  const source = page.getByRole('link', {name: 'Official source for Figma'});
  assert.equal(new URL(await source.getAttribute('href')).hostname, 'help.figma.com');
  assert.match(await count.innerText(), new RegExp('of ' + names));
  await query.fill('xxx-no-matching-design');
  await page.getByRole('heading', {name:'No matching references'}).waitFor();
  assert.equal(await source.count(), 0);
  const reset = btn(page, 'Reset filters');
  await reset.click();
  await family.selectOption({index: 1});
  const filtered = await page.getByRole('main').getByRole('radio').count();
  assert.ok(filtered > 0 && filtered < names);
  await reset.click();
  assert.equal(await page.getByRole('main').getByRole('radio').count(), names);
  const linked = studies.find(item => item.demo?.route === 'linked');
  assert.ok(linked, 'at least one reference has a matching live example');
  await page.getByRole('radio', {name:linked.app, exact:true}).check();
  await btn(page, 'Try in the Atlas').click();
  await page.waitForURL(/#\/linked$/);
  await page.getByRole('radiogroup', {name:'Timeline events'}).waitFor();
}));

test('Every listed app has a selectable detail, distinct evidence and GUI3 application text, and a source link', () => visit('references', async page => {
  const index = page.getByRole('radiogroup', {name:'Choose a reference'});
  const apps = await index.getByRole('radio').evaluateAll(inputs =>
    inputs.map(input => input.labels[0].innerText.trim())
  );
  assert.equal(new Set(apps).size, apps.length);
  assert.ok(apps.length >= 40);
  for (const app of apps) {
    await index.getByRole('radio', {name:app, exact:true}).check();
    const reference = page.getByRole('article', {name:app + ' reference', exact:true});
    await reference.getByRole('heading', {name:app, exact:true}).waitFor();
    await reference.getByRole('heading', {name:'Observed workflow'}).waitFor();
    await reference.getByRole('heading', {name:'Possible GUI3 use'}).waitFor();
    const source = reference.getByRole('link', {name:'Official source for ' + app, exact:true});
    assert.equal(new URL(await source.getAttribute('href')).protocol, 'https:');
    const data = studies.find(item => item.app === app);
    assert.equal(await source.getAttribute('href'), data.url);
    assert.equal(await btn(reference, 'Try in the Atlas').count(), data.demo ? 1 : 0);
  }
}));

test('Touch layout keeps reference navigation and linked controls reachable at 320 px', () => visit('references', async page => {
  const inspector = btn(page, 'Toggle inspector');
  await inspector.click();
  const drawer = page.getByRole('dialog', {name: 'Feature inspector'});
  await drawer.getByLabel('Density', {exact:true}).selectOption('touch');
  await page.keyboard.press('Escape');
  await drawer.waitFor({state:'hidden'});
  const chooser = page.getByRole('combobox', {name:'Choose a reference'});
  await chooser.selectOption({label:'Figma'});
  await page.getByRole('link', {name:'Official source for Figma'}).waitFor();
  await chooser.selectOption({label:studies.find(item => item.demo?.route === 'linked').app});
  await btn(page, 'Try in the Atlas').click();
  await page.getByRole('radiogroup', {name: 'Timeline events'}).waitFor();
  await rowButton(page, 'E04').click();
  assert.ok(await radio(page, 'E04').isChecked());

  for (const width of [320, 360, 520, 768, 1024, 1440]) {
    await page.setViewportSize({width, height: 840});
    for (const route of ['linked', 'references']) {
      await page.goto(url + '#/' + route);
      const surface = route === 'linked'
        ? page.getByRole('radiogroup', {name:'Timeline events'})
        : page.getByRole('searchbox', {name:'Search references'});
      await surface.waitFor();
      const overflows = await page.evaluate(() =>
        [document.documentElement, document.querySelector('main'), document.querySelector('.topbar')].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => ({element:el.tagName, used:el.scrollWidth, available:el.clientWidth}))
      );
      assert.deepEqual(overflows, [], width + 'px ' + route + ' overflows its shell');
    }
  }
}, {width:320, height:840}));

test('Explorer and quick open expose both Atlas routes as navigable destinations', () => visit('catalog', async page => {
  for (const [route, heading] of [['linked','Linked inspection'], ['references','Design references']]) {
    const explorer = page.getByRole('complementary', {name:'Feature explorer', exact:true});
    await btn(explorer, heading).click();
    await page.waitForURL(url + '#/' + route);
    await page.getByRole('main').getByRole('heading', {level:1, name:heading}).waitFor();
    await page.goto(url + '#/catalog');
    await btn(page, 'Quick open').click();
    const palette = page.getByRole('dialog', {name:'Quick open', exact:true});
    await palette.getByRole('combobox').fill(heading);
    await palette.getByRole('option', {name: new RegExp(heading, 'i')}).waitFor();
    await page.keyboard.press('Enter');
    await page.waitForURL(url + '#/' + route);
    await page.getByRole('main').getByRole('heading', {level:1, name:heading}).waitFor();
    await page.goto(url + '#/catalog');
  }
}));

test('Keyboard splitters expose and update actual docked pane sizes', () => visit('catalog', async page => {
  for (const [name, side, key] of [['Explorer width','Feature explorer','ArrowRight'], ['Inspector width','Inspector','ArrowLeft']]) {
    const splitter = page.getByRole('separator', {name, exact:true});
    const pane = page.getByRole('complementary', {name:side, exact:true});
    const before = (await pane.boundingBox()).width;
    const previous = await splitter.getAttribute('aria-valuenow');
    assert.ok(previous && Number.isFinite(Number(previous)), 'screen-reader splitter value');
    await splitter.focus();
    await page.keyboard.press(key);
    assert.notEqual(await splitter.getAttribute('aria-valuenow'), previous);
    assert.ok((await pane.boundingBox()).width > before, 'Arrow moves the divider toward ' + key);
  }
  await page.setViewportSize({width:360, height:840});
  assert.equal(await page.getByRole('separator', {name:'Explorer width'}).isVisible(), false);
  assert.equal(await page.getByRole('separator', {name:'Inspector width'}).isVisible(), false);
}));

test('Pane drag, numeric entry, clamping, persistence and reset agree', () => visit('catalog', async page => {
  const divider = page.getByRole('separator', {name:'Explorer width', exact:true});
  const width = () => divider.getAttribute('aria-valuenow').then(Number);
  const initial = await width();
  const box = await divider.boundingBox();
  const x = box.x + box.width / 2, y = box.y + 36;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 32, y, {steps:4});
  await page.mouse.up();
  assert.equal(await width(), initial + 32);

  await btn(page, 'Resize panes').click();
  const group = page.getByRole('group', {name:'Pane widths'});
  const input = group.getByRole('spinbutton', {name:'Explorer width in pixels'});
  await input.fill(String(initial + 9));
  await input.press('Enter');
  assert.equal(await width(), initial + 9);
  await btn(group, 'Increase Explorer width by one pixel').click();
  assert.equal(await width(), initial + 10);
  await input.fill('1');
  await input.press('Enter');
  assert.equal(await width(), Number(await divider.getAttribute('aria-valuemin')));

  await page.reload();
  assert.equal(await width(), Number(await divider.getAttribute('aria-valuemin')));
  await divider.focus();
  await page.keyboard.press('0');
  assert.equal(await width(), initial);
}));

test('Part inspection in another feature preserves the pinned subject until explicit unpin', () => visit('api/BasePressable', async page => {
  const inspector = page.getByRole('complementary', {name:'Inspector',exact:true});
  await btn(inspector, 'Pin inspector').click();
  await page.locator('[data-entry="Icon"]').click();
  await page.waitForURL(url + '#/api/Icon');
  await page.getByLabel('Specimen mode').selectOption('Inspect parts');
  await btn(page, 'Preview copy').click();
  await btn(inspector, 'Unpin inspector').waitFor();
  await inspector.getByText('BasePressable', {exact:true}).first().waitFor();
  await btn(inspector, 'Unpin inspector').click();
  await inspector.getByText('Icon', {exact:true}).first().waitFor();
}));

if (engine === 'chromium') {
  test('Linked inspection and design references meet automated WCAG A/AA checks in four themes', () => visit('linked', async page => {
    const failures = [];
    for (const route of ['linked', 'references']) {
      await page.goto(url + '#/' + route);
      await page.getByLabel('Theme', {exact:true}).waitFor();
      if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({path:axePath});
      if (route === 'linked') {
        await btn(page, 'Set comparison reference').click();
        await rowButton(page, 'E03').click();
      }
      for (const theme of themes) {
        await page.getByLabel('Theme', {exact:true}).selectOption(theme);
        const issues = await page.evaluate(async () => {
          const result = await window.axe.run(document, {runOnly:{type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
          return result.violations.map(rule => ({id:rule.id, impacted:rule.nodes.slice(0,5).map(n => [n.target,n.failureSummary])}));
        });
        if (issues.length) failures.push({route,theme,issues});
      }
    }
    assert.deepEqual(failures, [], 'axe findings ' + JSON.stringify(failures));
  }));
}
