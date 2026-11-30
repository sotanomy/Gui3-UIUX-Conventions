import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export const atlas = new URL('../GUI3-N08-Tree-Atlas.html', import.meta.url);
export const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export const atlasHash = sha(readFileSync(fileURLToPath(atlas)));
export const profileNames = ['light', 'dark', 'hc-light', 'hc-dark'];
export const pitches = {compact: 22, comfortable: 32, touch: 44};
export const tree = page => page.getByRole('tree', {name: 'Register explorer'});
export const row = (page, id) => tree(page).locator('[role="treeitem"][data-node-id="' + id + '"]');
export async function open(page, scenario) {
  await page.goto(atlas.href + '#' + scenario);
  await tree(page).waitFor();
  await settle(page);
}
export async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
export async function active(page) {
  return tree(page).evaluate(el => {
    const target = el.getAttribute('aria-activedescendant');
    const row = target && el.ownerDocument.getElementById(target);
    return row && el.contains(row) ? Number(row.dataset.nodeId) : null;
  });
}
export async function assertActive(page, id) {
  await page.waitForFunction(id => {
    const el = document.querySelector('[role="tree"]');
    const e = el && el.ownerDocument.getElementById(el.getAttribute('aria-activedescendant'));
    return e && el.contains(e) && e.dataset.nodeId === String(id);
  }, id);
  assert.equal(await active(page), id);
}
export async function assertScrolledIntoWindow(page, id) {
  await page.waitForFunction(id => {
    const el = document.querySelector('[role="tree"]');
    const item = el?.querySelector('[data-node-id="'+id+'"]');
    if (!item) return false;
    const view = el.getBoundingClientRect(), r = item.getBoundingClientRect();
    return r.top >= view.top - 1 && r.bottom <= view.bottom + 1;
  }, id);
}
export function button(page, name) { return page.getByRole('button', {name, exact: true}); }
export async function setProfile(page, theme, density) {
  await page.getByRole('combobox', {name: 'Theme', exact: true}).selectOption(theme);
  await page.getByRole('combobox', {name: 'Density', exact: true}).selectOption(density);
  await settle(page);
}
