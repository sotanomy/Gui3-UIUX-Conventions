import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { chromium, firefox } from 'playwright';

const require = createRequire(import.meta.url);
const engine = process.env.GUI3_BROWSER ?? 'chromium';
assert.ok(['chromium', 'firefox'].includes(engine));
const browser = await ({ chromium, firefox }[engine]).launch({ executablePath: process.env.GUI3_BROWSER_PATH || undefined });
const context = await browser.newContext({ offline: true, viewport: { width: 1150, height: 760 } });
const page = await context.newPage();
const results = [];
const options = { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } };
async function scan(tab, state) {
  await tab.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const result = await tab.evaluate(options => window.axe.run(document, options), options);
  const violations = result.violations.map(rule => ({
    id: rule.id, impact: rule.impact, help: rule.help,
    nodes: rule.nodes.map(node => ({ target: node.target, detail: node.failureSummary }))
  }));
  results.push({ state, passedRules: result.passes.length, needsReview: result.incomplete.map(rule => rule.id), violations });
}
// Dialogs paint in the browser's top layer. Check the solid foreground/background pairs
// independently for text that axe may leave for review on a nested native modal.
async function dialogTextContrast(dialog) {
  return dialog.evaluate(el => {
    function channels(css) {
      const rgba = css.match(/[\d.]+/g)?.map(Number);
      if (!rgba || rgba.length < 3) throw new Error('Unexpected color ' + css);
      return rgba;
    }
    function luminance(rgb) {
      const [r, g, b] = rgb.slice(0, 3).map(c => {
        c /= 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    }
    return [...el.querySelectorAll('h2,p,strong,button')].map(node => {
      let bg;
      for (let parent = node; parent; parent = parent.parentElement) {
        bg = channels(getComputedStyle(parent).backgroundColor);
        if (bg.length === 3 || bg[3] === 1) break;
        if (bg[3] > 0) throw new Error('Requires compositing: ' + bg);
      }
      const fg = channels(getComputedStyle(node).color);
      if (fg[3] < 1) throw new Error('Partial-alpha foreground');
      const a = luminance(fg), b = luminance(bg);
      return { text: node.textContent, ratio: (Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05) };
    });
  });
}
try {
  await page.goto(new URL('../reviewer/index.html', import.meta.url).href);
  const root = page.locator('main.desk');
  await root.waitFor();
  for (const theme of ['light', 'dark', 'hc-light', 'hc-dark']) {
    await page.getByRole('combobox', {name: 'Theme', exact: true}).selectOption(theme);
    await scan(page, 'main/' + theme);
  }
  await page.getByRole('combobox', {name: 'Theme', exact: true}).selectOption('light');
  await page.getByRole('button', { name: 'Pin inspector' }).click();
  await scan(page, 'pinned');
  await page.getByRole('button', { name: 'Mark reviewed…' }).click();
  await scan(page, 'nested confirmation');
  const contrast = await dialogTextContrast(page.getByRole('dialog', { name: 'Mark object reviewed', exact: true }));
  assert.ok(contrast.length > 0 && contrast.every(pair => pair.ratio >= 4.5), JSON.stringify(contrast));
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  const popup = page.waitForEvent('popup');
  await page.getByRole('button', { name: 'Open window' }).click();
  const aux = await popup;
  await aux.getByRole('button', { name: 'Pin inspector' }).waitFor();
  await scan(aux, 'auxiliary window');
  const report = { browser: engine + ' ' + browser.version(), engine: 'axe-core ' + require('axe-core/package.json').version, nestedDialogContrast: contrast, results };
  if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(report, null, 2) + '\n');
  for (const state of results) console.log(state.state, state.violations.length, 'violations');
  assert.ok(results.every(state => state.violations.length === 0), 'See state and target details in the JSON report.');
} finally {
  await browser.close();
}
