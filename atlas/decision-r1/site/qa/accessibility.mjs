import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const url = pathToFileURL(resolve(process.env.GUI3_ATLAS_FILE || resolve(here, '../dist/index.html'))).href;
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const browser = await chromium.launch({headless:true, executablePath: process.env.GUI3_BROWSER_PATH || undefined});
const page = await browser.newPage({viewport:{width:1440,height:960}, offline:true, reducedMotion:'reduce'});
const findings = [];
try {
  const ids = ['BasePressable','registerOverlay','attachRovingFocus','inSafeTriangle','Icon','CommercialIcon','Portal','createPortalHost','attachHoverIntent','toThemeIcon','fromThemeIcon','iconNameById','isIconName','createIconAdapter'];
  for (const route of ['catalog', ...ids.map(id=>'api/'+id)]) {
    await page.goto(url + '#/' + route);
    await page.locator('h1').first().waitFor();
    if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({path:axe});
    const themes = ['light', 'dark', 'hc-light', 'hc-dark'];
    for (const theme of themes) {
      await page.getByLabel('Theme', {exact:true}).selectOption(theme);
      const results = await page.evaluate(async () => {
        const result = await window.axe.run(document, {runOnly:{type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
        return result.violations.map(v=>({id:v.id, nodes:v.nodes.slice(0,5).map(n=>[n.target,n.failureSummary])}));
      });
      console.log(`${route} ${theme}: ${results.length} rule violations`, results.map(r=>r.id+':'+r.nodes.map(n=>n[0]).join('|')).join(', '));
      if (results.length) findings.push({route,theme,results});
    }
  }
  if (findings.length) console.log(JSON.stringify(findings, null, 2));
  assert.equal(findings.length, 0, 'Automated accessibility issues');
} finally { await browser.close(); }
