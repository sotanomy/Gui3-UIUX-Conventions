import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const select = (page, label) => page.getByRole('combobox',{name:label,exact:true});
const getButton = (page, name) => page.getByRole('button',{name,exact:true});
const themes = ['light','dark','hc-light','hc-dark'];
const scanTags = ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];

function luminance(rgb) {
  const channels = rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(n => n/255)
    .map(channel => channel<=0.04045 ? channel/12.92 : ((channel+0.055)/1.055)**2.4);
  return channels[0]*0.2126 + channels[1]*0.7152 + channels[2]*0.0722;
}

export const demoChecks = {
  async 'package identity and the three guided controls reach working selection, command and nested overlay scenarios'(page) {
    assert.equal(await page.title(), 'Primitives Atlas · @gui3/primitives 0.1.0-alpha.2');
    await page.getByRole('heading',{name:'Primitives Atlas', exact:true}).waitFor();
    await page.getByText('Package build identity',{exact:true}).click();
    await page.getByText('@gui3/primitives@0.1.0-alpha.2',{exact:true}).waitFor();
    await page.getByText('Package build identity',{exact:true}).click();
    await getButton(page,'Inspect a signal').click();
    const picker = select(page,'Inspect signal');
    assert.ok(await picker.evaluate(el=>el===el.ownerDocument.activeElement));
    await picker.fill('Sample');
    await picker.press('ArrowDown');
    await picker.press('Enter');
    assert.equal(await page.locator('#inspector-heading').innerText(), 'Sample valid');
    await getButton(page,'Try a split command').click();
    const menu = getButton(page,'More refresh actions');
    assert.ok(await menu.evaluate(el=>el===el.ownerDocument.activeElement));
    await menu.press('Enter');
    await page.getByRole('menuitem',{name:'Open session activity'}).click();
    await page.getByRole('table',{name:'Session activity'}).waitFor();
    await getButton(page,'Try nested overlays').click();
    const options = getButton(page,'Inspector options');
    assert.ok(await options.evaluate(el=>el===el.ownerDocument.activeElement));
    await options.press('Enter');
    const restore = getButton(page,'Restore defaults');
    await restore.click();
    await page.getByRole('dialog',{name:'Restore inspector defaults'}).waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await restore.evaluate(el=>el===el.ownerDocument.activeElement));
    await page.keyboard.press('Escape');
    assert.ok(await options.evaluate(el=>el===el.ownerDocument.activeElement));
  },

  async 'catalog, inspector picker and pin agree on the inspected signal'(page) {
    const headline = page.locator('#inspector-heading'), catalog = page.getByRole('region',{name:'Signal catalog'});
    await headline.waitFor();
    assert.equal(await headline.innerText(), 'Capture clock');
    await getButton(catalog, 'Stream ready').click();
    assert.equal(await headline.innerText(), 'Stream ready');
    const pin = getButton(page, 'Pin inspector');
    await pin.focus();
    await pin.press('Space');
    assert.equal(await pin.getAttribute('aria-pressed'), 'true');
    await getButton(catalog, 'Reset request').click();
    assert.equal(await headline.innerText(), 'Stream ready');
    await pin.press('Space');
    assert.equal(await headline.innerText(), 'Reset request');
    const picker = select(page, 'Inspect signal');
    await picker.fill('Sample');
    await page.getByRole('option',{name:'Sample valid',exact:true}).click();
    assert.equal(await headline.innerText(), 'Sample valid');
    const state = select(page,'Data state');
    const alias = page.getByRole('textbox',{name:'Local alias'});
    await alias.fill('Chosen signal');
    await state.selectOption('loading');
    await page.getByText('Reading fixture metadata…',{exact:true}).waitFor();
    assert.equal(await getButton(page,'Refresh metadata').getAttribute('aria-busy'), 'true');
    assert.equal(await getButton(page,'Copy identifier').getAttribute('aria-disabled'), 'true');
    await state.selectOption('readonly');
    assert.equal(await alias.evaluate(el=>el.readOnly), true);
    assert.equal(await alias.inputValue(), 'Chosen signal');
    await state.selectOption('ready');
    assert.equal(await alias.isEditable(), true);
    assert.equal(await headline.innerText(), 'Sample valid');
  },

  async 'confirming a nested restore returns focus to the surviving inspector trigger'(page) {
    const alias = page.getByRole('textbox',{name:'Local alias'});
    await alias.fill('Custom alias');
    const trigger = getButton(page,'Inspector options');
    await trigger.press('Enter');
    const options = page.getByRole('dialog',{name:'Inspector options',exact:true});
    await options.waitFor();
    await getButton(options,'Restore defaults').press('Enter');
    const restore = page.getByRole('dialog',{name:'Restore inspector defaults',exact:true});
    await restore.waitFor();
    await getButton(restore,'Restore').press('Enter');
    await page.getByRole('dialog').waitFor({state:'hidden'});
    assert.equal(await alias.inputValue(),'');
    assert.equal(await trigger.evaluate(el=>el.ownerDocument.activeElement===el),true,'focus should return to the connected outer trigger');
  },

  async 'four color profiles and three geometry profiles update without resetting selection'(page,t) {
    const workspace = page.getByTestId('workspace'), headline = page.locator('#inspector-heading');
    const initial = await headline.innerText();
    const colors = new Set(), ratios = [];
    for (const theme of themes) {
      await select(page,'Theme').selectOption(theme);
      const disabled = getButton(page,'Clear signal filter');
      assert.equal(await disabled.isDisabled(),true);
      const pair = await disabled.evaluate(el => [getComputedStyle(el).color,getComputedStyle(el).backgroundColor]);
      const [high,low] = pair.map(luminance).sort((a,b)=>b-a);
      ratios.push(theme+' '+((high+.05)/(low+.05)).toFixed(2)+':1');
      colors.add(await workspace.evaluate(el => {
        const style = getComputedStyle(el);
        return [style.color,style.backgroundColor,style.getPropertyValue('--gui3-editor-bg')].join('/');
      }));
      for(const [density,minimum] of [['compact',28],['comfortable',32],['touch',44]]) {
        await select(page,'Density').selectOption(density);
        const height = await select(page,'Inspect signal').evaluate(el => el.getBoundingClientRect().height);
        assert.ok(height >= minimum - .1, theme + '/' + density + ' field measured ' + height);
        assert.equal(await headline.innerText(), initial);
      }
    }
    t.diagnostic('Measured disabled foreground against its background, with the open 4.5:1 project target: '+ratios.join(', '));
    assert.equal(colors.size,4, 'each declared color profile should affect computed theme colors');
  },

  async 'workbench and focused controls remain inside 320, 360, 520 and desktop widths'(page) {
    for(const width of [320,360,520,1100]) {
      await page.setViewportSize({width,height:800});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1), 'horizontal page overflow at '+width);
      const rect = await select(page,'Inspect signal').boundingBox();
      assert.ok(rect.x>=-1 && rect.x+rect.width<=width+1,'signal picker leaves the viewport at '+width);
    }
    await select(page,'Preview width').selectOption('320');
    const workspace = page.getByTestId('workspace');
    assert.ok((await workspace.boundingBox()).width <= 321);
    await select(page,'Preview width').selectOption('520');
    assert.ok((await workspace.boundingBox()).width <= 521);
    await select(page,'Preview width').selectOption('auto');
    // CSS zoom exercises magnified layout; it does not simulate a screen reader or an OS magnifier.
    await page.setViewportSize({width:720,height:800});
    await page.evaluate(() => {document.documentElement.style.zoom = '2';});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth+1), 'overflow at 200% CSS zoom');
    const picker = select(page, 'Inspect signal');
    await picker.focus();
    await picker.press('ArrowDown');
    const list = page.getByRole('listbox');
    await list.waitFor();
    const popup = await list.boundingBox();
    const anchor = await picker.boundingBox();
    assert.ok(popup.x>=-1 && popup.x+popup.width<=721 && popup.y>=-1 && popup.y+popup.height<=801, 'magnified picker list must fit on screen: '+JSON.stringify(popup));
    assert.ok(Math.min(Math.abs(popup.y-(anchor.y+anchor.height)),Math.abs(popup.y+popup.height-anchor.y))<25, 'magnified popup must remain adjacent to its trigger');
    await picker.press('Escape');
  },

  async 'forced colors retains keyboard operation and a visible focus indicator'(page) {
    await page.emulateMedia({forcedColors:'active'});
    assert.equal(await page.evaluate(() => matchMedia('(forced-colors: active)').matches),true);
    const picker = select(page,'Inspect signal');
    await page.keyboard.press('Tab');
    await picker.focus();
    const visibleFocus = await picker.evaluate(el => {
      const c = getComputedStyle(el);
      return Number.parseFloat(c.outlineWidth)>0 && c.outlineStyle!=='none';
    });
    assert.ok(visibleFocus, 'keyboard outline on focused combobox');
    await picker.press('ArrowDown');
    await page.getByRole('listbox').waitFor();
    await picker.press('Escape');
    assert.equal(await picker.getAttribute('aria-expanded'),'false');
  },

  async 'axe scans the offline lab in four profiles with a popup open and closed'(page) {
    await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')});
    const trigger = getButton(page,'Inspector options');
    for (const theme of themes) {
      await select(page,'Theme').selectOption(theme);
      for (const open of [false,true]) {
        if(open) await trigger.click();
        const issues = await page.evaluate(async tags => {
          const result = await window.axe.run(document, {runOnly:{type:'tag',values:tags}});
          return result.violations.map(v => ({rule:v.id,nodes:v.nodes.map(n => ({targets:n.target,summary:n.failureSummary}))}));
        },scanTags);
        assert.deepEqual(issues,[],theme + (open ? ' / popup open' : ' / popup closed'));
        if(open) await page.keyboard.press('Escape');
      }
    }
  }
};
