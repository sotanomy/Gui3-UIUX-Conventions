import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium, firefox } from 'playwright';

const version = readFileSync(new URL('../VERSION', import.meta.url), 'utf8').trim();
const artifact = process.env.GUI3_ICON_REACT_HTML
  ? pathToFileURL(process.env.GUI3_ICON_REACT_HTML)
  : new URL(`../dist/gui3-app-icon-atlas-v${version}-react.html`, import.meta.url);
const engine = process.env.GUI3_BROWSER ?? 'chromium';
const engines = { chromium, firefox };
assert.ok(Object.hasOwn(engines, engine), 'GUI3_BROWSER must be chromium or firefox');
let browser;

before(async () => {
  browser = await engines[engine].launch({ executablePath: process.env.GUI3_BROWSER_PATH || undefined });
});
after(async () => { await browser?.close(); });

async function workbench(t) {
  const context = await browser.newContext({ offline: true, viewport: { width: 1440, height: 860 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  t.after(async () => { await context.close(); assert.deepEqual(errors, []); });
  await page.goto(artifact.href);
  await page.locator('.atlas-icon-row').first().waitFor();
  return page;
}

test('React selection follows activation, pins an inspector subject and reveals keyboard search results', async t => {
  const page = await workbench(t);
  const rows = page.locator('.atlas-icon-row');
  const subject = page.locator('#atlas-inspector h3');
  const first = rows.nth(2);
  const second = rows.nth(3);
  const firstId = await first.getAttribute('data-glyph');
  const secondId = await second.getAttribute('data-glyph');

  await first.press('Enter');
  assert.equal(await subject.innerText(), firstId);
  await second.hover();
  await second.focus();
  assert.equal(await subject.innerText(), firstId);
  await page.getByRole('button', { name: 'Pin inspected icon', exact: true }).click();
  await second.click();
  assert.equal(await subject.innerText(), firstId);
  assert.equal(await second.getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Scales', exact: true }).click();
  assert.equal(await page.locator('.atlas-scales [aria-pressed=true]').innerText(), secondId);
  await page.getByRole('button', { name: 'Unpin inspected icon', exact: true }).click();
  assert.equal(await subject.innerText(), secondId);

  await page.keyboard.press('Control+k');
  const search = page.getByRole('combobox', { name: /Search 1,300/ });
  await search.fill('register-database');
  const active = await search.getAttribute('aria-activedescendant');
  assert.equal(active, 'palette-register-database');
  await search.press('Enter');
  await page.waitForFunction(() => document.activeElement?.dataset.glyph === 'register-database');
  assert.equal(await subject.innerText(), 'register-database');
});

test('React pane sashes receive pointer drags, keyboard increments and persistent numeric widths', async t => {
  const page = await workbench(t);
  const widthOf = side => page.locator(`#atlas-${side}`).evaluate(el => Math.round(el.getBoundingClientRect().width));
  for (const [side, initial, delta] of [['explorer', 320, 48], ['inspector', 280, -48]]) {
    assert.equal(await widthOf(side), initial);
    const sash = page.getByRole('separator', { name: `Resize ${side}`, exact: true });
    const box = await sash.boundingBox();
    assert.ok(box && box.width >= 6);
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const hit = await page.evaluate(({x, y}) => document.elementFromPoint(x, y)?.dataset.atlasSash, {x, y});
    assert.equal(hit, side, `${side} grip receives the pointer`);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + delta, y, {steps: 6});
    await page.mouse.up();
    assert.equal(await widthOf(side), initial + 48);
    assert.equal(await sash.getAttribute('aria-valuenow'), String(initial + 48));
    await sash.press(side === 'explorer' ? 'Shift+ArrowRight' : 'Shift+ArrowLeft');
    assert.equal(await widthOf(side), initial + 64);
  }
  await page.getByText('Pane widths', {exact: true}).click();
  const input = page.getByRole('spinbutton', {name: 'Explorer width'});
  await input.fill('345');
  await input.press('Enter');
  assert.equal(await widthOf('explorer'), 345);
  await page.reload();
  await page.locator('#atlas-explorer').waitFor();
  assert.equal(await widthOf('explorer'), 345);
  assert.equal(await widthOf('inspector'), 344);
  await page.getByText('Pane widths', {exact: true}).click();
  await page.getByRole('button', {name: 'Reset pane widths'}).click();
  assert.equal(await widthOf('explorer'), 320);
  assert.equal(await widthOf('inspector'), 280);
});

test('React appearance supports twelve profiles and touch drawers at 320 CSS pixels', async t => {
  const page = await workbench(t);
  const theme = page.getByLabel('Workbench color theme');
  const density = page.getByLabel('Content density');
  // Back-to-back keyboard changes may interrupt an earlier transition before its animation starts.
  await theme.evaluate(select => {
    for (const value of ['dark', 'light', 'hc-light', 'hc-dark']) {
      select.value = value;
      select.dispatchEvent(new Event('change', {bubbles: true}));
    }
  });
  await page.waitForFunction(() => document.body.dataset.gui3Theme === 'hc-dark');
  for (const appearance of ['light', 'dark', 'hc-light', 'hc-dark']) {
    await theme.selectOption(appearance);
    for (const size of ['compact', 'comfortable', 'touch']) {
      await density.selectOption(size);
      await page.waitForFunction(([appearance, size]) => document.body.dataset.gui3Theme === appearance
        && document.body.dataset.gui3Density === size, [appearance, size]);
    }
  }
  await page.reload();
  assert.equal(await density.inputValue(), 'touch');
  assert.equal(await theme.inputValue(), 'hc-dark');
  await page.setViewportSize({width: 320, height: 720});
  assert.equal(await page.getByRole('separator').count(), 0);
  for (const [button, region] of [['Toggle inspector', '#atlas-inspector'], ['Toggle sidebar', '#atlas-explorer']]) {
    await page.getByRole('button', {name: button, exact: true}).click();
    await page.locator(`${region}:popover-open`).waitFor();
    await page.keyboard.press('Escape');
    await page.locator(region).waitFor({state: 'hidden'});
  }
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
});
