#!/usr/bin/env node
/**
 * Cross-browser Playwright runner (Chromium + Firefox) for external CI environments.
 * Usage: npx playwright install chromium firefox && node qa/playwright-cross-browser.mjs
 */
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const atlasUrl = pathToFileURL(join(root, 'GUI3-N11-Charts-Atlas.html')).href;

const { chromium, firefox } = await import('playwright');

for (const [name, browserType] of [['chromium', chromium], ['firefox', firefox]]) {
  const browser = await browserType.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await page.goto(`${atlasUrl}#decisions`);
    await page.waitForSelector('.gui3-chart-stage canvas');

    // Keyboard readout verification
    await page.goto(`${atlasUrl}#keyboard`);
    const stage = page.locator('.gui3-chart-stage');
    await stage.click();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    const live = await page.locator('.gui3-chart-sr-only[role="status"]').textContent();
    assert.ok(live && live.includes('win-1'), `${name}: expected keyboard readout for win-1, got ${live}`);
    assert.equal(pageErrors.length, 0, `${name} page errors: ${pageErrors.join('; ')}`);
    console.log(`${name}: passed offline load, canvas render, and keyboard readout (${browser.version()}).`);
  } finally {
    await browser.close();
  }
}
