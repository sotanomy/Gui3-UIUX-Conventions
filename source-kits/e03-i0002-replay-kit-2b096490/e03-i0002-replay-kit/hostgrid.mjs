// Iteration 0002 · Executor 03 · host grid extension to harness v2 (same assertions as replay.mjs rowPass).
// Rows 0 and 1, plot and accessible table, exact focus return, at each width x palette, keyboard entry from both entries.
// Usage: node hostgrid.mjs <config.json> <out.json> <shotDir> [browsers]
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {launch, freshContext, tabTo, describeActive, focusIdentity, arrowToCell, readSvgPlot, checkPlot,
  formatChartNumber, PALETTES, applyPalette, pageOverflow} from './lib.mjs';

const [configPath, outPath, shotDir, browsersArg = 'chromium,chromium-full,firefox'] = process.argv.slice(2);
const cfg = JSON.parse(await readFile(configPath, 'utf8'));
await mkdir(shotDir, {recursive: true});
const chooserURL = pathToFileURL(cfg.chooser).href;
const logClean = log => !log.external.length && !log.pageErrors.length && !log.consoleErrors.length && !log.failed.length;
const markerLocator = (page, marker) => page.getByText(marker, {exact: true}).first();
async function shot(page, name) { const path = `${shotDir}/${name.replace(/[^a-z0-9.-]+/gi, '_')}.png`; try { await page.screenshot({path}); return path; } catch { return null; } }

async function rowPass(page, row, mode, tag) {
  const grid = page.getByRole('grid').first();
  const rowEl = grid.getByRole('row').filter({has: page.getByRole('checkbox', {name: `Select row ${row.rowId}`, exact: true})});
  const button = rowEl.getByRole('button', {name: 'Open chart detail for History', exact: true});
  const handle = await button.elementHandle();
  const cell = await handle.evaluateHandle(b => b.closest('[role="gridcell"]'));
  const firstCell = grid.locator('[role="gridcell"][tabindex="0"], [role="columnheader"][tabindex="0"]').first();
  const entered = await tabTo(page, (await firstCell.count()) ? firstCell : grid.locator('[role="gridcell"]').first());
  const moved = await arrowToCell(page, cell);
  const before = await describeActive(page);
  await page.keyboard.press('Enter');
  const dialog = page.locator('dialog[open]').first();
  await dialog.waitFor();
  const card = dialog.locator('.gui3-chart-card').first();
  await card.waitFor();
  await page.waitForTimeout(900);
  const dialogRect = await dialog.evaluate(d => { const r = d.getBoundingClientRect(), c = d.querySelector('.gui3-chart-card')?.getBoundingClientRect();
    return {x: Math.round(r.x), right: Math.round(r.right), cardRight: c ? Math.round(c.right) : null, viewport: innerWidth}; });
  const chart = {title: await card.getAttribute('aria-label'), renderer: await card.getAttribute('data-gui3-chart-renderer'),
    status: await card.getAttribute('data-gui3-chart-status'), legend: await card.locator('.gui3-chart-legend button').allTextContents(),
    cardBg: await card.evaluate(el => getComputedStyle(el).backgroundColor),
    themeAttr: await card.evaluate(el => el.closest('[data-gui3-theme]')?.getAttribute('data-gui3-theme') ?? null)};
  let plot = null, data = null;
  if (mode === 'plot') plot = checkPlot(await readSvgPlot(await card.elementHandle()), row.x, row.values);
  else {
    const toggle = card.getByRole('button', {name: 'Toggle accessible data table', exact: true});
    const t = await tabTo(page, toggle, {max: 40});
    await page.keyboard.press('Space');
    const rows = await card.locator('table.gui3-chart-data-table tbody tr').evaluateAll(trs => trs.map(tr => [...tr.cells].map(td => td.textContent.trim())));
    const expected = row.values.map((v, i) => [String(row.pointIds[i]), formatChartNumber(row.x[i]), formatChartNumber(v)]);
    data = {togglePresses: t.presses, rows, expected, equal: JSON.stringify(rows) === JSON.stringify(expected)};
  }
  const shotPath = await shot(page, `grid-${tag}-row${row.rowId}-${mode}`);
  await page.keyboard.press('Escape');
  await dialog.waitFor({state: 'hidden'});
  await page.waitForTimeout(50);
  const focus = await focusIdentity(handle);
  const chartOk = chart.title === row.title && chart.status === 'ready' && chart.legend.some(l => l.includes(row.series)) && chart.renderer === row.renderer;
  const dataOk = mode === 'plot' ? plot.pass : data.equal;
  const dialogFits = dialogRect.x >= 0 && dialogRect.right <= dialogRect.viewport + 0.5 && (dialogRect.cardRight ?? 0) <= dialogRect.right + 0.5;
  return {ok: chartOk && dataOk && focus.exact && focus.ownerDocumentHasFocus && dialogFits,
    rowId: row.rowId, mode, keyboard: {tabIntoGrid: entered.presses, arrows: moved.path, focusBeforeEnter: before.element},
    chart, plot: plot && {pass: plot.pass, zeroPlotted: plot.zeroPlotted, missingNotPlotted: plot.missingNotPlotted, gapPreserved: plot.gapPreserved,
      invisibleSamples: plot.invisibleSamples, matchedSamples: plot.matchedSamples, stroke: plot.stroke, lineD: plot.lineD, notes: plot.notes},
    data, dialogRect, dialogFits, focusAfterEscape: focus, screenshot: shotPath};
}

