// Iteration 0002 · Executor 03 · F-1 run on host payloads opened directly from disk (offline). Probe files are test inputs, never candidates.
// Usage: node f1.mjs <f1Dir> <out.json> <browsers>
import {readFile, writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {sha256File, launch, freshContext, tabTo, focusIdentity, arrowToCell, readSvgPlot, checkPlot, formatChartNumber} from './lib.mjs';
const [dir, outPath, browsersArg = 'chromium,chromium-full,firefox'] = process.argv.slice(2);
const inputs = JSON.parse(await readFile(`${dir}/inputs.json`, 'utf8'));
const X6 = [0,1,2,3,4,5], X5 = [0,1,2,3,4];
const cases = [
  {file: 'shipped-r1-host', renderer: 'svg', row: {rowId: 0, title: 'Core clock samples', x: X6, values: [0,2,4,null,3,1]}, expect: 'pass (shipped fixture)'},
  {file: 'probe-lone-trailing', renderer: 'svg', row: {rowId: 0, title: 'Core clock samples', x: X6, values: [0,2,4,null,3,null]}, expect: 'F-1: index 4 invisible'},
  {file: 'probe-lone-interior', renderer: 'svg', row: {rowId: 0, title: 'Core clock samples', x: X6, values: [0,null,4,null,3,1]}, expect: 'F-1 shape: index 2 isolated between nulls'},
  {file: 'v11-host-historical', renderer: 'svg', row: {rowId: 0, title: 'Core clock samples', x: X5, values: [0,2,3,null,2]}, expect: 'known F-1 on unchanged v11 row 0: index 4 invisible'},
];
const out = {label: 'F-1 separate run (Executor 03, Iteration 0002)', inputs, browsers: {}, runs: []};
for (const name of browsersArg.split(',')) {
  const {browser, version, blocked} = await launch(name); out.browsers[name] = {version, blocked: blocked ?? null};
  if (!browser) continue;
  for (const c of cases) {
    const path = `${dir}/${c.file}.html`;
    const {context, page, log} = await freshContext(browser, {width: 1280, height: 900});
    try {
      await page.goto(pathToFileURL(path).href); const grid = page.getByRole('grid').first(); await grid.waitFor();
      const rowEl = grid.getByRole('row').filter({has: page.getByRole('checkbox', {name: `Select row ${c.row.rowId}`, exact: true})});
      const handle = await rowEl.getByRole('button', {name: 'Open chart detail for History', exact: true}).elementHandle();
      const cell = await handle.evaluateHandle(b => b.closest('[role="gridcell"]'));
      const firstCell = grid.locator('[role="gridcell"][tabindex="0"], [role="columnheader"][tabindex="0"]').first();
      await tabTo(page, (await firstCell.count()) ? firstCell : grid.locator('[role="gridcell"]').first()); await arrowToCell(page, cell);
      await page.keyboard.press('Enter');
      const dialog = page.locator('dialog[open]').first(); await dialog.waitFor();
      const card = dialog.locator('.gui3-chart-card').first(); await card.waitFor(); await page.waitForTimeout(900);
      const renderer = await card.getAttribute('data-gui3-chart-renderer');
      const plot = checkPlot(await readSvgPlot(await card.elementHandle()), c.row.x, c.row.values);
      const toggle = card.getByRole('button', {name: 'Toggle accessible data table', exact: true}); await tabTo(page, toggle, {max: 40}); await page.keyboard.press('Space');
      const table = await card.locator('table.gui3-chart-data-table tbody tr').evaluateAll(trs => trs.map(tr => [...tr.cells].map(td => td.textContent.trim())));
      const expectedTable = c.row.values.map((v, i) => [String(i), formatChartNumber(c.row.x[i]), formatChartNumber(v)]);
      await page.keyboard.press('Escape'); await dialog.waitFor({state: 'hidden'}); await page.waitForTimeout(50);
      const focus = await focusIdentity(handle);
      out.runs.push({browser: name, version, file: c.file, sha256: await sha256File(path), renderer, values: c.row.values, expect: c.expect,
        plot: {pass: plot.pass, zeroPlotted: plot.zeroPlotted, missingNotPlotted: plot.missingNotPlotted, gapPreserved: plot.gapPreserved, invisibleSamples: plot.invisibleSamples, markerCount: plot.markerCount, lineD: plot.lineD, notes: plot.notes},
        table: {rows: table, equal: JSON.stringify(table) === JSON.stringify(expectedTable)}, focus: {exact: focus.exact, hasFocus: focus.ownerDocumentHasFocus},
        log: {external: log.external.length, pageErrors: log.pageErrors, consoleErrors: log.consoleErrors}});
      console.log(name, c.file, JSON.stringify(c.row.values), 'pass', plot.pass, 'invisible', JSON.stringify(plot.invisibleSamples), 'markers', plot.markerCount, 'table', JSON.stringify(table.map(r => r[2])), 'focus', focus.exact, '| d=', plot.lineD);
    } catch (e) { out.runs.push({browser: name, file: c.file, error: String(e.message).split('\n')[0]}); console.log('ERROR', name, c.file, e.message.split('\n')[0]); }
    finally { await context.close(); }
  }
  await browser.close();
}
await writeFile(outPath, JSON.stringify(out, null, 2) + '\n');
