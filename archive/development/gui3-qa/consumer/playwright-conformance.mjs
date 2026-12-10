import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { attachQaHarnessToPage, runAxeAudit, captureAndCompareVisual } from '@gui3/qa/browser';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });

try {
  const context = await browser.newContext({
    viewport: { width: 960, height: 540 },
    deviceScaleFactor: 1,
    offline: true,
    reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  await page.goto(pathToFileURL(resolve(here, 'n13-offline-visual-fixture.html')).href);
  const qa = await attachQaHarnessToPage(page);
  const snap = await qa.inspect();
  assert.equal(snap.computedTokens['--gui3-popover-header-shift'], '0px');
  const a11y = await qa.auditA11yTree();
  assert.equal(a11y.ok, true);
  const axePath = require.resolve('axe-core/axe.min.js');
  const axe = await runAxeAudit(page, axePath, 'n13-light-compact');
  assert.equal(axe.ok, true);
  const basePng = readFileSync(resolve(here, '../evidence/light-plus-baseline.png'));
  const diff = await captureAndCompareVisual(page, basePng);
  assert.equal(diff.ok, true);
  console.log('Playwright + axe-core + @gui3/qa standalone conformance passed:', { snap: snap.attributes, axePassed: axe.passedRules, drift: diff.mismatchPercent });
} finally {
  await browser.close();
}