const out = {label: 'S2-HOST-GRID (Executor 03 extension to harness v2)', chooser: cfg.chooser, started: new Date().toISOString(), browsers: {}, runs: []};
for (const name of browsersArg.split(',')) {
  const {browser, version, blocked} = await launch(name);
  out.browsers[name] = {version, blocked: blocked ?? null};
  if (!browser) continue;
  let i = 0;
  try {
    for (const width of [1280, 320]) for (const pal of PALETTES) {
      const entry = cfg.entries[i++ % cfg.entries.length];
      const {context, page, log} = await freshContext(browser, {width, height: 900});
      const tag = `${name}-${width}-${pal.id}`;
      try {
        await page.goto(chooserURL + entry);
        const link = page.getByRole('link', {name: cfg.routes.host.link, exact: true}).first();
        await link.waitFor();
        const {presses} = await tabTo(page, link);
        await page.keyboard.press('Enter');
        await page.getByRole('grid').first().waitFor();
        await markerLocator(page, cfg.routes.host.marker).waitFor();
        const atlas = new URL(page.url()).searchParams.get('atlas');
        const mechanism = await applyPalette(page, pal);
        const passes = [];
        for (const row of cfg.fixture) for (const mode of ['plot', 'table']) passes.push(await rowPass(page, row, mode, tag));
        const overflow = await pageOverflow(page);
        const ok = atlas === cfg.routes.host.atlas && passes.every(p => p.ok) && !overflow.horizontalOverflow && mechanism !== 'none' && logClean(log);
        out.runs.push({browser: name, version, width, palette: pal.id, entry, linkTabPresses: presses, atlas, mechanism, overflow, ok, passes,
          log: {external: log.external, failed: log.failed, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors, local: [...new Set(log.local.map(u => u.replace(/[?#].*$/, '')))]}});
        console.log(ok ? 'passed ' : 'FAILED ', tag, entry, passes.map(p => `${p.rowId}/${p.mode}:${p.ok}${p.plot ? ' inv=' + JSON.stringify(p.plot.invisibleSamples) : ''} f=${p.focusAfterEscape.exact}`).join(' | '));
      } catch (e) {
        out.runs.push({browser: name, version, width, palette: pal.id, entry, ok: false, error: String(e.message).split('\n')[0], log});
        console.log('ERROR  ', tag, e.message.split('\n')[0]);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
}
out.finished = new Date().toISOString();
const esc = out.runs.flatMap(r => r.passes ?? []);
out.summary = {runs: out.runs.length, runsPassed: out.runs.filter(r => r.ok).length, escapes: esc.length, escapesExact: esc.filter(p => p.focusAfterEscape.exact && p.focusAfterEscape.ownerDocumentHasFocus).length};
await writeFile(outPath, JSON.stringify(out, null, 2) + '\n');
console.log('SUMMARY', JSON.stringify(out.summary));
