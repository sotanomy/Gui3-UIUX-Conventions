// GUI3 Iteration 0001 · Executor 03 · integration replay.
// Usage: node replay.mjs <config.json> <out.json> [shotDir]
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {
  extractEmbedded, sha256File, launch, freshContext, tabTo, describeActive, focusIdentity, arrowToCell,
  readSvgPlot, checkPlot, formatChartNumber, PALETTES, applyPalette, measureElement, pageOverflow,
} from './lib.mjs';

const [configPath, outPath, shotDir = '/home/claude/shots'] = process.argv.slice(2);
const cfg = JSON.parse(await readFile(configPath, 'utf8'));
await mkdir(shotDir, {recursive: true});
if (cfg.registry && cfg.recipe.recipeId && !cfg.recipe.registryCode) {
  const reg = JSON.parse(await readFile(cfg.registry, 'utf8'));
  cfg.recipe.registryCode = reg.recipes.find(r => r.id === cfg.recipe.recipeId || r.name === cfg.recipe.recipeId)?.files?.[0]?.content ?? null;
}
const chooserURL = pathToFileURL(cfg.chooser).href;
const results = [];
const started = new Date().toISOString();

const record = (c) => { results.push(c); console.log(`${c.status.padEnd(7)} ${c.browser ?? '-'} ${c.id}${c.width ? ' @' + c.width : ''}${c.palette ? ' ' + c.palette : ''} ${c.status === 'passed' ? '' : JSON.stringify(c.observed).slice(0, 300)}`); };
const markerLocator = (page, marker) => typeof marker === 'string'
  ? page.getByText(marker, {exact: true}).first()
  : page.getByRole(marker.role, {name: marker.regex ? new RegExp(marker.name) : marker.name, exact: !marker.regex}).first();
