import { chromium, firefox } from 'playwright-core';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const qaDir = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const filepath = process.argv[2] || join(qaDir, '..', 'nested-activity-atlas', 'dist', 'GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0.html');
const tarballPath = process.argv[3] || process.env.N07_TARBALL || join(qaDir, '..', 'vendor', 'gui3-containers-0.1.0.tgz');

const htmlBytes = await readFile(resolve(filepath));
const tarballBytes = await readFile(resolve(tarballPath));
const expectedTarballSha = createHash('sha256').update(tarballBytes).digest('hex');
const fileUrl = pathToFileURL(resolve(filepath)).href;

const record = {
  file: 'GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0.html',
  bytes: htmlBytes.length,
  sha256: createHash('sha256').update(htmlBytes).digest('hex'),
  packageSha256: expectedTarballSha,
  browsers: {}
};

let failed = false;
for (const name of (process.env.BROWSERS ?? 'chromium,firefox').split(',')) {
  const browser = await ({ chromium, firefox })[name].launch({
    headless: true,
    executablePath: name === 'chromium' ? process.env.CHROMIUM_EXECUTABLE : undefined
  });
  const report = (record.browsers[name] = {
    version: browser.version(),
    checks: [],
    axe: [],
    errors: [],
    externalRequests: []
  });
  try {
    const context = await browser.newContext({ offline: true, viewport: { width: 1200, height: 820 } });
    context.on('page', p => p.on('pageerror', e => report.errors.push(e.message)));
    context.on('request', r => {
      if (/^https?:/.test(r.url())) report.externalRequests.push(r.url());
    });

    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    await page.goto(fileUrl);

    // 1. Verify package identity, archive name and embedded tarball SHA-256 in Atlas details
    await page.getByRole('button', { name: 'Atlas details' }).click();
    const detailsDialog = page.getByRole('dialog', { name: 'Nested activity bars' });
    await detailsDialog.waitFor();
    const detailsText = await detailsDialog.textContent();
    assert.ok(detailsText.includes('@gui3/containers@0.1.0'), 'Atlas details identifies @gui3/containers@0.1.0');
    assert.ok(detailsText.includes('gui3-containers-0.1.0.tgz'), 'Atlas details names gui3-containers-0.1.0.tgz');
    assert.ok(detailsText.includes(expectedTarballSha), 'Atlas details embeds actual tarball SHA-256');
    await page.getByRole('button', { name: 'Close Atlas details' }).click();
    await detailsDialog.waitFor({ state: 'hidden' });
    report.checks.push('package-identity-and-digest');

    // 2. Edit notes.md draft in the persistent editor slot
    await page.getByRole('navigation', { name: 'Open editor files' }).getByRole('button', { name: /notes\.md/ }).click();
    const notesEditor = page.getByRole('textbox', { name: 'Notes editor' });
    await notesEditor.fill('Retained nested activity draft for 0.1.0');

    // 3. Keyboard navigation on horizontal strip + chooser pin and selection
    const workspaceStrip = page.getByRole('toolbar', { name: 'Workspace views' });
    const explorerBtn = workspaceStrip.getByRole('button', { name: 'Explorer', exact: true });
    const searchBtn = workspaceStrip.getByRole('button', { name: 'Search', exact: true });
    await explorerBtn.focus();
    await explorerBtn.press('ArrowRight');
    await searchBtn.press('Enter');
    assert.equal(await searchBtn.getAttribute('aria-pressed'), 'true');
    assert.ok((await page.locator('footer.atlas-status').textContent()).includes('Workspace / Search'));

    const chooserTrigger = workspaceStrip.getByRole('button', { name: 'Choose Workspace view', exact: true });
    await chooserTrigger.click();
    const chooser = page.getByRole('dialog', { name: 'Workspace view chooser' });
    await chooser.waitFor();
    await chooser.getByRole('button', { name: 'Pin Run and Debug', exact: true }).click();
    await chooser.getByRole('button', { name: 'Run and Debug', exact: true }).click();
    await chooser.waitFor({ state: 'hidden' });
    assert.ok((await page.locator('footer.atlas-status').textContent()).includes('Workspace / Run and Debug'));
    report.checks.push('horizontal-strip-and-chooser-pin');

    // 4. Switch primary activity group via keyboard and verify remembered view + retained draft
    const primaryRail = page.getByRole('toolbar', { name: 'Primary activities' });
    const workspaceBtn = primaryRail.getByRole('button', { name: 'Workspace', exact: true });
    const analysisBtn = primaryRail.getByRole('button', { name: 'Analysis', exact: true });
    await workspaceBtn.focus();
    await workspaceBtn.press('ArrowDown');
    await analysisBtn.press('Space');
    assert.equal(await analysisBtn.getAttribute('aria-pressed'), 'true');
    assert.ok((await page.locator('footer.atlas-status').textContent()).includes('Analysis / Signals'));

    const analysisStrip = page.getByRole('toolbar', { name: 'Analysis views' });
    await analysisStrip.getByRole('button', { name: 'Events', exact: true }).click();
    assert.ok((await page.locator('footer.atlas-status').textContent()).includes('Analysis / Events'));

    await workspaceBtn.click();
    assert.ok((await page.locator('footer.atlas-status').textContent()).includes('Workspace / Run and Debug'));
    assert.equal(await notesEditor.inputValue(), 'Retained nested activity draft for 0.1.0');
    await analysisBtn.click();
    assert.ok((await page.locator('footer.atlas-status').textContent()).includes('Analysis / Events'));
    await workspaceBtn.click();
    report.checks.push('remembered-group-views-and-editor-draft');

    // 5. Narrow sidebar overflow and 4 themes with axe WCAG 2.2 AA
    await page.getByLabel('Sidebar width').selectOption('160');
    assert.equal(await chooserTrigger.isVisible(), true);
    await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    for (const profile of ['light', 'dark', 'hc-light', 'hc-dark']) {
      await page.getByLabel('Color theme').selectOption(profile);
      const violations = await page.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
        });
        return r.violations.map(v => ({
          id: v.id,
          nodes: v.nodes.map(n => ({ target: n.target, failure: n.failureSummary }))
        }));
      });
      report.axe.push({ profile, violations });
      if (violations.length) failed = true;
    }

    await page.close();
    await context.close();
    if (report.errors.length || report.externalRequests.length) failed = true;
    console.log(name + ' PASS NestedActivityBar 0.1.0 (' + report.checks.join(', ') + ')');
  } catch (e) {
    failed = true;
    report.errors.push(e.message);
    console.error(name + ' FAIL NestedActivityBar 0.1.0: ' + e.message);
  } finally {
    await browser.close();
  }
}

await mkdir(join(qaDir, 'evidence'), { recursive: true });
await writeFile(join(qaDir, 'evidence', 'nested-activity-acceptance.json'), JSON.stringify(record, null, 2) + '\n');
if (failed) process.exitCode = 1;
