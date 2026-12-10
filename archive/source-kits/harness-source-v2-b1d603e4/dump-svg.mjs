// Debug aid: dump the chart-detail SVG for row 0 of a host route.
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {launch, freshContext} from './lib.mjs';
const [file, atlas, out] = process.argv.slice(2);
const {browser} = await launch('chromium');
const {context, page} = await freshContext(browser);
await page.goto(pathToFileURL(file).href + '?atlas=' + atlas);
const cell = page.getByRole('row').filter({has: page.getByRole('checkbox', {name: 'Select row 0', exact: true})}).getByRole('button', {name: 'Open chart detail for History'});
await cell.locator('..').focus(); await page.keyboard.press('Enter');
await page.locator('dialog[open] .gui3-chart-echarts-mount svg').first().waitFor(); await page.waitForTimeout(1200);
await writeFile(out, await page.locator('dialog[open] .gui3-chart-echarts-mount svg').first().evaluate(s => s.outerHTML));
await context.close(); await browser.close();
