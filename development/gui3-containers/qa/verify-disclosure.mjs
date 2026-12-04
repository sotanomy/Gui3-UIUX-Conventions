import { chromium, firefox } from 'playwright-core';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const qaDir = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

function parseArgs(argv) {
  const positional = [];
  let outPath = null;
  let tarballPath = process.env.N07_TARBALL || join(qaDir, '..', 'vendor', 'gui3-containers-0.1.0-alpha.5.tgz');
  let fixturePath = join(qaDir, 'dist', 'fixture.html');
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') outPath = argv[++i];
    else if (arg === '--tarball') tarballPath = argv[++i];
    else if (arg === '--fixture') fixturePath = argv[++i];
    else positional.push(arg);
  }
  if (positional.length < 2) {
    throw new Error(
      'Usage: node verify-disclosure.mjs <n07-container-atlas.html> <ui-container-atlas.html> [atlas-capture-properties-pages-dir] [--tarball <tgz>] [--fixture <fixture.html>] [--out <report.json>]'
    );
  }
  const demoHtml = resolve(positional[0]);
  const atlasHtml = resolve(positional[1]);
  const pagesDir = positional[2]
    ? resolve(positional[2])
    : resolve(dirname(atlasHtml), '..', 'html', 'pages', 'atlas-templates.capture-properties');
  return {
    demoHtml,
    atlasHtml,
    pagesDir,
    tarballPath: tarballPath ? resolve(tarballPath) : null,
    fixturePath: fixturePath ? resolve(fixturePath) : null,
    outPath: outPath ? resolve(outPath) : null
  };
}

async function digestFile(filepath) {
  const bytes = await readFile(filepath);
  return {
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex')
  };
}

async function waitFocus(locator, label) {
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline) {
    if (await locator.evaluate(el => el.ownerDocument.activeElement === el)) return;
    await new Promise(r => setTimeout(r, 20));
  }
  assert.equal(await locator.evaluate(el => el.ownerDocument.activeElement === el), true, `Expected focus on ${label}`);
}

const config = parseArgs(process.argv.slice(2));
const axePath = require.resolve('axe-core/axe.min.js');
const themes = ['light', 'dark', 'hc-light', 'hc-dark'];

const inputs = {
  packedDemoHtml: await digestFile(config.demoHtml),
  atlasSingleFileHtml: await digestFile(config.atlasHtml),
  staticPages: {}
};
if (config.tarballPath && existsSync(config.tarballPath)) {
  inputs.containersTarball = await digestFile(config.tarballPath);
}
if (config.fixturePath && existsSync(config.fixturePath)) {
  inputs.packedFixtureHtml = await digestFile(config.fixturePath);
}
for (const pageName of ['index.html', 'collapsed.html', 'notes-open.html', 'expanded.html']) {
  const target = join(config.pagesDir, pageName);
  if (existsSync(target)) {
    inputs.staticPages[pageName] = await digestFile(target);
  }
}

