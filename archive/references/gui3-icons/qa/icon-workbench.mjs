import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium, firefox } from 'playwright';

const version = readFileSync(new URL('../VERSION', import.meta.url), 'utf8').trim();
const artifact = process.env.GUI3_ICON_FULL_HTML ? pathToFileURL(process.env.GUI3_ICON_FULL_HTML)
  : new URL(`../dist/gui3-app-icon-atlas-v${version}.html`, import.meta.url);
const engine = process.env.GUI3_BROWSER ?? 'chromium';
let browser;
before(async () => { browser = await ({chromium, firefox})[engine].launch({headless:true, executablePath:process.env.GUI3_BROWSER_PATH || undefined}); });
after(async () => { await browser?.close(); });

test('Full catalog selection, pinned copy subject, density, pane widths and retained icon ID', async () => {
  const context = await browser.newContext({offline:true,viewport:{width:1440,height:900}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  try {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {
        writeText: async value => { document.documentElement.dataset.testClipboard = value; }
      }});
    });
    await page.goto(artifact.href);
    const cells = page.locator('#specimenGrid .glyph-cell');
    const selected = cells.nth(1), next = cells.nth(2);
    const firstName = await selected.getAttribute('data-glyph'), secondName = await next.getAttribute('data-glyph');
    const name = page.locator('.inspector-element-name h3');
    await selected.click();
    await page.locator('#btnPinGlyph').click();
    await next.click();
    assert.equal(await next.getAttribute('aria-pressed'),'true');
    assert.equal(await name.textContent(),firstName);
    await page.locator('#inspCopyJsxBtn').click();
    assert.equal(await page.locator('html').getAttribute('data-test-clipboard'), '<Icon name="' + firstName + '" slot="standard" />');
    await page.locator('#btnPinGlyph').click();
    assert.equal(await name.textContent(),secondName);
    assert.ok((await page.locator('#statusActiveSlug').textContent()).includes(secondName));
    const slots = page.locator('#gui3Placement');
    assert.equal(await slots.getAttribute('data-slug'),secondName);

    await page.locator('.atlas-layout summary').click();
    const sash = page.locator('[data-atlas-sash="explorer"]');
    const width = () => page.locator('#explorerEl').evaluate(el => Math.round(el.getBoundingClientRect().width));
    assert.equal(await width(),320);
    for (const [side,delta] of [['explorer',24], ['inspector',-24]]) {
      const grip = page.locator('[data-atlas-sash="'+side+'"]');
      const before = Number(await grip.getAttribute('aria-valuenow'));
      const box = await grip.boundingBox();
      const x = box.x + box.width/2, y = box.y + box.height/2;
      await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+delta,y,{steps:5}); await page.mouse.up();
      assert.equal(Number(await grip.getAttribute('aria-valuenow')),before+24);
      await grip.press('0');
    }
    await sash.focus(); await sash.press('Shift+ArrowRight');
    assert.equal(await width(),336);
    await page.locator('[data-atlas-width="explorer"]').fill('360');
    await page.locator('[data-atlas-width="explorer"]').press('Enter');
    assert.equal(await width(),360);
    for (const theme of ['light','dark','hc-light','hc-dark']) {
      await page.locator('#themeSelect').selectOption(theme);
      for (const density of ['compact','comfortable','touch']) {
        await page.locator('#atlasDensity').selectOption(density);
        await page.waitForFunction(({theme,density}) => document.body.dataset.gui3Theme===theme && document.body.dataset.gui3Density===density,{theme,density});
      }
    }
    await page.reload();
    assert.equal(await width(),360);
    assert.equal(await page.locator('body').getAttribute('data-gui3-density'),'touch');
    await page.locator('.atlas-layout summary').click();
    await page.locator('[data-atlas-reset-widths]').click();
    assert.equal(await width(),320);
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
});
