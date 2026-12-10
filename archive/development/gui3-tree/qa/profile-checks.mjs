import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {attachQaHarnessToPage, captureAndCompareVisual, runAxeAudit} from '@gui3/qa/browser';
import {open, pitches, profileNames, setProfile, settle, tree} from './support.mjs';

const require = createRequire(import.meta.url);
const axe = require.resolve('axe-core/axe.min.js');

export async function checkProfiles(page) {
  const results = [];
  await open(page, 'explore');
  const harness = await attachQaHarnessToPage(page);
  for (const theme of profileNames) {
    for (const [density, expectedPitch] of Object.entries(pitches)) {
      await setProfile(page, theme, density);
      const reading = await tree(page).evaluate(el => {
        const rows = Array.from(el.querySelectorAll('[role="treeitem"]'));
        const root = el.closest('.gui3-root');
        return {
          theme: root.getAttribute('data-gui3-theme'),
          density: root.getAttribute('data-gui3-density'),
          pitch: rows[0].getBoundingClientRect().height,
          token: getComputedStyle(el).getPropertyValue('--gui3-row-height').trim(),
          positions: rows.map(row => ({
            level: Number(row.getAttribute('aria-level')),
            size: Number(row.getAttribute('aria-setsize')),
            position: Number(row.getAttribute('aria-posinset')),
            selected: row.getAttribute('aria-selected')
          }))
        };
      });
      const {positions, ...geometry} = reading;
      assert.equal(geometry.theme, theme);
      assert.equal(geometry.density, density);
      assert.equal(geometry.pitch, expectedPitch);
      assert.equal(geometry.token, expectedPitch + 'px');
      assert.ok(positions.length > 1 && positions.length < 140);
      assert.ok(positions.every(r => r.level > 0 && r.position > 0 && r.position <= r.size && ['true','false'].includes(r.selected)));
      const audit = await runAxeAudit(page, axe, theme+'-'+density);
      const structure = await harness.auditA11yTree();
      results.push({...geometry, checkedRows: positions.length, audit, structure});
      if (!audit.ok || !structure.ok) console.error(theme, density, JSON.stringify({audit, structure}));
    }
  }
  return results;
}
export async function visualChecks(context, engineName, referenceDir, outputDir) {
  await mkdir(outputDir, {recursive: true});
  const results = {};
  for (const theme of profileNames) {
    const filename = engineName + '-' + theme + '.png';
    const baselineFile = new URL(filename, referenceDir);
    const outputFile = new URL(filename, outputDir);
    async function frame() {
      const page = await context.newPage();
      await open(page, 'collapse');
      await setProfile(page, theme, 'compact');
      await tree(page).focus();
      await page.mouse.move(0,0);
      await settle(page);
      return page;
    }
    const first = await frame();
    const firstBytes = await first.screenshot({animations:'disabled', caret:'hide'});
    await first.close();
    await writeFile(outputFile, firstBytes);
    let frozen;
    try { frozen = await readFile(baselineFile); } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
    const second = await frame();
    const repeat = await captureAndCompareVisual(second, firstBytes);
    const candidateReference = frozen ? await captureAndCompareVisual(second, frozen) : null;
    await second.close();
    results[theme] = {repeat, candidateReference};
  }
  return results;
}
