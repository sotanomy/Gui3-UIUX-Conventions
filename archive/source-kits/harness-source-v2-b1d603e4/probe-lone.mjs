// Host-only preflight: slot 02 host-offline.html opened directly from disk. NOT acceptance evidence.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {sha256File, launch, freshContext, tabTo, describeActive, focusIdentity, arrowToCell, readSvgPlot, checkPlot, formatChartNumber, PALETTES, applyPalette, pageOverflow} from './lib.mjs';
const [hostPath, outPath, shotDir, browsersArg = 'chromium,chromium-full'] = process.argv.slice(2);
await mkdir(shotDir, {recursive: true});
const cfg = {};
const fixture = [
 {rowId: 0, title: 'Core clock samples', series: 'Core clock', renderer: 'svg', x: [0,1,2,3,4,5], pointIds: [0,1,2,3,4,5], values: [0,2,4,null,3,null]},
 {rowId: 1, title: 'Bus clock samples', series: 'Bus clock', renderer: 'svg', x: [0,1,2,3,4,5], pointIds: [0,1,2,3,4,5], values: [1,3,2,4,3,5]}];
async function shot(page, name) { const path = `${shotDir}/${name.replace(/[^a-z0-9.-]+/gi, '_')}.png`; try { await page.screenshot({path}); return path; } catch { return null; } }
const logClean = log => !log.external.length && !log.pageErrors.length && !log.consoleErrors.length && !log.failed.length;
const url = pathToFileURL(hostPath).href;
const out = {hostSha256: await sha256File(hostPath), browsers: {}, runs: []};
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
for (const name of browsersArg.split(',')) {
  const {browser, version, blocked} = await launch(name); out.browsers[name] = {version, blocked: blocked ?? null};
  if (!browser) continue;
  for (const width of [1280]) for (const pal of PALETTES.slice(0,1)) {
    if (width === 320 && pal.id !== 'light') continue;
    const {context, page, log} = await freshContext(browser, {width, height: 900});
    try {
      await page.goto(url); await page.getByRole('grid').first().waitFor();
      const mech = pal.id === 'light' ? 'default' : await applyPalette(page, pal);
      const passes = [];
      for (const row of fixture) for (const mode of ['plot', 'table']) { const p = await rowPass(page, row, mode, `${width}-${pal.id}`); passes.push({mode, ok: p.ok, ...p.observed}); }
      await page.reload(); await page.getByRole('grid').first().waitFor();
      const afterReload = await rowPass(page, fixture[0], 'plot', `${width}-${pal.id}-reload`);
      const r = {browser: name, version, width, palette: pal.id, mechanism: mech, overflow: await pageOverflow(page), passes, afterReload: {ok: afterReload.ok, focus: afterReload.observed.focusAfterEscape},
        log: {external: log.external, failed: log.failed, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors}, ok: passes.every(p => p.ok) && afterReload.ok && logClean(log)};
      out.runs.push(r);
      console.log(r.ok ? 'passed' : 'FAILED', name, width, pal.id, passes.map(p => `${p.rowId}/${p.mode}:${p.ok}${p.plot ? ' inv=' + JSON.stringify(p.plot.invisibleSamples) : ''} focus=${p.focusAfterEscape.exact}`).join(' | '));
    } catch (e) { out.runs.push({browser: name, width, palette: pal.id, ok: false, error: String(e.message).split('\n')[0]}); console.log('ERROR', name, width, pal.id, e.message.split('\n')[0]); }
    finally { await context.close(); }
  }
  await browser.close();
}
await writeFile(outPath, JSON.stringify(out, null, 2));