async function verifyPackedWorkbench(context, demoUrl) {
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  try {
    await page.setViewportSize({ width: 1200, height: 820 });
    await page.goto(demoUrl);
    await page.getByRole('heading', { name: 'Container workbench' }).waitFor();

    const btn = name => page.getByRole('button', { name, exact: true });
    const results = btn('Results');
    const clearFilter = btn('Clear filter');
    const metadata = btn('Capture metadata');
    const filter = page.getByRole('searchbox', { name: 'Filter captures' });
    const note = page.getByRole('textbox', { name: 'Review note' });

    assert.equal(await page.locator('main.gui3-root').getAttribute('data-gui3-density'), 'compact');

    const ids = await page.evaluate(() => {
      const all = [...document.querySelectorAll('[id]')].map(el => el.id);
      const controls = [...document.querySelectorAll('.g3-disclosure[aria-controls]')].map(el => el.getAttribute('aria-controls'));
      return {
        totalIds: all.length,
        uniqueIds: new Set(all).size === all.length,
        sectionControls: controls.length,
        distinctControls: new Set(controls).size === controls.length,
        resolved: controls.every(id => document.querySelectorAll(`[id="${CSS.escape(id)}"]`).length === 1)
      };
    });
    assert.equal(ids.uniqueIds && ids.distinctControls && ids.resolved && ids.sectionControls === 2, true);

    const normalGeometry = await page.evaluate(() => {
      const ws = document.querySelector('.workspace-fit').getBoundingClientRect();
      return {
        workspaceWidth: Math.round(ws.width),
        headers: [...document.querySelectorAll('.g3-section-header')].map(h => ({
          title: h.querySelector('h3')?.textContent?.trim(),
          scrollWidth: h.scrollWidth,
          clientWidth: h.clientWidth
        }))
      };
    });
    for (const h of normalGeometry.headers) {
      assert.ok(h.scrollWidth <= h.clientWidth);
    }

    await filter.fill('cap-b');
    assert.equal((await page.locator('.count-label').textContent()).trim(), '1 / 6');
    await btn('Select CAP-B Link training').click();
    assert.equal(await page.getByTestId('editor-subject').textContent(), 'CAP-B');
    await note.fill('Timing confirmed');

    // Pointer fold Results; metadata stays expanded; Tab skips hidden rows
    await results.click();
    assert.equal(await results.getAttribute('aria-expanded'), 'false');
    assert.equal(await metadata.getAttribute('aria-expanded'), 'true');
    assert.equal(await btn('Select CAP-B Link training').isVisible(), false);
    await results.focus();
    await page.keyboard.press('Tab');
    await waitFocus(clearFilter, 'Clear filter');
    await page.keyboard.press('Tab');
    await waitFocus(page.getByRole('separator', { name: 'Capture explorer width' }), 'Capture explorer width');

    // Space fold metadata; Enter reopen Results while metadata stays folded
    await metadata.focus();
    await metadata.press('Space');
    await waitFocus(metadata, 'Capture metadata');
    assert.equal(await metadata.getAttribute('aria-expanded'), 'false');
    assert.equal(await note.isVisible(), false);

    await results.focus();
    await results.press('Enter');
    await waitFocus(results, 'Results');
    assert.equal(await results.getAttribute('aria-expanded'), 'true');
    assert.equal(await metadata.getAttribute('aria-expanded'), 'false');
    assert.equal(await filter.inputValue(), 'cap-b');
    assert.equal(await page.getByTestId('editor-subject').textContent(), 'CAP-B');

    // Reopen metadata with Enter and confirm retained draft; Space fold Results and test zero-result search + Clear filter
    await metadata.focus();
    await metadata.press('Enter');
    assert.equal(await metadata.getAttribute('aria-expanded'), 'true');
    assert.equal(await note.inputValue(), 'Timing confirmed');

    await results.focus();
    await results.press('Space');
    assert.equal(await results.getAttribute('aria-expanded'), 'false');
    await filter.fill('no-such-signal');
    assert.equal((await page.locator('.count-label').textContent()).trim(), '0 / 6');
    await results.click();
    await page.getByText('No captures match this filter.').waitFor();
    await clearFilter.click();
    assert.equal(await filter.inputValue(), '');
    assert.equal((await page.locator('.count-label').textContent()).trim(), '6 / 6');
    assert.equal(await results.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.getByTestId('editor-subject').textContent(), 'CAP-B');
    assert.equal(await note.inputValue(), 'Timing confirmed');

    // 320 CSS px allocation (--review-pane-width: 320px) + 320 CSS px outer viewport, LTR & RTL chevrons, and 4 theme profiles + axe
    await page.getByLabel('Workspace width').selectOption('320');
    const narrowAllocation = await page.evaluate(() => {
      const ws = document.querySelector('.workspace-fit').getBoundingClientRect();
      return {
        workspaceWidth: Math.round(ws.width),
        headers: [...document.querySelectorAll('.g3-section-header')].map(h => {
          const hb = h.getBoundingClientRect();
          const act = h.querySelector(':scope > button');
          const ab = act ? act.getBoundingClientRect() : null;
          return {
            title: h.querySelector('h3')?.textContent?.trim(),
            scrollWidth: h.scrollWidth,
            clientWidth: h.clientWidth,
            actionInside: ab ? ab.left >= hb.left - 0.5 && ab.right <= hb.right + 0.5 : true
          };
        })
      };
    });
    assert.equal(narrowAllocation.workspaceWidth, 320);
    for (const h of narrowAllocation.headers) {
      assert.ok(h.scrollWidth <= h.clientWidth, `Workbench header ${h.title} overflowed at 320px allocation`);
      assert.equal(h.actionInside, true);
    }

    await page.setViewportSize({ width: 320, height: 820 });
    const narrowGeometry = await page.evaluate(() => {
      const ws = document.querySelector('.workspace-fit').getBoundingClientRect();
      return {
        allocatedWorkspaceWidth: 320,
        viewportWidth: window.innerWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        clampedWorkspaceWidth: Math.round(ws.width),
        headers: [...document.querySelectorAll('.g3-section-header')].map(h => {
          const hb = h.getBoundingClientRect();
          const act = h.querySelector(':scope > button');
          const ab = act ? act.getBoundingClientRect() : null;
          return {
            title: h.querySelector('h3')?.textContent?.trim(),
            scrollWidth: h.scrollWidth,
            clientWidth: h.clientWidth,
            actionInside: ab ? ab.left >= hb.left - 0.5 && ab.right <= hb.right + 0.5 : true
          };
        })
      };
    });
    assert.ok(narrowGeometry.docScrollWidth <= 320, `Document overflowed 320px viewport: ${narrowGeometry.docScrollWidth}`);
    for (const h of narrowGeometry.headers) {
      assert.ok(h.scrollWidth <= h.clientWidth, `Workbench header ${h.title} overflowed at 320px viewport`);
      assert.equal(h.actionInside, true);
    }

    const readChevron = () =>
      results.evaluate(el => {
        const cs = getComputedStyle(el.querySelector('.g3-disclosure-mark'));
        return {
          transform: cs.transform,
          right: parseFloat(cs.borderRightWidth) > 0,
          left: parseFloat(cs.borderLeftWidth) > 0,
          bottom: parseFloat(cs.borderBottomWidth) > 0
        };
      });
    const ltrExpanded = await readChevron();
    await results.click();
    const ltrCollapsed = await readChevron();
    assert.equal(ltrCollapsed.right && ltrCollapsed.bottom && !ltrCollapsed.left, true);
    assert.notEqual(ltrExpanded.transform, ltrCollapsed.transform);

    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    const rtlCollapsed = await readChevron();
    assert.equal(rtlCollapsed.left && rtlCollapsed.bottom && !rtlCollapsed.right, true);
    await results.click();
    const rtlExpanded = await readChevron();
    assert.notEqual(rtlCollapsed.transform, rtlExpanded.transform);
    assert.notEqual(ltrCollapsed.transform, rtlCollapsed.transform);
    await page.evaluate(() => { document.documentElement.dir = 'ltr'; });

    await page.addScriptTag({ path: axePath });
    const themeResults = {};
    for (const profile of themes) {
      await btn('Capture settings').click();
      await page.getByRole('dialog', { name: 'Capture settings' }).waitFor();
      await page.getByLabel('Theme').selectOption(profile);
      await page.keyboard.press('Escape');
      await page.getByRole('dialog', { name: 'Capture settings' }).waitFor({ state: 'hidden' });

      await results.focus();
      await page.keyboard.press('Tab');
      await waitFocus(clearFilter, 'Clear filter');
      const actionOutline = await clearFilter.evaluate(el => {
        const cs = getComputedStyle(el);
        return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset) };
      });
      await page.keyboard.press('Shift+Tab');
      await waitFocus(results, 'Results');
      const triggerOutline = await results.evaluate(el => {
        const cs = getComputedStyle(el);
        return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset) };
      });
      assert.equal(triggerOutline.style, 'solid');
      assert.equal(actionOutline.style, 'solid');
      assert.ok(triggerOutline.width >= 2 && actionOutline.width >= 2);
      assert.ok(triggerOutline.offset <= 0 && actionOutline.offset <= 0);

      const violations = await page.evaluate(async () => {
        const r = await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
        });
        return r.violations.map(v => v.id);
      });
      assert.deepEqual(violations, [], `Workbench axe violations in ${profile}: ${violations.join(',')}`);
      themeResults[profile] = { triggerOutline, actionOutline, axeViolations: 0 };
    }

    return {
      ids,
      normalGeometry,
      narrowAllocation,
      narrowGeometry,
      chevrons: { ltrCollapsed: ltrCollapsed.transform, ltrExpanded: ltrExpanded.transform, rtlCollapsed: rtlCollapsed.transform, rtlExpanded: rtlExpanded.transform },
      themes: themeResults
    };
  } finally {
    await page.close();
  }
}

