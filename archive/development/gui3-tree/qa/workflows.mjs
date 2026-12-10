import assert from 'node:assert/strict';
import {active, assertActive, assertScrolledIntoWindow, button, open, row, settle, tree} from './support.mjs';

export async function workflows(page) {
  const checks = {};
  await open(page, 'scale');
  const explorer = tree(page);
  const atStart = await explorer.evaluate(el => ({
    scrollHeight: el.scrollHeight, clientHeight: el.clientHeight,
    pitch: el.querySelector('[role="treeitem"]').getBoundingClientRect().height,
    mounted: el.querySelectorAll('[role="treeitem"]').length,
    multiselect: el.getAttribute('aria-multiselectable')
  }));
  assert.equal(Math.round(atStart.scrollHeight / atStart.pitch), 50_000);
  assert.ok(atStart.mounted < 100);
  assert.equal(atStart.multiselect, 'true');
  await explorer.focus();
  await page.keyboard.press('End');
  await assertActive(page, 49898);
  await assertScrolledIntoWindow(page, 49898);
  assert.equal(await row(page, 49898).getAttribute('aria-level'), '3');
  assert.equal(await row(page, 49898).getAttribute('aria-posinset'), '498');
  assert.equal(await row(page, 49898).getAttribute('aria-setsize'), '498');
  assert.equal(await row(page, 49898).getAttribute('aria-expanded'), null);
  await page.keyboard.press('Space');
  assert.equal(await row(page, 49898).getAttribute('aria-selected'), 'true');
  await page.keyboard.press('Home');
  await assertActive(page, 50000);
  await assertScrolledIntoWindow(page, 50000);
  assert.equal(await row(page, 50000).getAttribute('aria-selected'), 'false');
  await page.keyboard.press('ArrowRight');
  await assertActive(page, 51000);
  await page.keyboard.press('ArrowRight');
  await assertActive(page, 0);
  await page.keyboard.press('ArrowLeft');
  await assertActive(page, 51000);
  assert.equal(await row(page, 51000).getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await row(page, 51000).getAttribute('aria-expanded'), 'false');
  await page.keyboard.press('ArrowRight');
  assert.equal(await row(page, 51000).getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('ArrowDown');
  await assertActive(page, 0);
  await page.keyboard.press('ArrowDown');
  await assertActive(page, 1);
  await page.keyboard.press('ArrowUp');
  await assertActive(page, 0);
  await page.keyboard.type('sta');
  await assertActive(page, 1);
  checks.navigation = {rows: 50_000, ...atStart, lastNodeId: 49898, typeaheadTarget: 1};
  // Focus a control outside Tree, scroll past its active row, then use a physical
  // pointer click at the viewport midpoint. Focusing the viewport must not scroll
  // back to the old active row ahead of hit testing the clicked register.
  await page.getByRole('combobox',{name:'Scenario',exact:true}).focus();
  await explorer.evaluate(el=>{ el.scrollTop = 75_000; });
  await settle(page);
  const hit = await explorer.evaluate(el=>{
    const rect=el.getBoundingClientRect(), x=rect.left+rect.width*.65, y=rect.top+rect.height*.52;
    const target=document.elementFromPoint(x,y)?.closest('[role="treeitem"]');
    return {id: target ? Number(target.dataset.nodeId) : null, x,y,scrollTop:el.scrollTop};
  });
  assert.ok(hit.id!==null && hit.scrollTop>50000);
  await page.mouse.click(hit.x,hit.y);
  await assertActive(page, hit.id);
  assert.equal(await row(page,hit.id).getAttribute('aria-selected'), 'true');
  assert.ok(await explorer.evaluate(el=>el.scrollTop>50000));
  checks.pointerAfterScroll = {id:hit.id, retainedViewport:true};

  await open(page, 'collapse');
  await row(page, 0).click();
  await assertActive(page, 0);
  assert.equal(await row(page, 0).getAttribute('aria-selected'), 'true');
  const cdp = page.context().browser().browserType().name()==='chromium'
    ? await page.context().newCDPSession(page) : null;
  async function cdpNodes() {
    return cdp ? (await cdp.send('Accessibility.getFullAXTree')).nodes.filter(n=>!n.ignored) : [];
  }
  const nativeBefore = await cdpNodes();
  if (cdp) {
    const leaf = nativeBefore.find(n=>n.role.value==='treeitem' && n.name.value==='CONTROL');
    assert.ok(leaf?.properties?.some(p=>p.name==='selected' && p.value.value===true));
    assert.ok(leaf.properties.some(p=>p.name==='level' && p.value.value===3));
  }
  const beforeCollapse = await explorer.ariaSnapshot();
  const selectedLine = beforeCollapse.split('\n').find(line => line.includes('treeitem "CONTROL"'));
  assert.ok(selectedLine && selectedLine.includes('[selected]') && selectedLine.includes('[level=3]'), beforeCollapse);
  await button(page, 'Collapse selected branch').click();
  await assertActive(page, 51000);
  const afterCollapse = await explorer.ariaSnapshot();
  assert.ok(!afterCollapse.includes('treeitem "CONTROL"'), afterCollapse);
  const branchLine = afterCollapse.split('\n').find(line=>line.includes('treeitem "Bank 00 · Control"'));
  assert.ok(branchLine && branchLine.includes('[level=2]'),afterCollapse);
  const inspectorSnapshot = await page.getByRole('region',{name:'Node inspector'}).ariaSnapshot();
  assert.ok(inspectorSnapshot.includes('heading "CONTROL"') && inspectorSnapshot.includes('Inspected ID'), inspectorSnapshot);
  if (cdp) {
    const collapsed = await cdpNodes();
    assert.ok(!collapsed.some(n=>n.role.value==='treeitem' && n.name.value==='CONTROL'));
    assert.ok(collapsed.some(n=>n.role.value==='heading' && n.name.value==='CONTROL'));
    await cdp.detach();
  }
  checks.browserAccessibility = {chromiumPlatformAXTree:cdp ? 'selected/level before collapse, hidden treeitem and retained inspector heading after collapse' : null, selectedLine:selectedLine.trim(), collapsedBranchLine:branchLine.trim(),
    hiddenLeafAbsent:true, inspectorNamesSelectedRegister:true, method:'Playwright normalized ariaSnapshot using rendered accessibility semantics; no live screen reader'};
  assert.equal(await row(page, 0).count(), 0);
  assert.equal((await page.getByTestId('inspected-id').textContent()).trim(), '0');
  await button(page, 'Expand selected branch').click();
  assert.equal(await row(page, 0).getAttribute('aria-selected'), 'true');
  await button(page, 'Focus selection').click();
  await assertActive(page, 0);
  await assertScrolledIntoWindow(page, 0);
  checks.collapse = {hiddenSelection: 0, visibleFallback: 51000, recovered: 0};

  await open(page, 'selection');
  await row(page, 0).click();
  await row(page, 2).click({modifiers: ['Shift']});
  for (const id of [0,1,2]) assert.equal(await row(page, id).getAttribute('aria-selected'), 'true');
  await row(page, 1).click({modifiers:['Control']});
  assert.equal(await row(page, 1).getAttribute('aria-selected'), 'false');
  for (const id of [0,2]) assert.equal(await row(page,id).getAttribute('aria-selected'),'true');
  checks.multiSelect = {range: [0,1,2], afterToggle: [0,2]};

  await open(page, 'filter');
  const filter = page.getByRole('textbox', {name:'Filter nodes'}).or(page.getByRole('searchbox',{name:'Filter nodes'}));
  await filter.fill('LAST_REGISTER');
  await row(page, 49898).waitFor();
  assert.equal(await explorer.getByRole('treeitem').count(), 3);
  assert.equal((await row(page,49898).locator('mark').textContent()).toLowerCase(), 'last_register');
  assert.equal(await row(page, 51099).getAttribute('aria-expanded'), 'true');
  await filter.fill('no_match_qqqq');
  await page.waitForFunction(() => !document.querySelector('[role="treeitem"]'));
  await filter.fill('');
  await row(page, 50000).waitFor();
  checks.filter = {pathLength:3, exactHighlight:true, noMatches:true, recovered:true};

  await open(page, 'context');
  await row(page, 0).click();
  await page.keyboard.press('Shift+F10');
  const menu = page.getByRole('menu');
  await menu.waitFor();
  assert.equal(await menu.getByRole('menuitem',{name:'Inspect node',exact:true}).count(), 1);
  await page.keyboard.press('Escape');
  await menu.waitFor({state:'hidden'});
  assert.equal(await explorer.evaluate(el=>el===document.activeElement),true);
  await assertActive(page, 0);
  await row(page, 1).click({button:'right'});
  await menu.getByRole('menuitem',{name:'Inspect node',exact:true}).click();
  await menu.waitFor({state:'hidden'});
  assert.equal((await page.getByTestId('inspected-id').textContent()).trim(), '1');
  checks.context = {keyboardOpened:true, escapeReturnedToTree:true, pointerInspected:1};

  await open(page, 'pane');
  await button(page, 'Focus last register').click();
  await assertActive(page, 49898);
  await assertScrolledIntoWindow(page, 49898);
  await button(page, 'Hide explorer').click();
  await explorer.waitFor({state:'hidden'});
  await button(page, 'Show explorer').click();
  await explorer.waitFor();
  await assertActive(page, 49898);
  await assertScrolledIntoWindow(page, 49898);
  checks.pane = {recoveredActive:49898};
  let widths = {};
  const selector = page.getByRole('combobox',{name:'Pane width',exact:true});
  for (const width of [320,360,520]) {
    await selector.selectOption(String(width));
    await settle(page);
    const metrics = await explorer.evaluate(el=>({
      inner: el.clientWidth, scrollWidth:el.scrollWidth,
      pageWidth:document.documentElement.clientWidth,
      contentWidth:document.documentElement.scrollWidth
    }));
    assert.ok(metrics.inner > width - 65 && metrics.inner <= width + 1, JSON.stringify({width,metrics}));
    assert.ok(metrics.scrollWidth <= metrics.inner+1 && metrics.contentWidth <= metrics.pageWidth+1);
    widths[width] = metrics;
  }
  checks.widths = widths;

  await open(page,'handoff');
  await row(page,0).click();
  await page.keyboard.press('ArrowDown');
  await assertActive(page,1);
  assert.equal((await page.getByTestId('inspected-id').textContent()).trim(), '0');
  await button(page,'Collapse selected branch').click();
  await assertActive(page,51000);
  assert.equal((await page.getByTestId('inspected-id').textContent()).trim(), '0');
  assert.equal((await page.getByTestId('active-id').textContent()).trim(), '51000');
  await button(page, 'Inspect focused node').click();
  assert.equal((await page.getByTestId('inspected-id').textContent()).trim(), '51000');
  checks.inspectorHandoff = {inspected:0, movedFocus:1, collapsedFallback:51000, explicitInspect:51000, surface:'read-only fixture'};
  const sets = page.getByRole('combobox',{name:'Dataset'});
  for (const [dataset, label, nodeLabel] of [['files','File explorer','controller.ts'],['states','State explorer','Standby']]) {
    await sets.selectOption(dataset);
    const instance = page.getByRole('tree',{name:label});
    await instance.getByRole('treeitem',{name:nodeLabel,exact:true}).click();
    assert.equal((await page.getByTestId('inspected-id').textContent()).trim(),'0');
  }
  checks.additionalDatasets = ['files','states'];
  return checks;
}