const cleanLog = log => ({externalRequests: log.external, failedLocalRequests: log.failed, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors, localRequests: [...new Set(log.local.map(u => u.replace(/[?#].*$/, '')))]});
const logClean = log => !log.external.length && !log.pageErrors.length && !log.consoleErrors.length && !log.failed.length;
async function shot(page, name) { const path = `${shotDir}/${name.replace(/[^a-z0-9.-]+/gi, '_')}.png`; try { await page.screenshot({path}); return path; } catch { return null; } }
async function run(meta, fn) {
  const base = {...meta, startedAt: new Date().toISOString()};
  try { const out = await fn(); record({...base, ...out}); }
  catch (error) { record({...base, status: 'failed', observed: {error: String(error.message || error).split('\n').slice(0, 3).join(' | ')}}); }
}

// ---------- identity: route extraction resolves to the expected bytes ----------
const staged = await extractEmbedded(cfg.chooser);
const historical = cfg.historicalChooser ? await extractEmbedded(cfg.historicalChooser) : null;
const identity = {chooser: {path: cfg.chooser, sha256: staged.chooserSha256, bytes: staged.chooserBytes, ...cfg.chooserIdentity},
  embedded: staged.payloads, historicalChooserSha256: historical?.chooserSha256 ?? null};
for (const [key, route] of Object.entries(cfg.routes)) {
  const got = staged.payloads[route.atlas];
  record({id: `ID-ROUTE-${key}`, step: 'identity', title: `?atlas=${route.atlas} resolves to the expected embedded bytes`,
    expected: route.expectSha ?? '(record only)', observed: got ?? 'payload missing',
    status: !got ? 'failed' : route.expectSha ? (got.sha256 === route.expectSha ? 'passed' : 'failed') : 'passed'});
}
for (const key of Object.keys(historical?.payloads ?? {})) {
  const got = staged.payloads[key], was = historical.payloads[key];
  record({id: `ID-HIST-${key}`, step: 'identity', title: `Existing ?atlas=${key} payload is byte-identical to v11`,
    expected: was.sha256, observed: got?.sha256 ?? 'payload missing', status: got && got.sha256 === was.sha256 ? 'passed' : 'failed'});
}
record({id: 'ID-RUNTIME', step: 'identity', title: 'Runtime detected from the embedded bytes of each new route',
  expected: 'React and ECharts engine strings recorded; bridge label present when the bridge is bundled',
  observed: Object.fromEntries(Object.entries(cfg.routes).map(([k, r]) => [k, staged.payloads[r.atlas]?.runtime ?? null])),
  status: Object.values(cfg.routes).every(r => staged.payloads[r.atlas]?.runtime?.react?.length) ? 'passed' : 'failed'});

const browsers = {};
const paletteObs = [];
for (const name of cfg.browsers) {
  const {browser, version, blocked} = await launch(name);
  browsers[name] = {version, blocked: blocked ?? null};
  if (!browser) {
    record({id: 'ENV-BROWSER', step: 'environment', browser: name, title: `Launch fresh ${name}`, expected: 'browser launches', observed: blocked, status: 'blocked'});
    continue;
  }
  try {
    // ---------- Step 1: keyboard entry into the new Charts Atlas from each entry ----------
    for (const entry of cfg.entries) {
      await run({id: `S1-OPEN-CHARTS ${entry}`, step: 1, browser: name, title: `Keyboard from ${entry} opens the Charts route`,
        expected: `?atlas=${cfg.routes.charts.atlas}; marker "${cfg.routes.charts.marker}"; 0 external requests; 0 page/console errors`}, async () => {
        const {context, page, log} = await freshContext(browser);
        try {
          await page.goto(chooserURL + entry);
          const link = page.getByRole('link', {name: cfg.routes.charts.link, exact: true}).first();
          await link.waitFor();
          const href = await link.getAttribute('href');
          const {presses} = await tabTo(page, link);
          await page.keyboard.press('Enter');
          await markerLocator(page, cfg.routes.charts.marker).waitFor();
          const atlas = new URL(page.url()).searchParams.get('atlas'), title = await page.title();
          const alphaVisible = cfg.routes.charts.forbid ? await page.getByText(cfg.routes.charts.forbid, {exact: true}).count() : 0;
          // exercise a registry recipe by keyboard
          const recipe = page.getByRole('button', {name: cfg.recipe.button, exact: true});
          const {presses: recipePresses} = await tabTo(page, recipe);
          await page.keyboard.press('Enter');
          const card = page.locator('.gui3-chart-card[data-gui3-chart-status="ready"]').first();
          await card.waitFor();
          const cardTitle = await card.getAttribute('aria-label');
          const code = (await page.locator('code').filter({hasText: cfg.recipe.codeProbe}).first().textContent())?.replace(/\s+/g, ' ').trim();
          const registryCode = cfg.recipe.registryCode?.replace(/\s+/g, ' ').trim();
          const stage = card.getByRole('group', {name: /plot area$/});
          await tabTo(page, stage);
          await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight');
          const live = (await card.locator('[role="status"][aria-live="polite"]').first().textContent())?.trim();
          await page.keyboard.press('KeyT');
          const tableRows = await card.locator('table.gui3-chart-data-table tbody tr').count();
          const reloadedSame = await (async () => { await page.reload(); await markerLocator(page, cfg.routes.charts.marker).waitFor(); return new URL(page.url()).searchParams.get('atlas') === atlas; })();
          const s = await shot(page, `${name}-S1-${entry}`);
          const ok = href === `?atlas=${cfg.routes.charts.atlas}` && atlas === cfg.routes.charts.atlas && !alphaVisible &&
            (!registryCode || code === registryCode) && /point [^,]+, domain/.test(live || '') && tableRows > 0 && reloadedSame && logClean(log);
          return {status: ok ? 'passed' : 'failed', observed: {href, url: page.url(), title, tabPresses: presses, alphaLabelVisible: alphaVisible,
            recipe: {button: cfg.recipe.button, tabPresses: recipePresses, cardTitle, codeMatchesRegistry: registryCode ? code === registryCode : 'not compared', keyboardReadout: live, dataTableRows: tableRows},
            reload: {sameRoute: reloadedSame}, ...cleanLog(log), screenshot: s}};
        } finally { await context.close(); }
      });
    }
    // all six registry recipes through the embedded Charts route (keyboard only)
    if (cfg.registry) await run({id: 'S1-RECIPES all six', step: 1, browser: name, title: 'Each registry decision opens its recipe and shows the registry code',
      expected: '6/6 recipes mount a chart card and render code identical to charts.registry.json'}, async () => {
      const registry = JSON.parse(await readFile(cfg.registry, 'utf8'));
      const norm = s => (s ?? '').replace(/\s+/g, ' ').trim();
      const {context, page, log} = await freshContext(browser);
      try {
        await page.goto(chooserURL + '?atlas=' + cfg.routes.charts.atlas); await markerLocator(page, cfg.routes.charts.marker).waitFor();
        const rows = [];
        for (const node of registry.decisionTree) {
          const recipe = registry.recipes.find(r => r.name === node.recipe);
          await tabTo(page, page.getByRole('button', {name: 'Decision Tree', exact: true})); await page.keyboard.press('Enter');
          const {presses} = await tabTo(page, page.getByRole('button', {name: new RegExp(`^Open ${node.component} for `)}).first());
          await page.keyboard.press('Enter'); await page.locator('.gui3-chart-card').first().waitFor();
          const codes = (await page.locator('code').allTextContents()).map(norm);
          rows.push({id: node.id, recipe: node.recipe, component: node.component, tabPresses: presses, codeMatchesRegistry: codes.includes(norm(recipe.files[0].content))});
        }
        const ok = rows.length === 6 && rows.every(r => r.codeMatchesRegistry) && logClean(log);
        return {status: ok ? 'passed' : 'failed', observed: {recipes: rows, ...cleanLog(log)}};
      } finally { await context.close(); }
    });
    // direct-route reload in a fresh context for each new route
    for (const [key, route] of Object.entries(cfg.routes)) {
      await run({id: `S1-RELOAD ${key}`, step: 1, browser: name, title: `Direct ?atlas=${route.atlas} opens and reloads offline`,
        expected: `marker "${route.marker}" before and after reload; 0 external; 0 errors`}, async () => {
        const {context, page, log} = await freshContext(browser);
        try {
          await page.goto(chooserURL + '?atlas=' + route.atlas);
          await markerLocator(page, route.marker).waitFor(); const t1 = await page.title();
          await page.reload(); await markerLocator(page, route.marker).waitFor(); const t2 = await page.title();
          return {status: logClean(log) && t1 === t2 ? 'passed' : 'failed', observed: {titleBefore: t1, titleAfter: t2, ...cleanLog(log)}};
        } finally { await context.close(); }
      });
    }

    // ---------- Step 2: host rows, plotted data and exact focus return ----------
    async function openHost(page, entry, route) {
      await page.goto(chooserURL + entry);
      const link = page.getByRole('link', {name: route.link, exact: true}).first();
      await link.waitFor();
      const {presses} = await tabTo(page, link);
      await page.keyboard.press('Enter');
      await page.getByRole('grid').first().waitFor();
      await markerLocator(page, route.marker).waitFor();
      return presses;
    }
    async function rowPass(page, row, mode, width) {
      const grid = page.getByRole('grid').first();
      const rowEl = grid.getByRole('row').filter({has: page.getByRole('checkbox', {name: `Select row ${row.rowId}`, exact: true})});
      const button = rowEl.getByRole('button', {name: cfg.hostTrigger ?? 'Open chart detail for History', exact: true});
      const handle = await button.elementHandle();
      const cell = await handle.evaluateHandle(b => b.closest('[role="gridcell"]'));
      // keyboard: Tab into the grid, arrows to this row's History cell, Enter
      const firstCell = grid.locator('[role="gridcell"][tabindex="0"], [role="columnheader"][tabindex="0"]').first();
      const entered = await tabTo(page, (await firstCell.count()) ? firstCell : grid.locator('[role="gridcell"]').first());
      const moved = await arrowToCell(page, cell);
      const before = await describeActive(page);
      await page.keyboard.press('Enter');
      const dialog = page.locator('dialog[open]').first();
      await dialog.waitFor();
      const initialFocus = await describeActive(page);
      const card = dialog.locator('.gui3-chart-card').first();
      await card.waitFor();
      await page.waitForTimeout(900); // let the line reveal animation settle before reading geometry
      const dialogRect = await dialog.evaluate(d => { const r = d.getBoundingClientRect(), c = d.querySelector('.gui3-chart-card')?.getBoundingClientRect();
        return {x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), cardRight: c ? Math.round(c.right) : null, viewport: innerWidth}; });
      const chart = {dialogTitle: (await dialog.locator('h2').first().textContent())?.trim(), title: await card.getAttribute('aria-label'),
        renderer: await card.getAttribute('data-gui3-chart-renderer'), status: await card.getAttribute('data-gui3-chart-status'),
        legend: await card.locator('.gui3-chart-legend button').allTextContents(),
        cardBg: await card.evaluate(el => getComputedStyle(el).backgroundColor),
        insideGui3Root: await card.evaluate(el => !!el.closest('.gui3-root')),
        themeAttr: await card.evaluate(el => el.closest('[data-gui3-theme]')?.getAttribute('data-gui3-theme') ?? null)};
      let data = null, plot = null;
      if (mode === 'plot') {
        plot = checkPlot(await readSvgPlot(await card.elementHandle()), row.x, row.values);
      } else {
        const toggle = card.getByRole('button', {name: 'Toggle accessible data table', exact: true});
        const t = await tabTo(page, toggle, {max: 40});
        await page.keyboard.press('Space');
        const rows = await card.locator('table.gui3-chart-data-table tbody tr').evaluateAll(trs => trs.map(tr => [...tr.cells].map(td => td.textContent.trim())));
        const expected = row.values.map((v, i) => [String(row.pointIds[i]), formatChartNumber(row.x[i]), formatChartNumber(v)]);
        data = {togglePresses: t.presses, rows, expected, equal: JSON.stringify(rows) === JSON.stringify(expected)};
      }
      const shotPath = await shot(page, `${page.context().browser().browserType().name()}-row${row.rowId}-${mode}-${width}`);
      await page.keyboard.press('Escape');
      await dialog.waitFor({state: 'hidden'});
      await page.waitForTimeout(50);
      const focus = await focusIdentity(handle);
      const chartOk = chart.title === row.title && chart.status === 'ready' && chart.legend.some(l => l.includes(row.series)) &&
        (!row.renderer || chart.renderer === row.renderer);
      const dataOk = mode === 'plot' ? plot.pass : data.equal;
      return {ok: chartOk && dataOk && focus.exact && focus.ownerDocumentHasFocus,
        observed: {rowId: row.rowId, keyboard: {tabIntoGrid: entered.presses, arrows: moved.path, focusBeforeEnter: before.element}, initialFocusInDialog: initialFocus.element,
          chart, plot, data, dialogRect, focusAfterEscape: focus, screenshot: shotPath}};
    }
    await run({id: 'S2-HOST rows 0,1', step: 2, browser: name, title: 'History row 0 then row 1: title, plotted series, zero, missing, exact focus return',
      expected: 'each row: own title/series; zero on baseline; missing not plotted & gap kept; table matches fixture; after each Escape activeElement === originating button in its ownerDocument'}, async () => {
      const {context, page, log} = await freshContext(browser);
      try {
        const presses = await openHost(page, cfg.hostEntry ?? '#decision=chart-data', cfg.routes.host);
        const passes = [];
        for (const row of cfg.fixture) for (const mode of ['plot', 'table']) passes.push({mode, ...(await rowPass(page, row, mode, 1280))});
        const ok = passes.every(p => p.ok) && logClean(log);
        return {status: ok ? 'passed' : 'failed', observed: {linkTabPresses: presses, url: page.url(), passes: passes.map(p => ({mode: p.mode, ok: p.ok, ...p.observed})), ...cleanLog(log)}};
      } finally { await context.close(); }
    });
    await run({id: 'S2-HOST from package directory + reload', step: 2, browser: name, title: 'Host opens by keyboard from #package=N11; row 0 survives a reload',
      expected: 'row 0 plot + exact focus return before and after reload'}, async () => {
      const {context, page, log} = await freshContext(browser);
      try {
        await openHost(page, '#package=N11', cfg.routes.host);
        const a = await rowPass(page, cfg.fixture[0], 'plot', 1280);
        await page.reload(); await page.getByRole('grid').first().waitFor();
        const b = await rowPass(page, cfg.fixture[0], 'plot', 1280);
        return {status: a.ok && b.ok && logClean(log) ? 'passed' : 'failed', observed: {beforeReload: a.observed, afterReload: b.observed, ...cleanLog(log)}};
      } finally { await context.close(); }
    });

    // ---------- Step 3: historical + unrelated routes ----------
    for (const h of [...cfg.historical, ...(cfg.unrelated ? [cfg.unrelated] : [])]) {
      await run({id: `S3-ROUTE ?atlas=${h.atlas}`, step: 3, browser: name, title: `${h.kind ?? 'historical'} route opens offline and reloads`, expected: `marker ${JSON.stringify(h.marker)}`}, async () => {
        const {context, page, log} = await freshContext(browser);
        try {
          await page.goto(chooserURL + '?atlas=' + h.atlas); await markerLocator(page, h.marker).waitFor();
          let hostPasses = null;
          if (h.fixture) { hostPasses = []; for (const row of h.fixture) hostPasses.push(await rowPass(page, row, 'plot', 1280)); }
          await page.reload(); await markerLocator(page, h.marker).waitFor();
          const ok = logClean(log) && (!hostPasses || hostPasses.every(p => h.focusOnly ? p.observed.focusAfterEscape.exact : p.ok));
          return {status: ok ? 'passed' : 'failed', observed: {title: await page.title(), hostPasses: hostPasses?.map(p => ({ok: p.ok, rowId: p.observed.rowId, focus: p.observed.focusAfterEscape.exact, plot: p.observed.plot?.pass})), ...cleanLog(log)}};
        } finally { await context.close(); }
      });
    }
    await run({id: 'S3-LINKS historical entries', step: 3, browser: name, title: 'alpha.1 entry URLs remain in the chooser', expected: cfg.historicalLinks.map(l => l.href).join(', ')}, async () => {
      const {context, page, log} = await freshContext(browser);
      try {
        const found = {};
        for (const entry of cfg.entries) { await page.goto(chooserURL + entry); await page.getByRole('link').first().waitFor();
          found[entry] = await page.evaluate(hrefs => hrefs.map(h => ({href: h, count: document.querySelectorAll(`a[href="${h}"]`).length, labels: [...document.querySelectorAll(`a[href="${h}"]`)].map(a => a.textContent.trim())})), cfg.historicalLinks.map(l => l.href)); }
        const ok = Object.values(found).every(list => list.every(x => x.count > 0));
        return {status: ok ? 'passed' : 'failed', observed: {found, ...cleanLog(log)}};
      } finally { await context.close(); }
    });

    // ---------- Step 3: layout + focus at 320 px and desktop ----------
    for (const width of cfg.widths) {
      await run({id: 'S3-LAYOUT', step: 3, browser: name, width, title: 'Changed surfaces: no page overflow, new entries focus-visible, host dialog fits, focus returns',
        expected: 'no horizontal page overflow; focused entry in viewport with ≥2 px outline; dialog within viewport; exact focus return'}, async () => {
        const {context, page, log} = await freshContext(browser, {width, height: 800});
        try {
          const surfaces = [];
          for (const entry of cfg.entries) {
            await page.goto(chooserURL + entry);
            for (const key of Object.keys(cfg.routes)) {
              const link = page.getByRole('link', {name: cfg.routes[key].link, exact: true}).first(); await link.waitFor();
              const {target} = await tabTo(page, link);
              surfaces.push({surface: `${entry} → ${key} entry`, overflow: await pageOverflow(page), entry: await measureElement(target)});
            }
          }
          await page.goto(chooserURL + '?atlas=' + cfg.routes.charts.atlas); await markerLocator(page, cfg.routes.charts.marker).waitFor();
          const rb = page.getByRole('button', {name: cfg.recipe.button, exact: true}); const r1 = await tabTo(page, rb);
          surfaces.push({surface: 'charts route', overflow: await pageOverflow(page), entry: await measureElement(r1.target)});
          await page.goto(chooserURL + '?atlas=' + cfg.routes.host.atlas); await page.getByRole('grid').first().waitFor();
          const pass = await rowPass(page, cfg.fixture[0], 'plot', width);
          const overflowHost = await pageOverflow(page);
          const dialogRect = pass.observed.dialogRect;
          const dialogFits = dialogRect && dialogRect.x >= 0 && dialogRect.right <= dialogRect.viewport + 0.5 && dialogRect.cardRight <= dialogRect.right + 0.5;
          surfaces.push({surface: 'host route', overflow: overflowHost, dialogRect, dialogFits,
            rowPass: {ok: pass.ok, focus: pass.observed.focusAfterEscape.exact, plot: pass.observed.plot?.pass}});
          const okSurfaces = surfaces.every(s => !s.overflow.horizontalOverflow && (!s.entry || (s.entry.inViewport && s.entry.focused && (s.entry.outline.width >= 2 || (s.entry.outline.shadow && s.entry.outline.shadow !== 'none')))));
          return {status: okSurfaces && dialogFits && pass.ok && logClean(log) ? 'passed' : 'failed', observed: {surfaces, screenshot: await shot(page, `${name}-layout-${width}`), ...cleanLog(log)}};
        } finally { await context.close(); }
      });
    }

    // ---------- Step 3: four palettes on changed surfaces ----------
    for (const palette of PALETTES) {
      await run({id: 'S3-PALETTE', step: 3, browser: name, palette: palette.id, title: `${palette.label} on changed surfaces`,
        expected: 'entry text ≥4.5:1, focus outline ≥2 px and ≥3:1, chart background follows palette, 0 errors'}, async () => {
        const {context, page, log} = await freshContext(browser);
        try {
          const items = [];
          await page.goto(chooserURL + '#decision=chart-data');
          const mech1 = await applyPalette(page, palette);
          for (const key of Object.keys(cfg.routes)) {
            const link = page.getByRole('link', {name: cfg.routes[key].link, exact: true}).first();
            const {target} = await tabTo(page, link);
            items.push({surface: `chart decision → ${key} entry`, mechanism: mech1, m: await measureElement(target)});
          }
          const s1 = await shot(page, `${name}-palette-${palette.id}-decision`);
          await page.goto(chooserURL + '?atlas=' + cfg.routes.charts.atlas); await markerLocator(page, cfg.routes.charts.marker).waitFor();
          const mech2 = await applyPalette(page, palette);
          const tb = page.locator('.gui3-chart-card').first().getByRole('button', {name: 'Toggle accessible data table', exact: true});
          const {target: tt} = await tabTo(page, tb);
          const chartBg = await page.locator('.gui3-chart-card').first().evaluate(el => getComputedStyle(el).backgroundColor);
          items.push({surface: 'charts route toolbar', mechanism: mech2, m: await measureElement(tt), chartBg});
          await page.goto(chooserURL + '?atlas=' + cfg.routes.host.atlas); await page.getByRole('grid').first().waitFor();
          const mech3 = await applyPalette(page, palette);
          const pass = await rowPass(page, cfg.fixture[0], 'plot', `pal-${palette.id}`);
          const hostRootTheme = await page.evaluate(() => [...document.querySelectorAll('.gui3-root')].map(e => e.getAttribute('data-gui3-theme')));
          items.push({surface: 'host row 0', mechanism: mech3, hostRootTheme, rowPass: {ok: pass.ok, focus: pass.observed.focusAfterEscape.exact, plot: pass.observed.plot?.pass, stroke: pass.observed.plot?.stroke,
            dialogCardBg: pass.observed.chart.cardBg, dialogThemeAttr: pass.observed.chart.themeAttr, dialogInsideGui3Root: pass.observed.chart.insideGui3Root}});
          paletteObs.push({browser: name, palette: palette.id, chartsRouteBg: chartBg, hostDialogBg: pass.observed.chart.cardBg, hostStroke: pass.observed.plot?.stroke});
          const measured = items.filter(i => i.m);
          const ok = measured.every(i => i.m.textContrast >= 4.5 && i.m.focused && i.m.outline.width >= 2 && (i.m.outlineContrast ?? 0) >= 3) &&
            items.every(i => i.mechanism !== 'none') && pass.ok && logClean(log);
          return {status: ok ? 'passed' : 'failed', observed: {items, screenshot: s1, ...cleanLog(log)}};
        } finally { await context.close(); }
      });
    }
    // cross-palette: each changed chart surface must actually change with the palette
    const mine = paletteObs.filter(o => o.browser === name);
    if (mine.length === PALETTES.length) {
      const distinct = k => new Set(mine.map(o => o[k])).size;
      const obs = {chartsRouteBg: distinct('chartsRouteBg'), hostDialogBg: distinct('hostDialogBg'), hostStroke: distinct('hostStroke'), values: mine};
      record({id: 'S3-PALETTE-DISTINCT', step: 3, browser: name, title: 'Chart surfaces follow all four palettes (Charts route and host dialog)',
        expected: 'distinct chart background per palette on the Charts route and in the host chart-detail dialog (≥3 of 4; HC Light may equal Light bg)',
        observed: obs, status: obs.chartsRouteBg >= 3 && obs.hostDialogBg >= 3 ? 'passed' : 'failed'});
    }
  } finally { await browser.close(); }
}

const summary = results.reduce((m, r) => { m[r.status] = (m[r.status] ?? 0) + 1; return m; }, {});
await writeFile(outPath, JSON.stringify({label: cfg.label, started, finished: new Date().toISOString(), browsers, identity, summary, results}, null, 2) + '\n');
console.log('\nSUMMARY', JSON.stringify(summary));
