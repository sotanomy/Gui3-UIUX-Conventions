import assert from 'node:assert/strict';

const button = (page, name) => page.getByRole('button', {name, exact:true});
const control = (page, label) => page.getByLabel(label, {exact:true});
const focused = loc => loc.evaluate(el => el === el.ownerDocument.activeElement);

async function auxiliaryOwner(page, context, isReact) {
  const mount = isReact ? 'Mount portal' : 'Create host';
  const dispose = isReact ? 'Unmount portal' : 'Dispose host';
  const content = page.locator('[data-gui3-portal] [data-atlas-host-content]');
  await button(page, mount).click();
  await content.waitFor();
  assert.equal(await content.evaluate(el => el.ownerDocument === document), true);
  await button(page, dispose).click();
  await content.waitFor({state:'detached'});
  const [child] = await Promise.all([context.waitForEvent('page'), button(page, 'Open auxiliary window').click()]);
  await button(child, isReact ? 'Mount in this window' : 'Create in this window').click();
  await child.locator('[data-gui3-portal] [data-atlas-host-content]').waitFor();
  assert.equal(await content.count(), 0, 'auxiliary portal belongs to auxiliary document');
  await child.close();
}

export const exercise = {
  Portal: (p, c) => auxiliaryOwner(p, c, true),
  createPortalHost: (p, c) => auxiliaryOwner(p, c, false),
  async registerOverlay(page) {
    const launcher = button(page, 'Open inspector');
    await launcher.click();
    const dialog = page.getByRole('dialog', {name:'Capture inspector'});
    await dialog.waitFor();
    assert.equal(await dialog.evaluate(el => el.matches(':modal')), true);
    const nested = button(page, 'Open confirmation');
    await nested.click();
    const confirm = page.getByRole('dialog', {name:'Confirm review'});
    await confirm.waitFor();
    await page.keyboard.press('Escape');
    await confirm.waitFor({state:'hidden'});
    assert.equal(await focused(nested), true);
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert.equal(await focused(launcher), true);
  },
  async attachRovingFocus(page) {
    const toolbar = page.getByRole('toolbar', {name:'Object tools'});
    const find = button(toolbar, 'Find'), copy = button(toolbar, 'Copy');
    await find.focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await focused(copy), true, 'skip disabled Filter');
    await page.keyboard.press('Home');
    assert.equal(await focused(find), true);
    const rename = button(toolbar, 'Rename');
    await rename.click();
    const input = control(page, 'Object name');
    await input.fill('Capture A');
    await page.keyboard.press('Escape');
    await input.waitFor({state:'hidden'});
    assert.equal(await focused(rename), true);
  },
  async attachHoverIntent(page) {
    const anchor = button(page, 'Preview layer');
    await anchor.hover();
    const panel = page.getByRole('region', {name:'Layer preview'});
    await panel.waitFor();
    await panel.hover();
    assert.equal(await panel.isVisible(), true);
    await button(page, 'Close preview').click();
    await panel.waitFor({state:'hidden'});
    await anchor.focus();
    await page.keyboard.press('Enter');
    await panel.waitFor();
  },
  async inSafeTriangle(page) {
    const x = control(page, 'Sample X'), y = control(page, 'Sample Y');
    await x.fill('10');
    await y.fill('15');
    await page.getByText('Outside safe triangle', {exact:true}).waitFor();
    await x.fill('174');
    await y.fill('95');
    await page.getByText('Inside safe triangle', {exact:true}).waitFor();
    const board = page.getByRole('group', {name:/Safe triangle coordinate board/});
    await board.focus();
    await page.keyboard.press('Shift+ArrowRight');
    assert.equal(await x.inputValue(), '184');
  }
};

Object.assign(exercise, {
  async Icon(page) {
    const copy = button(page, 'Preview copy');
    await copy.click();
    assert.equal(await copy.getAttribute('aria-pressed'), 'true');
    await control(page, 'Size').selectOption('24');
    await page.getByRole('checkbox', {name:'Named image'}).check();
    await control(page, 'Image label').fill('Copy glyph sample');
    const svg = page.getByRole('img', {name:'Copy glyph sample'});
    await svg.waitFor();
    assert.equal(Math.round((await svg.boundingBox()).width), 24);
  },
  async CommercialIcon(page) {
    const search = control(page, 'Search glyphs');
    await search.fill('register-database');
    await button(page, 'Select register-database').click();
    await search.fill('missing-no-such-glyph');
    await button(page, 'Clear filters').click();
    await button(page, 'Next').click();
    assert.equal(await button(page, 'Previous').isEnabled(), true);
    assert.equal(await page.getByRole('group', {name:'Matching glyphs'}).getByRole('button').count(), 12);
  },
  async toThemeIcon(page) {
    await button(page, 'Unknown').click();
    await page.locator('.icon-query-output').getByText('RangeError').waitFor();
    await button(page, 'Restore sample').click();
    assert.equal(await page.locator('.icon-query-output output').textContent(), '{"id":"inspect"}');
  },
  async fromThemeIcon(page) {
    await button(page, 'Malformed JSON').click();
    await page.locator('.icon-query-output').getByText('SyntaxError').waitFor();
    await button(page, 'Restore sample').click();
    assert.equal(await page.locator('.icon-query-output output').textContent(), 'copy');
  },
  async isIconName(page) {
    await button(page, 'Internal ID').click();
    assert.equal(await page.locator('.icon-query-output output').textContent(), 'true');
    await button(page, 'Misspelling').click();
    assert.equal(await page.locator('.icon-query-output output').textContent(), 'false');
  },
  async iconNameById(page) {
    await button(page, 'First ID').click();
    assert.equal(await page.locator('.icon-query-output output').textContent(), 'add');
    await button(page, 'Out of range').click();
    assert.equal(await page.locator('.icon-query-output output').textContent(), 'undefined');
  },
  async createIconAdapter(page) {
    await page.getByRole('checkbox', {name:'Try empty path'}).check();
    await page.locator('output').filter({hasText:'Missing SVG path for GUI3 icon: register-database'}).waitFor();
    await button(page, 'Bind atlas path').click();
    await page.getByRole('img', {name:'register-database'}).waitFor();
  }
});

exercise.BasePressable = async function press(page) {
  const command = button(page, 'Inspect object');
  const state = page.getByRole('combobox', {name:'Button state', exact:true});
  await command.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  assert.equal(await page.locator('.ix-count strong').textContent(), '02');
  await state.selectOption('pending');
  assert.equal(await command.getAttribute('aria-busy'), 'true');
  await command.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.ix-count strong').textContent(), '02');
  await state.selectOption('disabled');
  assert.equal(await command.evaluate(el => el.disabled), true);
  await state.selectOption('ready');
  await button(page, 'Reset count').click();
  assert.equal(await page.locator('.ix-count strong').textContent(), '00');
};