async function verifyPackedFixtureLongHeadingAndControlled(context, fixtureUrl) {
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  try {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto(fixtureUrl);
    await page.getByRole('heading', { name: 'N07 isolated consumer' }).waitFor();

    const longTitle = 'Capture timing diagnostics and extended recovery interval summary header';
    const longTrigger = page.getByRole('button', { name: longTitle, exact: true });
    const controlled = page.getByRole('button', { name: 'Capture metadata', exact: true }).nth(0);
    const note = page.getByRole('textbox', { name: 'Controlled note' });

    const longHeader = await longTrigger.evaluate(btn => {
      const header = btn.closest('.g3-section-header');
      const act = header.querySelector(':scope > button');
      const hb = header.getBoundingClientRect();
      const ab = act.getBoundingClientRect();
      return {
        titleLength: btn.textContent.trim().length,
        scrollWidth: header.scrollWidth,
        clientWidth: header.clientWidth,
        wrappedHeight: Math.round(btn.getBoundingClientRect().height),
        actionInside: ab.left >= hb.left - 0.5 && ab.right <= hb.right + 0.5
      };
    });
    assert.ok(longHeader.titleLength >= 60);
    assert.ok(longHeader.scrollWidth <= longHeader.clientWidth);
    assert.equal(longHeader.actionInside, true);

    await page.getByRole('button', { name: 'Reject toggle', exact: true }).click();
    await controlled.click();
    assert.equal(await controlled.getAttribute('aria-expanded'), 'true');
    await page.getByRole('button', { name: 'Reject toggle', exact: true }).click();

    await note.fill('fixture-retained');
    await note.focus();
    await page.getByRole('button', { name: 'Parent close metadata', exact: true }).click();
    await waitFocus(controlled, 'Controlled Capture metadata trigger');
    await page.getByRole('button', { name: 'Parent open metadata', exact: true }).click();
    assert.equal(await note.inputValue(), 'fixture-retained');

    await note.focus();
    await page.getByTestId('outside-static').click();
    await page.getByRole('button', { name: 'Parent close metadata', exact: true }).click();
    assert.equal(await page.evaluate(() => document.activeElement === document.body), true);

    return { longHeader, controlledRejection: 'pass', externalCloseFocus: 'pass' };
  } finally {
    await page.close();
  }
}

