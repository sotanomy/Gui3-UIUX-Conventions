// Executor 03 independent probe for N07.WORKSPACE (Iteration 0013).
// Usage: node n07-probe.mjs <atlas.html> <playwright-core dir> <out.json> <mode>
// mode: control | lost-focus | lost-selection | skipped-observation
// Faults are injected at runtime (init script / harness omission) so the Atlas
// bytes stay unchanged and the digest check cannot be the reason for failure.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const [html, pwDir, out, mode = 'control'] = process.argv.slice(2);
const { chromium, firefox } = createRequire(pwDir + '/')('playwright-core');
const REQUIRED = ['restoredSearch', 'focusReturned'];
const sha256 = createHash('sha256').update(await readFile(html)).digest('hex');
const report = { probe: 'N07.WORKSPACE', mode, atlasSha256: sha256, viewport: '320 sidebar / 1200x820', engines: {} };

const faults = {
  // Something steals focus right after the chooser closes.
  'lost-focus': () => document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setTimeout(() => document.activeElement && document.activeElement.blur(), 0);
  }, true),
  // Selection memory is dropped when returning to Workspace: the host resets
  // the nested bar to another child view (buttons are icon-only, so match on
  // aria-label / data-*-id, not textContent).
  'lost-selection': () => document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button[data-primary-id="workspace"]');
    if (b && e.isTrusted)
      setTimeout(() => {
        const other = [...document.querySelectorAll('button[data-child-id]')].find((n) => n.dataset.childId !== 'search');
        if (other) other.click();
      }, 0);
  }, true),
};

for (const [engine, type] of Object.entries({ chromium, firefox })) {
  const r = (report.engines[engine] = { facts: {}, verdict: 'FAIL' });
  const browser = await type.launch();
  try {
    r.version = browser.version();
    const ctx = await browser.newContext({ offline: true, viewport: { width: 1200, height: 820 } });
    if (faults[mode]) await ctx.addInitScript(faults[mode]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(html).href);
    const btn = (name) => page.getByRole('button', { name, exact: true });
    await page.getByRole('combobox', { name: 'Sidebar width' }).selectOption('320');
    const search = btn('Search');
    await search.focus();
    await search.press('Enter');
    await btn('Analysis').click();
    await btn('Workspace').click();
    await page.waitForTimeout(50);
    r.facts.restoredSearch = (await search.getAttribute('aria-pressed')) === 'true';
    const chooser = btn('Choose Workspace view');
    await chooser.focus();
    await chooser.press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForTimeout(50);
    if (mode !== 'skipped-observation') {
      r.facts.focusReturned = await chooser.evaluate((el) => el === document.activeElement && el.getBoundingClientRect().width > 0);
      r.activeElement = await page.evaluate(() => {
        const a = document.activeElement;
        return a ? `${a.tagName.toLowerCase()}${a.getAttribute('aria-label') ? '[aria-label="' + a.getAttribute('aria-label') + '"]' : ''}` : null;
      });
    }
    r.pageErrors = errors.length;
    // Evaluate against the required-fact contract, not against whatever was observed.
    r.missing = REQUIRED.filter((f) => !(f in r.facts));
    r.falseFacts = REQUIRED.filter((f) => r.facts[f] === false);
    r.verdict = r.missing.length || r.falseFacts.length || errors.length ? 'FAIL' : 'PASS';
    r.reason = r.missing.length ? 'missing required observation: ' + r.missing.join(',')
      : r.falseFacts.length ? 'assertion false: ' + r.falseFacts.join(',') : 'all required facts true';
  } catch (e) {
    r.reason = 'error: ' + e.message.split('\n')[0];
  } finally {
    await browser.close();
  }
  console.log(engine, r.version, mode, r.verdict, '-', r.reason, r.activeElement ? '(active=' + r.activeElement + ')' : '');
}
await writeFile(out, JSON.stringify(report, null, 2) + '\n');
process.exitCode = Object.values(report.engines).every((e) => e.verdict === 'PASS') ? 0 : 1;
