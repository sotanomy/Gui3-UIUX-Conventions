// Exercise the published offline HTML in isolation. Pass the release HTML as the first argument.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, firefox } from 'playwright-core';

const root = fileURLToPath(new URL('../', import.meta.url));
const file = resolve(process.argv[2] ?? resolve(root, 'artifacts/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html'));
const report = {
  scope: 'Host CSS variable injection into the mounted offline Atlas and its portaled Filter dialog.',
  reproduction: 'node qa/host-theme.mjs artifacts/GUI3-N10-Table-Atlas-0.1.0-alpha.2.html',
  file: basename(file), sha256: createHash('sha256').update(await readFile(file)).digest('hex'),
  offline: true, nativeCodeOSS: false, engines: {}
};
const backgrounds = {
  editor: 'rgb(234, 241, 246)', input: 'rgb(228, 238, 245)', widget: 'rgb(223, 236, 243)', widgetAfter: 'rgb(209, 227, 239)'
};

for (const [name, engine] of Object.entries({ chromium, firefox })) {
  const browser = await engine.launch({ executablePath: process.env[name.toUpperCase() + '_EXECUTABLE'] || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1060, height: 760 }, offline: true });
    await page.goto(pathToFileURL(file).href);
    const table = page.locator('.g3-table').first();
    await table.waitFor();
    await table.evaluate((element, colors) => {
      const host = element.closest('.gui3-root');
      host.style.setProperty('--vscode-editor-background', colors.editor);
      host.style.setProperty('--vscode-input-background', colors.input);
      host.style.setProperty('--vscode-editorWidget-background', colors.widget);
    }, backgrounds);
    const toolbar = table.getByRole('toolbar');
    const backgroundOf = locator => locator.evaluate(node => node.ownerDocument.defaultView.getComputedStyle(node).backgroundColor);
    const observed = {
      editor: await backgroundOf(table), toolbar: await backgroundOf(toolbar),
      input: await backgroundOf(toolbar.locator('input[type="search"]'))
    };
    const trigger = toolbar.getByRole('button', { name: 'Filter', exact: true });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Filter rows' });
    await dialog.waitFor();
    observed.widget = await backgroundOf(dialog);
    observed.portal = await dialog.evaluate(node => Boolean(node.closest('[data-gui3-portal]')));
    observed.position = await dialog.evaluate(node => node.ownerDocument.defaultView.getComputedStyle(node).position);
    await table.evaluate((element, color) => element.closest('.gui3-root').style.setProperty('--vscode-editorWidget-background', color), backgrounds.widgetAfter);
    await page.waitForFunction(color => {
      const dialog = document.querySelector('[role="dialog"].gt-command-panel');
      return dialog && getComputedStyle(dialog).backgroundColor === color;
    }, backgrounds.widgetAfter);
    observed.widgetAfter = await backgroundOf(dialog);
    await page.keyboard.press('Escape');
    observed.focusReturned = await trigger.evaluate(node => node.ownerDocument.activeElement === node);
    assert.deepEqual(observed, {
      editor: backgrounds.editor, toolbar: backgrounds.editor, input: backgrounds.input,
      widget: backgrounds.widget, portal: true, position: 'fixed', widgetAfter: backgrounds.widgetAfter, focusReturned: true
    });
    report.engines[name] = { version: browser.version(), observed, status: 'passed' };
  } finally { await browser.close(); }
}
await writeFile(resolve(root, 'evidence/host-theme-qa.json'), JSON.stringify(report, null, 2) + '\n');
console.log('Passed offline host-theme overrides in Chromium and Firefox.');
