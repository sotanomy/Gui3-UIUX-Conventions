import assert from 'node:assert/strict';

const button = (scope, name) => scope.getByRole('button', {name, exact: true});
const dialog = (scope, name) => scope.getByRole('dialog', {name, exact: true});
const menuitem = (scope, name) => scope.getByRole('menuitem', {name, exact: true});
const focusIs = async target => assert.equal(await target.evaluate(e => e === e.ownerDocument.activeElement), true);
const actions = async page => JSON.parse(await page.locator('#actions').textContent());

export const interactionChecks = {
  async 'controlled combobox filters, skips unavailable options and respects a host selection change'(page) {
    const field = page.getByRole('combobox', {name: 'Signal under test'});
    assert.equal(await field.inputValue(), 'Capture clock');
    await field.fill('cap');
    assert.equal(await page.getByRole('option').count(), 2);
    await field.press('Escape');
    assert.equal(await field.inputValue(), 'Capture clock');
    await field.fill('unmatched');
    await page.getByText('No test signals', {exact: true}).waitFor();
    await field.press('Enter');
    assert.equal(await page.getByLabel('Committed signal').textContent(), 'capture');
    await field.fill('reset');
    await field.press('ArrowDown');
    await field.press('Enter');
    assert.equal(await page.getByLabel('Committed signal').textContent(), 'reset');
    assert.equal((await actions(page)).at(-1).entityId, 0);
    await field.fill('cap');
    const blocked = page.getByRole('option', {name: 'Capture reserved'});
    assert.equal(await blocked.getAttribute('aria-disabled'), 'true');
    await field.press('ArrowDown');
    await field.press('ArrowDown');
    await field.press('Enter');
    assert.equal(await page.getByLabel('Committed signal').textContent(), 'capture');
    await button(page, 'Set external selection').click();
    assert.equal(await field.inputValue(), 'Reset request');
  },

  async 'segmented control separates navigation from committing a value'(page) {
    const segmented = page.getByRole('group', {name:'Scope', exact:true});
    const first = button(segmented, 'Open'), last = button(segmented, 'Export');
    assert.equal(await first.getAttribute('aria-pressed'), 'true');
    await first.focus();
    await first.press('ArrowRight');
    await focusIs(last);
    assert.equal(await first.getAttribute('aria-pressed'), 'true');
    await last.press('Space');
    assert.equal(await last.getAttribute('aria-pressed'), 'true');
    assert.deepEqual((await actions(page)).at(-1), {type:'select', itemId:2, entityId:0});
    await last.press('Home');
    await focusIs(first);
    await first.press('Enter');
    assert.deepEqual((await actions(page)).at(-1), {type:'select', itemId:0, entityId:0});
  },

  async 'dropdown and split use distinct command paths and dismiss correctly'(page) {
    const drop = button(page, 'Source actions'), split = button(page, 'Other refresh actions');
    await drop.focus();
    await drop.press('ArrowDown');
    const first = menuitem(page, 'Open'), last = menuitem(page, 'Export');
    await focusIs(first);
    await first.press('ArrowDown');
    await focusIs(last);
    await last.press('Enter');
    assert.deepEqual((await actions(page)).at(-1), {type:'menu', itemId:2, entityId:0});
    await page.getByRole('menu').waitFor({state:'hidden'});
    await button(page, 'Refresh source').click();
    assert.deepEqual((await actions(page)).at(-1), {type:'press', entityId:0});
    await split.focus();
    await split.press('ArrowUp');
    await focusIs(last);
    await last.press('Home');
    await focusIs(first);
    await first.press('Enter');
    assert.deepEqual((await actions(page)).at(-1), {type:'menu', itemId:0, entityId:0});
    await split.click();
    await page.getByRole('menu').waitFor();
    await button(page, 'Outside layers').click();
    await page.getByRole('menu').waitFor({state:'hidden'});
    await split.press('ArrowDown');
    await page.keyboard.press('Escape');
    await focusIs(split);
    await split.press('ArrowDown');
    await page.keyboard.press('Tab');
    await page.getByRole('menu').waitFor({state:'hidden'});
    await focusIs(button(page,'After split'));
  },

  async 'copy reads its owner document clipboard and reports pending, success and denial'(page) {
    await page.evaluate(() => {
      window.testCopies = [];
      const clipboard = {writeText: text => {
        window.testCopies.push(text);
        return new Promise((resolve, reject) => {window.settleCopy = ok => ok ? resolve() : reject(new Error('clipboard denied'));});
      }};
      Object.defineProperty(navigator, 'clipboard', {configurable:true, value: clipboard});
    });
    const copy = button(page, 'Copy from browser');
    await copy.click();
    assert.equal(await copy.getAttribute('data-copy-state'), 'pending');
    await copy.evaluate(e => e.click());
    assert.deepEqual(await page.evaluate(() => window.testCopies), ['sig:0']);
    await page.evaluate(() => window.settleCopy(true));
    await page.waitForSelector('[data-copy-state="copied"]');
    assert.deepEqual((await actions(page)).at(-1), {type:'copied', entityId:0});
    await copy.click();
    await page.evaluate(() => window.settleCopy(false));
    await page.waitForSelector('[data-copy-state="error"]');
    assert.equal((await actions(page)).at(-1).type, 'copyError');
    assert.equal(await copy.isEnabled(), true);
    await copy.click();
    await page.evaluate(() => window.settleCopy(true));
    await page.waitForSelector('[data-copy-state="copied"]');
    assert.equal((await actions(page)).length, 3);
    const host = button(page, 'Copy via host');
    await host.click();
    await host.locator('xpath=self::*[@data-copy-state="error"]').waitFor();
    assert.equal((await actions(page)).at(-1).type, 'copyError');
    assert.deepEqual(await page.evaluate(() => window.testCopies), ['sig:0','sig:0','sig:0']);
  },

  async 'tooltip supports pointer and focus; hover card allows keyboard interaction'(page) {
    const target = button(page,'Explain inspection');
    await target.hover();
    let tip = page.getByRole('tooltip');
    await tip.waitFor();
    assert.equal(await tip.innerText(),'Inspect a single signal.');
    await button(page, 'Outside layers').hover();
    await tip.waitFor({state:'hidden'});
    await target.focus();
    await tip.waitFor();
    const id = await tip.getAttribute('id');
    assert.ok(id && (await target.getAttribute('aria-describedby')).split(/\s+/).includes(id));
    await target.press('Escape');
    await tip.waitFor({state:'hidden'});
    const trigger = button(page,'Open signal preview');
    const card = dialog(page,'Signal preview');
    await trigger.hover();
    await card.waitFor();
    await button(card,'Inspect preview').hover();
    // Exceed the published close delay to check that travelling to content keeps it open.
    await page.waitForTimeout(450);
    assert.equal(await card.isVisible(), true);
    await button(page, 'Outside layers').hover();
    await card.waitFor({state:'hidden'});
    await trigger.focus();
    await trigger.press('Enter');
    await card.waitFor();
    await button(card,'Inspect preview').focus();
    await page.keyboard.press('Escape');
    await card.waitFor({state:'hidden'});
    await focusIs(trigger);
  },

  async 'nested popovers restore focus and isolate overlay stacks by owner document'(page) {
    const frame = page.frameLocator('iframe[title="Second workbench"]');
    const outer = dialog(page,'Main properties'), inner = dialog(page,'Main nested properties');
    const innerTrigger = button(page,'Main details');
    await button(page, 'Main settings').click();
    await innerTrigger.click();
    await inner.waitFor();
    assert.equal(await outer.isVisible(), true);
    await button(frame, 'Frame settings').click();
    await button(frame, 'Frame details').click();
    const frameOuter = dialog(frame,'Frame properties'), frameInner = dialog(frame,'Frame nested properties');
    await frameInner.waitFor();
    const scope = await frameInner.evaluate(el => {
      const portal = el.closest('[data-gui3-portal]');
      return [portal?.getAttribute('data-gui3-theme'),portal?.getAttribute('data-gui3-density')];
    });
    assert.deepEqual(scope, ['dark','touch']);
    await frame.locator('body').evaluate(body => {
      body.dataset.gui3Density = 'comfortable';
      body.style.setProperty('--vscode-focusBorder', 'rgb(23, 45, 67)');
    });
    await frameInner.locator('xpath=ancestor::*[@data-gui3-portal and @data-gui3-density="comfortable"]').waitFor({state:'attached'});
    const border = await frameInner.evaluate(el => el.ownerDocument.defaultView.getComputedStyle(el).getPropertyValue('--vscode-focusBorder').trim());
    assert.equal(border, 'rgb(23, 45, 67)');
    assert.equal(await inner.evaluate(el => el.closest('[data-gui3-portal]').getAttribute('data-gui3-density')),'compact');
    await button(frameInner, 'Frame value').focus();
    await page.keyboard.press('Escape');
    await frameInner.waitFor({state:'hidden'});
    assert.equal(await frameOuter.isVisible(), true);
    await focusIs(button(frame,'Frame details'));
    assert.equal(await inner.isVisible(), true);
    await page.keyboard.press('Escape');
    await frameOuter.waitFor({state:'hidden'});
    await focusIs(button(frame,'Frame settings'));
    assert.equal(await outer.isVisible(), true);
    await button(inner, 'Main value').focus();
    await page.keyboard.press('Escape');
    await inner.waitFor({state:'hidden'});
    await focusIs(innerTrigger);
    const nestedMenu = button(outer, 'Main commands');
    await nestedMenu.press('ArrowDown');
    await page.getByRole('menu').waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('menu').waitFor({state:'hidden'});
    await focusIs(nestedMenu);
    assert.equal(await outer.isVisible(), true);
    await page.keyboard.press('Escape');
    await outer.waitFor({state:'hidden'});
    await focusIs(button(page,'Main settings'));
  },

  async 'anchored content follows layout shifts and fits 320 and 520 px panes'(page) {
    const anchor = button(page,'Main settings');
    await anchor.click();
    const surface = dialog(page,'Main properties');
    await surface.waitFor();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const original = await anchor.boundingBox();
    await page.getByRole('heading',{name:'Primitive interaction fixture'}).evaluate(el=>{ el.style.marginBlockEnd='82px'; });
    await page.waitForFunction(initial => {
      const anchor = document.querySelector('button[aria-label="Main settings"]').getBoundingClientRect();
      const popup = document.querySelector('[role=dialog]').getBoundingClientRect();
      return anchor.y > initial+35 && Math.abs(popup.top - anchor.bottom) < 15;
    },original.y);
    await page.keyboard.press('Escape');
    await page.setViewportSize({width:320,height:520});
    await anchor.click();
    for (const width of [320,520]) {
      await page.setViewportSize({width,height:520});
      await page.waitForFunction(() => {
        const el = document.querySelector('[role=dialog]');
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.left >= -1 && r.right <= innerWidth+1 && r.top >= -1 && r.bottom <= innerHeight+1;
      });
    }
    await button(page,'Outside layers').click();
    await surface.waitFor({state:'hidden'});
    await focusIs(button(page,'Outside layers'));
  }
};