async function verifyAtlasAndStaticPages(context, atlasUrl, pagesDir) {
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  try {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto(atlasUrl + '#view=templates');
    await page.getByRole('button', { name: 'Appearance', exact: true }).waitFor();
    await page.getByText('Capture Properties').first().waitFor();

    await page.goto(atlasUrl + '#container=atlas-templates.capture-properties&state=expanded&tab=preview');
    await page.getByRole('button', { name: 'Try controls', exact: true }).waitFor();

    // Multi-instance unique IDs across main frame + StateGallery compact cards
    const multiIds = await page.evaluate(() => {
      const scope = [...document.querySelectorAll('.g3-starter-capture-properties [id]')].map(el => el.id);
      const triggers = [...document.querySelectorAll('.g3-starter-capture-properties .disclosure-trigger[aria-controls]')];
      return {
        instances: document.querySelectorAll('.g3-starter-capture-properties').length,
        idCount: scope.length,
        uniqueIds: new Set(scope).size === scope.length,
        resolvedControls: triggers.every(t => document.querySelectorAll(`[id="${CSS.escape(t.getAttribute('aria-controls'))}"]`).length === 1)
      };
    });
    assert.ok(multiIds.instances >= 2 && multiIds.uniqueIds && multiIds.resolvedControls);

    // Inspect parts across fixed states (TemplateSpecimen starts with data-live="false", i.e. Inspect parts mode)
    const expectedParts = { collapsed: 4, 'notes-open': 6, expanded: 7 };
    const inspectCounts = {};
    for (const [stateId, expectedCount] of Object.entries(expectedParts)) {
      await page.goto(`${atlasUrl}#container=atlas-templates.capture-properties&state=${stateId}&tab=preview`);
      const modeButton = page.locator('.g3t-frame .g3t-live');
      await modeButton.waitFor();
      if ((await modeButton.getAttribute('data-live')) === 'true') {
        await modeButton.click();
      }
      const count = await page.locator('.g3t-frame:has(.g3t-live) .g3-starter-capture-properties [data-inspect]').count();
      assert.equal(count, expectedCount, `Expected ${expectedCount} inspectable parts in ${stateId}`);
      inspectCounts[stateId] = count;
    }

    // Try controls: pointer, Space, Enter, Copy ID isolation, Tab skip, retained draft
    await page.goto(atlasUrl + '#container=atlas-templates.capture-properties&state=expanded&tab=preview');
    const liveToggle = page.locator('.g3t-frame .g3t-live');
    await liveToggle.waitFor();
    if ((await liveToggle.getAttribute('data-live')) !== 'true') {
      await liveToggle.click();
    }
    const stage = page.locator('.g3t-frame:has(.g3t-live) .g3-starter-capture-properties').first();
    const sourceToggle = stage.getByRole('button', { name: /Source properties/ });
    const copyAction = stage.getByRole('button', { name: 'Copy capture ID', exact: true });
    const notesToggle = stage.getByRole('button', { name: 'Review notes', exact: true });
    const noteInput = stage.getByRole('textbox', { name: 'Review note', exact: true });

    await noteInput.fill('Offline replay retained note');
    await sourceToggle.click();
    assert.equal(await sourceToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await notesToggle.getAttribute('aria-expanded'), 'true');

    await copyAction.click();
    await stage.getByText('ID copied (1)').waitFor();
    assert.equal(await sourceToggle.getAttribute('aria-expanded'), 'false');

    await sourceToggle.focus();
    await page.keyboard.press('Tab');
    await waitFocus(copyAction, 'Copy capture ID');
    await page.keyboard.press('Tab');
    await waitFocus(notesToggle, 'Review notes');

    await notesToggle.press('Space');
    await waitFocus(notesToggle, 'Review notes');
    assert.equal(await notesToggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await noteInput.isVisible(), false);

    await notesToggle.press('Enter');
    await waitFocus(notesToggle, 'Review notes');
    assert.equal(await notesToggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await noteInput.inputValue(), 'Offline replay retained note');

    await sourceToggle.focus();
    await sourceToggle.press('Enter');
    assert.equal(await sourceToggle.getAttribute('aria-expanded'), 'true');

    // Normal & 320px width, compact density, LTR/RTL chevron mirroring, and 4 themes
    const appearance = page.getByRole('button', { name: 'Appearance', exact: true });
    await appearance.click();
    await page.getByRole('combobox', { name: 'Density', exact: true }).selectOption('compact');
    const atlasThemes = {};
    for (const theme of themes) {
      await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption(theme);
      assert.equal(await page.locator('html').getAttribute('data-gui3-theme'), theme);
    }
    await page.keyboard.press('Escape');

    const normalHeader = await sourceToggle.evaluate(btn => {
      const header = btn.closest('.disclosure-header');
      return {
        titleLength: btn.textContent.trim().length,
        scrollWidth: header.scrollWidth,
        clientWidth: header.clientWidth
      };
    });
    assert.ok(normalHeader.titleLength >= 60 && normalHeader.scrollWidth <= normalHeader.clientWidth);

    // LTR & RTL chevron transforms
    await sourceToggle.click();
    assert.equal(await sourceToggle.getAttribute('aria-expanded'), 'false');
    const ltrClosedTransform = await sourceToggle.locator('.disclosure-chevron').evaluate(el => getComputedStyle(el).transform);
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    const rtlClosedTransform = await sourceToggle.locator('.disclosure-chevron').evaluate(el => getComputedStyle(el).transform);
    await sourceToggle.click();
    const rtlOpenTransform = await sourceToggle.locator('.disclosure-chevron').evaluate(el => getComputedStyle(el).transform);
    assert.equal(ltrClosedTransform, 'none');
    assert.equal(rtlClosedTransform, 'matrix(-1, 0, 0, 1, 0, 0)');
    assert.equal(rtlOpenTransform, 'none');
    await page.evaluate(() => { document.documentElement.dir = 'ltr'; });

    await page.setViewportSize({ width: 320, height: 860 });
    for (const theme of themes) {
      await page.evaluate(t => { document.documentElement.setAttribute('data-gui3-theme', t); }, theme);
      await sourceToggle.focus();
      await page.keyboard.press('Tab');
      await waitFocus(copyAction, 'Copy capture ID at 320px');
      const actionRing = await copyAction.evaluate(el => {
        const cs = getComputedStyle(el);
        return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset) };
      });
      await page.keyboard.press('Shift+Tab');
      await waitFocus(sourceToggle, 'Source properties at 320px');
      const triggerRing = await sourceToggle.evaluate(el => {
        const cs = getComputedStyle(el);
        return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset) };
      });
      assert.equal(triggerRing.style, 'solid');
      assert.equal(actionRing.style, 'solid');
      assert.ok(triggerRing.width >= 2 && actionRing.width >= 2);
      assert.ok(triggerRing.offset <= 0 && actionRing.offset <= 0);
      atlasThemes[theme] = { triggerRing, actionRing };
    }

    const narrowAtlas = await sourceToggle.evaluate(btn => {
      const header = btn.closest('.disclosure-header');
      const act = header.querySelector('.disclosure-action');
      const hb = header.getBoundingClientRect();
      const ab = act.getBoundingClientRect();
      return {
        docScrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        headerScrollWidth: header.scrollWidth,
        headerClientWidth: header.clientWidth,
        actionInside: ab.left >= hb.left - 0.5 && ab.right <= hb.right + 0.5
      };
    });
    assert.equal(narrowAtlas.docScrollWidth, 320);
    assert.ok(narrowAtlas.headerScrollWidth <= narrowAtlas.headerClientWidth);
    assert.equal(narrowAtlas.actionInside, true);

    // Compare fixed exported static state pages
    const staticComparison = {};
    const expectedExpanded = {
      'collapsed.html': ['false', 'false'],
      'notes-open.html': ['false', 'true'],
      'expanded.html': ['true', 'true']
    };
    const staticPage = await context.newPage();
    try {
      await staticPage.setViewportSize({ width: 320, height: 800 });
      for (const [file, wantExpanded] of Object.entries(expectedExpanded)) {
        const fullPath = join(pagesDir, file);
        assert.ok(existsSync(fullPath), `Missing exported static state page ${fullPath}`);
        await staticPage.goto(pathToFileURL(fullPath).href);
        const stateSnapshot = await staticPage.evaluate(() => {
          const root = document.querySelector('.g3-starter-capture-properties');
          const buttons = [...root.querySelectorAll('.disclosure-trigger')];
          const panels = [...root.querySelectorAll('.disclosure-panel')];
          return {
            scripts: document.querySelectorAll('script').length,
            docScrollWidth: document.documentElement.scrollWidth,
            expanded: buttons.map(b => b.getAttribute('aria-expanded')),
            hidden: panels.map(p => p.hidden),
            readOnlyNote: root.querySelector('textarea')?.readOnly ?? null
          };
        });
        assert.equal(stateSnapshot.scripts, 0);
        assert.equal(stateSnapshot.docScrollWidth, 320);
        assert.deepEqual(stateSnapshot.expanded, wantExpanded);
        assert.deepEqual(
          stateSnapshot.hidden,
          wantExpanded.map(v => v !== 'true')
        );
        assert.equal(stateSnapshot.readOnlyNote, true);
        staticComparison[file] = stateSnapshot;
      }
      // Verify static theme switcher links on expanded.html
      const nav = staticPage.getByRole('navigation', { name: 'Color theme' });
      const links = await nav.getByRole('link').allTextContents();
      assert.equal(links.length, 4);
      for (const [idx, label] of links.entries()) {
        await nav.getByRole('link', { name: label, exact: true }).click();
        assert.equal(await staticPage.locator('html').getAttribute('data-gui3-theme'), themes[idx]);
      }
    } finally {
      await staticPage.close();
    }

    return {
      multiIds,
      inspectCounts,
      normalHeader,
      narrowAtlas,
      chevrons: { ltrClosedTransform, rtlClosedTransform, rtlOpenTransform },
      themes: atlasThemes,
      staticComparison
    };
  } finally {
    await page.close();
  }
}

