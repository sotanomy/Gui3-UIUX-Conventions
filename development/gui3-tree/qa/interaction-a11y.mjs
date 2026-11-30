import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {runAxeAudit} from '@gui3/qa/browser';
import {assertActive, open, pitches, row, setProfile, tree} from './support.mjs';

const require = createRequire(import.meta.url);
const axe = require.resolve('axe-core/axe.min.js');
export async function checkInteractionAccessibility(page) {
  await open(page,'context');
  await tree(page).focus();
  await page.keyboard.press('Shift+F10');
  const menu = page.getByRole('menu', {name:'CONTROL actions'});
  await menu.waitFor();
  const menuAudit = await runAxeAudit(page, axe, 'keyboard-context-menu');
  await page.keyboard.press('Escape');
  await menu.waitFor({state:'hidden'});
  await page.keyboard.press('ArrowDown');
  await assertActive(page,1);
  await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  const marker = await row(page,0).evaluate(el=>{
    const pseudo=getComputedStyle(el,'::before');
    const focused=el.closest('[role="tree"]').querySelector('[data-active]');
    const css=getComputedStyle(focused);
    return {forcedColors:matchMedia('(forced-colors: active)').matches, selected:el.getAttribute('aria-selected'),
      selectedMarkerWidth:parseFloat(pseudo.borderInlineStartWidth), selectedMarkerStyle:pseudo.borderInlineStartStyle,
      focusOutlineWidth:parseFloat(css.outlineWidth), focusOutlineStyle:css.outlineStyle,
      focusedIsSelected:focused.getAttribute('aria-selected')==='true'};
  });
  assert.equal(marker.forcedColors,true);
  assert.equal(marker.selected,'true');
  assert.equal(marker.focusedIsSelected,false);
  assert.ok(marker.selectedMarkerWidth>=1 && marker.selectedMarkerStyle==='solid');
  assert.ok(marker.focusOutlineWidth>=1 && marker.focusOutlineStyle==='solid');
  await page.emulateMedia({forcedColors:'none',reducedMotion:'reduce'});
  const disclosureTargets={};
  for (const density of ['compact','comfortable','touch']) {
    await setProfile(page,'light',density);
    const bounds=await row(page,51000).locator('[data-tree-disclosure]').boundingBox();
    assert.ok(bounds);
    disclosureTargets[density]={width:bounds.width,height:bounds.height};
    if (density==='touch') assert.ok(bounds.width>=pitches.touch && bounds.height>=pitches.touch);
  }
  assert.equal(menuAudit.ok,true,JSON.stringify(menuAudit.violations));
  return {menuAudit,marker,disclosureTargets};
}
