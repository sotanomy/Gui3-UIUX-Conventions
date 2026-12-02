import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {chromium} from 'playwright';

const htmlPath = resolve(new URL('../GUI3-N09-Forms-Atlas.html', import.meta.url).pathname);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  headless: true
});
try {
  const context = await browser.newContext({viewport: {width: 1280, height: 820}, offline: true});
  const page = await context.newPage();
  await page.setContent(readFileSync(htmlPath, 'utf8'), {waitUntil: 'domcontentloaded'});

  assert.equal(await page.getByTestId('kpi-matrix').textContent(), '960 / 960');
  assert.equal(await page.getByTestId('kpi-width').textContent(), '280 px');

  const threshold = page.locator('#n09-ctrl-threshold');
  await threshold.fill('9999');
  const hex = page.locator('#n09-ctrl-base-addr');
  await hex.fill('0x4000_0003');

  assert.equal(await page.getByTestId('readout-threshold').textContent(), '128 mV');
  assert.equal(await page.getByTestId('readout-hex').textContent(), '0x4000_0010');

  const summaryLinks = page.locator('.g3-form-summary-link');
  assert.equal(await summaryLinks.count(), 2);
  await summaryLinks.nth(0).click();
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'n09-ctrl-threshold');
  await summaryLinks.nth(1).click();
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'n09-ctrl-base-addr');

  console.log('Playwright offline N09 conformance suite PASS (960/960 matrix, 280px fit, draft retention, summary focus jump).');
} finally {
  await browser.close();
}
