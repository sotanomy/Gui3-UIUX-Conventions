import assert from 'node:assert/strict';

async function activate(page, id) {
  await page.locator(id).focus();
  await page.keyboard.press('Enter');
}

export async function checkWindow(main, waitForAux) {
  const [aux] = await Promise.all([waitForAux(), activate(main, '#detach')]);
  await aux.waitForLoadState('load');
  await main.bringToFront();
  await activate(main, '#open');
  assert.equal(await main.locator('#inspector').count(), 1);
  await aux.bringToFront();
  assert.equal(await aux.evaluate(() => typeof window.opener?.openInspector), 'function');
  await activate(aux, '#open');
  const inspector = aux.locator('#inspector');
  await inspector.waitFor({state: 'visible'});
  assert.equal(await inspector.evaluate(el => el.matches(':modal')), true);
  await aux.waitForFunction(() => getComputedStyle(document.getElementById('inspector')).getPropertyValue('--gui3-action-target-size').trim() === '44px');
  const hostData = await inspector.evaluate(el => {
    const host = el.parentElement;
    const css = el.ownerDocument.defaultView.getComputedStyle(el);
    return [host.parentElement === el.ownerDocument.body, host.classList.contains('gui3-root'), host.dataset.gui3Theme, host.dataset.gui3Density, css.getPropertyValue('--gui3-editor-bg').trim()];
  });
  assert.deepEqual(hostData, [true, true, 'hc-dark', 'touch', 'rgb(11, 22, 33)']);
  assert.equal(await main.locator('dialog').count(), 0);
  console.log('PASS parent-owned controller mounts a native dialog with auxiliary-window CSS and local host tokens');

  await aux.evaluate(() => {
    const root = document.getElementById('workbench');
    root.dataset.gui3Density = 'comfortable';
    root.dataset.gui3Theme = 'dark';
    root.style.setProperty('--vscode-editor-background', 'rgb(44, 55, 66)');
  });
  await aux.waitForFunction(() => {
    const dialog = document.getElementById('inspector');
    const css = getComputedStyle(dialog);
    return dialog.parentElement.dataset.gui3Theme === 'dark' && css.getPropertyValue('--gui3-action-target-size').trim() === '32px' && css.getPropertyValue('--gui3-editor-bg').trim() === 'rgb(44, 55, 66)';
  });
  assert.equal(await main.locator('#inspector').evaluate(el => el.parentElement.dataset.gui3Density), 'compact');
  console.log('PASS live theme, density, and scoped host color updates remain local to the auxiliary document');

  const focusWithin = await aux.evaluate(() => {
    document.getElementById('outside').focus();
    return document.getElementById('inspector').contains(document.activeElement);
  });
  assert.equal(focusWithin, true);
  await aux.locator('#inspector-action').focus();
  await aux.keyboard.press('Enter');
  assert.equal(await aux.locator('#inspector [data-gui3-portal] #details').count(), 1);
  assert.equal(await aux.locator('link[rel=stylesheet]').count(), 1);
  await aux.keyboard.press('Escape');
  assert.deepEqual(await aux.evaluate(() => window.dismissals), [{name: 'details', reason: 'escape', focus: 'inspector-action'}]);
  assert.equal(await inspector.evaluate(el => el.matches(':modal')), true);
  assert.equal(await main.locator('#inspector').count(), 1);
  console.log('PASS native modal containment and top-layer nesting, one Escape restores the inner trigger');

  const scrollBeforeDismiss = await aux.evaluate(() => {
    document.body.style.minHeight = '400vh';
    window.scrollTo(0, Math.max(100, window.innerHeight));
    return window.scrollY;
  });
  assert.ok(scrollBeforeDismiss > 0, 'make the launcher off-screen');
  await aux.keyboard.press('Escape');
  assert.equal(await aux.evaluate(() => window.scrollY), scrollBeforeDismiss);
  assert.equal(await aux.locator('#inspector').count(), 0);
  assert.deepEqual(await aux.evaluate(() => window.dismissals.at(-1)), {name: 'inspector', reason: 'escape', focus: 'open'});
  assert.equal(await aux.locator('[data-gui3-portal]').count(), 0);
  assert.equal(await main.locator('#inspector').count(), 1);
  await aux.close();
  await main.bringToFront();
  await main.locator('#inspector-action').focus();
  await main.keyboard.press('Escape');
  assert.deepEqual(await main.evaluate(() => window.dismissals), [{name: 'inspector', reason: 'escape', focus: 'open'}]);
  console.log('PASS second Escape restores auxiliary launcher without scrolling; opener stack survives auxiliary teardown');
}
