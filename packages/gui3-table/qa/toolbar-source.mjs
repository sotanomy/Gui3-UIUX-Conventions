// Supplemental source fixture. The release gates use the independent packed consumer in verify.mjs.
import assert from 'node:assert/strict';
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium, firefox } from 'playwright-core';

const project = fileURLToPath(new URL('../', import.meta.url));
const directory = await mkdtemp(join(tmpdir(), 'gui3-toolbar-source-'));
const widths = [320, 529, 530, 531, 734, 735, 736, 920];
const heights = { compact: 40, comfortable: 44, touch: 52 };

async function run(page) {
  const pane = page.locator('#pane');
  const toolbar = page.getByRole('toolbar');
  const measurements = [];
  for (const [density, height] of Object.entries(heights)) {
    for (const width of widths) {
      await pane.evaluate((element, { width, density }) => {
        element.style.width = width + 'px';
        element.dataset.gui3Density = density;
      }, { width, density });
      const expectedMode = width <= 530 ? 'icons' : width <= 735 ? 'short' : 'full';
      await page.waitForFunction(value => document.querySelector('.gt-toolbar')?.dataset.widthMode === value, expectedMode);
      const actual = await toolbar.evaluate(element => {
        const toolbar = element.getBoundingClientRect();
        const controls = [...element.querySelectorAll('[data-grid-command]')].map(control => control.getBoundingClientRect());
        return {
          rowHeight: toolbar.height, toolbarWidth: element.clientWidth, scrollWidth: element.scrollWidth,
          searchWidth: controls[0].width, searchHeight: controls[0].height, triggerWidths: controls.slice(1).map(r => r.width),
          singleLine: controls.every(r => r.top >= toolbar.top && r.bottom <= toolbar.bottom)
        };
      });
      assert.equal(actual.scrollWidth, width);
      assert.equal(actual.rowHeight, height);
      assert.ok(actual.singleLine && actual.searchWidth > 35);
      measurements.push({ width, density, expectedMode, ...actual });
    }
  }
  await pane.evaluate(e => { e.style.width = '320px'; e.dataset.gui3Density = 'compact'; });
  const header = page.locator('#header');
  const initial = (await header.boundingBox()).y;
  const filter = page.getByRole('button', { name: 'Filter', exact: true });
  await filter.click();
  const dialog = page.getByRole('dialog', { name: 'Filter rows' });
  await dialog.getByLabel('Filter value').selectOption('Warning');
  const headerShift = (await header.boundingBox()).y - initial;
  assert.equal(headerShift, 0);
  await page.keyboard.press('Escape');
  const escapeRestoredFocus = await filter.evaluate(button => button === button.ownerDocument.activeElement);
  assert.ok(escapeRestoredFocus);
  await page.getByRole('button', { name: 'Sort', exact: true }).click();
  await page.getByLabel('Add sort column').selectOption('status');
  await page.getByLabel('Add sort column').selectOption('id');
  await page.getByRole('button', { name: 'Move Register ID earlier' }).click();
  const query = JSON.parse(await page.locator('output').textContent());
  assert.deepEqual(query.sorting.map(rule => rule.id), ['id', 'status']);
  assert.equal(query.filters.status, 'Warning');
  return { measurements, headerShift, escapeRestoredFocus, resultingQuery: query };
}

try {
  const compiled = await build({
    absWorkingDir: project, entryPoints: ['qa/toolbar-source-fixture.tsx'], outfile: 'fixture.js',
    platform: 'browser', target: 'es2022', format: 'iife', jsx: 'automatic', bundle: true,
    minify: true, write: false, define: { 'process.env.NODE_ENV': '"production"' }
  });
  const css = compiled.outputFiles.find(file => file.path.endsWith('.css')).text;
  const js = compiled.outputFiles.find(file => file.path.endsWith('.js')).text;
  const filename = join(directory, 'toolbar.html');
  await writeFile(filename, `<!doctype html><html lang="en"><head><title>Toolbar fixture</title><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
  const report = { scope: 'Supplemental isolated toolbar built from source; release acceptance uses the packed consumer.',
    reproduction: 'node qa/toolbar-source.mjs', sourceDigests: {}, viewport: [1000, 660], offline: true, engines: {} };
  for (const name of ['src/Toolbar.tsx', 'src/toolbar.css', 'qa/toolbar-source-fixture.tsx']) {
    report.sourceDigests[name] = createHash('sha256').update(await readFile(join(project, name))).digest('hex');
  }
  for (const [name, engine] of Object.entries({ chromium, firefox })) {
    const browser = await engine.launch({ executablePath: process.env[name.toUpperCase() + '_EXECUTABLE'] || undefined, headless: true });
    try {
      const page = await browser.newPage({ viewport: { width: 1000, height: 660 }, offline: true });
      await page.goto(pathToFileURL(filename).href);
      await page.getByRole('toolbar').waitFor();
      report.engines[name] = { version: browser.version(), ...await run(page) };
    } finally { await browser.close(); }
  }
  const output = join(project, 'evidence/toolbar-source-qa.json');
  await writeFile(output, JSON.stringify(report, null, 2) + '\n');
  console.log('Passed toolbar source checks in Chromium and Firefox.');
} finally { await rm(directory, { recursive: true, force: true }); }
