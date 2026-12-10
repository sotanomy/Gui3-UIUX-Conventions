import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

const chooser = new URL('./GUI3-N06-Scenario-Atlas.html', import.meta.url);
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const report = {
  chooserSha256: hash(await readFile(chooser)),
  tableAtlasSha256: hash(await readFile(new URL('./embedded/n10.html', import.meta.url))),
  engines: {},
};

for (const [name, engine] of Object.entries({ chromium, firefox })) {
  const browser = await engine.launch({ executablePath: process.env[name.toUpperCase() + '_EXECUTABLE'] || undefined });
  try {
    const context = await browser.newContext({ offline: true, viewport: { width: 1200, height: 800 } });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const routes = [], errors = [], network = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('request', request => {
      if (/^https?:/.test(request.url())) network.push(request.url());
    });
    for (const entry of ['#package=N10', '#decision=table-data']) {
      await page.goto(chooser.href + entry);
      const link = page.getByRole('link', { name: 'Open N10 Table Atlas', exact: true });
      await link.focus();
      await link.press('Enter');
      await page.getByRole('heading', { name: 'Register explorer', exact: true }).waitFor();
      assert.equal(new URL(page.url()).searchParams.get('atlas'), 'n10');
      await page.reload();
      await page.getByRole('heading', { name: 'Register explorer', exact: true }).waitFor();
      routes.push(entry);
    }
    await page.goto(chooser.href + '#package=N08');
    await page.getByRole('link', { name: 'Open N08 Tree Atlas', exact: true }).click();
    await page.getByRole('tree', { name: 'Register explorer' }).waitFor();
    routes.push('#package=N08');
    await page.goto(chooser.href + '#package=N09');
    await page.getByRole('link', { name: 'Open N09 Forms Atlas', exact: true }).click();
    await page.getByRole('heading', { name: /@gui3\/forms 0.1.0-alpha.1/ }).waitFor();
    routes.push('#package=N09');
    assert.deepEqual(errors, []);
    assert.deepEqual(network, []);
    report.engines[name] = { version: browser.version(), routes, errors, network };
    await context.close();
  } finally {
    await browser.close();
  }
}
const result = JSON.stringify(report, null, 2) + '\n';
await writeFile(new URL('./evidence/n10-routing.json', import.meta.url), result);
console.log(result);
