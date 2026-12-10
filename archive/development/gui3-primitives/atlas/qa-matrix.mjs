import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {getManifest} from './qa-shell.mjs';

const require = createRequire(import.meta.url);
const themes = ['light', 'dark', 'hc-light', 'hc-dark'];
const densityHeights = {compact:28, comfortable:32, touch:44};

export async function noPageOverflow(page, description) {
  const sizes = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)
  }));
  assert.ok(sizes.content <= sizes.viewport + 1,
    description + ': page scrolls horizontally (' + sizes.content + ' px content, ' + sizes.viewport + ' px viewport)');
}

export async function scan(page, label) {
  if (!await page.evaluate(() => typeof window.axe?.run === 'function')) {
    await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
  }
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return result.violations.map(rule => ({id:rule.id, nodes:rule.nodes.map(node=>node.target)}));
  });
  assert.deepEqual(violations, [], label + ': accessibility violations');
  return label;
}

export async function verifyMatrix(page, open) {
  const manifest = await getManifest(page);
  const widths = [320,360,520,1170];
  const viewport = page.viewportSize();
  const fixture = page.getByTestId('scenario-fixture');
  const theme = page.getByRole('combobox', {name:'Theme',exact:true});
  const density = page.getByRole('combobox', {name:'Density',exact:true});
  const scans = [];
  try {
    await page.setViewportSize({width:1170,height:840});
    await open('wf-trace-seek');
    const sample = fixture.getByRole('button', {name:'20 ms',exact:true});
    for (const profile of themes) {
      await theme.selectOption(profile);
      for (const [size,height] of Object.entries(densityHeights)) {
        await density.selectOption(size);
        // Computed dimensions prove the active density reaches a packed fixture control.
        const state = await sample.evaluate(button => ({
          theme:button.closest('[data-gui3-theme]')?.getAttribute('data-gui3-theme'),
          density:button.closest('[data-gui3-density]')?.getAttribute('data-gui3-density'),
          height:button.getBoundingClientRect().height
        }));
        assert.deepEqual(state, {theme:profile,density:size,height}, 'fixture theme/density '+profile+' '+size);
      }
    }
    for (const width of widths) {
      await page.setViewportSize({width,height:840});
      await noPageOverflow(page, 'Scenario at '+width+' px');
      await sample.click();
      assert.equal(await sample.getAttribute('aria-pressed'), 'true', 'touch-density command at '+width+' px');
      const mobileButton = page.getByRole('button',{name:/^Browse scenarios/});
      if (await mobileButton.isVisible()) {
        if (await mobileButton.getAttribute('aria-expanded') !== 'true') await mobileButton.click();
        await page.getByLabel('Search scenarios',{exact:true}).fill('trace');
        await noPageOverflow(page, 'Open scenario browser at '+width+' px');
        await page.getByLabel('Search scenarios',{exact:true}).fill('');
        await mobileButton.click();
      }
    }

    await page.setViewportSize({width:320,height:840});
    for (const scenario of manifest.scenarios) {
      await open(scenario.id);
      await density.selectOption('touch');
      await noPageOverflow(page, scenario.id + ' at 320 px with touch density');
    }
    await page.setViewportSize({width:1170,height:840});
    await open('wf-trace-seek');
    await page.getByRole('combobox', {name:'Fixture width',exact:true}).selectOption('320');
    const fixtureWidth = await fixture.evaluate(node=>node.getBoundingClientRect().width);
    assert.ok(fixtureWidth <= 320 && fixtureWidth > 200, 'independently constrained 320 px fixture');
    await page.getByRole('combobox', {name:'Direction',exact:true}).selectOption('rtl');
    assert.equal(await fixture.evaluate(node=>getComputedStyle(node).direction),'rtl');
    await page.getByRole('combobox', {name:'Direction',exact:true}).selectOption('ltr');
    await page.getByRole('combobox', {name:'Fixture width',exact:true}).selectOption('auto');

    // Closed workspace, editable workflow and active overlays exercise different DOM/ARIA surfaces.
    await theme.selectOption('light');
    await density.selectOption('compact');
    scans.push(await scan(page,'light compact trace workflow'));
    const menuScenario = manifest.scenarios.find(item=>item.group==='Commands' && item.controls.includes('DropdownButton'));
    assert.ok(menuScenario,'an active command menu can be inspected');
    await open(menuScenario.id);
    await theme.selectOption('dark');
    const menuTrigger = fixture.locator('button[aria-haspopup="menu"]').first();
    await menuTrigger.focus();
    await menuTrigger.press('ArrowDown');
    await page.getByRole('menu').waitFor();
    scans.push(await scan(page,'dark open command menu'));
    await page.keyboard.press('Escape');

    const popupScenario = manifest.scenarios.find(item=>item.group==='Overlays' && item.controls.includes('Popover'));
    assert.ok(popupScenario,'a persistent interactive popover can be inspected');
    await open(popupScenario.id);
    await theme.selectOption('hc-dark');
    const dialogTrigger = fixture.locator('button[aria-haspopup="dialog"]').first();
    await dialogTrigger.click();
    await page.getByRole('dialog').first().waitFor();
    scans.push(await scan(page,'high-contrast dark open popover'));
    await page.keyboard.press('Escape');
    const picker = manifest.scenarios.find(item=>item.id.startsWith('ov-') && item.controls.includes('Combobox'))
      ?? manifest.scenarios.find(item=>item.controls.includes('Combobox') && item.group!=='Workflows');
    assert.ok(picker, 'there is a live combobox fixture');
    await open(picker.id);
    await theme.selectOption('hc-light');
    await density.selectOption('touch');
    await page.setViewportSize({width:360,height:840});
    await fixture.getByRole('combobox').first().press('ArrowDown');
    await page.getByRole('listbox').waitFor();
    await noPageOverflow(page,'touch combobox at 360 px');
    scans.push(await scan(page,'high-contrast light touch combobox'));
    await page.keyboard.press('Escape');

    const apps = page.getByRole('link',{name:'Application Atlas',exact:true}).or(page.getByRole('button',{name:'Application Atlas',exact:true}));
    await apps.click();
    await page.getByLabel('Search applications',{exact:true}).waitFor();
    for (const width of widths) {
      await page.setViewportSize({width,height:840});
      await noPageOverflow(page,'Application Atlas at '+width+' px');
    }
    scans.push(await scan(page,'application reference catalog'));
    return {themeDensityCases:12,responsiveWidths:widths,phoneTouchScenarios:manifest.scenarios.length,axeScans:scans.length,scans};
  } finally {
    if (viewport) await page.setViewportSize(viewport);
  }
}
