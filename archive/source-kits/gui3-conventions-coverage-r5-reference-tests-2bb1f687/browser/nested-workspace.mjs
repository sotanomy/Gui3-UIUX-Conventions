import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox } from 'playwright-core';

const [html, output] = process.argv.slice(2);
const target = pathToFileURL(html).href;
const report = { id: 'N07.WORKSPACE', sha256: createHash('sha256').update(await readFile(html)).digest('hex'), browsers: {} };
for (const [engine, type] of Object.entries({ chromium, firefox })) {
  const item = report.browsers[engine] = { outcome: 'fail' };
  let browser;
  try {
    const options = engine === 'chromium' && process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {};
    browser = await type.launch(options);
    item.version = browser.version();
    const context = await browser.newContext({ offline: true, viewport: { width: 1200, height: 820 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(5000);
    await page.goto(target);
    const button = name => page.getByRole('button', { name, exact: true });
    await page.getByRole('combobox', { name: 'Sidebar width' }).selectOption('320');
    const search = button('Search');
    await search.focus();
    await search.press('Enter');
    await button('Analysis').click();
    await button('Workspace').click();
    assert.equal(await search.getAttribute('aria-pressed'), 'true');
    const chooser = button('Choose Workspace view');
    await chooser.focus();
    await chooser.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await chooser.evaluate(el => el === el.ownerDocument.activeElement), true);
    assert.deepEqual(errors, []);
    Object.assign(item, { outcome: 'pass', restoredSearch: true, focusReturned: true, pageErrors: errors });
  } catch (error) {
    item.error = error.message;
    process.exitCode = 1;
  } finally {
    await browser?.close();
  }
  console.log(engine, item.outcome.toUpperCase(), report.id);
}
await writeFile(join(output, 'nested-workspace.json'), JSON.stringify(report, null, 2) + '\n');