const report = {
  inputs,
  browsers: {}
};

let failed = false;
for (const name of (process.env.BROWSERS ?? 'chromium,firefox').split(',').map(s => s.trim()).filter(Boolean)) {
  const engine = { chromium, firefox }[name];
  if (!engine) throw new Error(`Unsupported browser engine: ${name}`);
  const executablePath =
    name === 'chromium' ? process.env.CHROMIUM_EXECUTABLE || undefined : process.env.FIREFOX_EXECUTABLE || undefined;
  const browser = await engine.launch({ headless: true, executablePath });
  const entry = (report.browsers[name] = {
    version: browser.version(),
    pageErrors: [],
    externalRequests: []
  });
  try {
    const context = await browser.newContext({
      offline: true,
      viewport: { width: 1200, height: 820 },
      deviceScaleFactor: 1
    });
    context.on('page', p => p.on('pageerror', err => entry.pageErrors.push(err.message)));
    context.on('request', req => {
      if (/^https?:/.test(req.url())) entry.externalRequests.push(req.url());
    });

    entry.workbench = await verifyPackedWorkbench(context, pathToFileURL(config.demoHtml).href);
    if (config.fixturePath && existsSync(config.fixturePath)) {
      entry.fixture = await verifyPackedFixtureLongHeadingAndControlled(context, pathToFileURL(config.fixturePath).href);
    }
    entry.atlas = await verifyAtlasAndStaticPages(context, pathToFileURL(config.atlasHtml).href, config.pagesDir);

    await context.close();
    assert.deepEqual(entry.pageErrors, []);
    assert.deepEqual(entry.externalRequests, []);
    entry.outcome = 'pass';
    console.error(`${name} (${entry.version}) PASS verify-disclosure`);
  } catch (error) {
    failed = true;
    entry.outcome = 'fail';
    entry.error = error.message;
    console.error(`${name} (${entry.version}) FAIL verify-disclosure: ${error.message}`);
  } finally {
    await browser.close();
  }
}

const serialized = JSON.stringify(report, null, 2) + '\n';
if (config.outPath) {
  await mkdir(dirname(config.outPath), { recursive: true });
  await writeFile(config.outPath, serialized);
}
process.stdout.write(serialized);
if (failed) process.exitCode = 1;
