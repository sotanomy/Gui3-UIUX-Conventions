import {tabTo, describeActive, focusIdentity, arrowToCell, readSvgPlot, checkPlot, formatChartNumber} from './lib.mjs';
const shotDir = process.env.E03_SHOTS || '/tmp';
async function shot(page, name) { const path = `${shotDir}/${name.replace(/[^a-z0-9.-]+/gi, '_')}.png`; try { await page.screenshot({path}); return path; } catch { return null; } }
export async function rowPass(page, row, mode, tag) {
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

