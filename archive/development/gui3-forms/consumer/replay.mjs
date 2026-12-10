import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {chromium,firefox} from 'playwright';
import {attachQaHarnessToPage,runAxeAudit} from '@gui3/qa/browser';

const require=createRequire(import.meta.url);
const executableName = process.argv[2] || 'chromium';
assert.ok(['chromium','firefox'].includes(executableName));
const atlas='N09-Forms-Focus-0.1.0-alpha.2.html';
const digest=async path=>createHash('sha256').update(await readFile(path)).digest('hex');
const report={candidateInputs:{},variant:'packed-alpha.2',atlasSha256:await digest(atlas),browsers:{}};
for(const file of (await readdir('packages')).sort()) report.candidateInputs[file]=await digest('packages/'+file);
for(const [name,engine] of Object.entries({chromium,firefox})) {
  if(name!==executableName)continue;
  const browser=await engine.launch({headless:true,executablePath:process.env[name.toUpperCase()+'_EXECUTABLE']||undefined});
  try {
    const context=await browser.newContext({offline:true,viewport:{width:900,height:600},locale:'en-US',reducedMotion:'reduce'});
    const page=await context.newPage();
    const result=report.browsers[name]={version:browser.version(),net:[],errors:[],observations:{}};
    page.on('request',req=>{if(/^https?:/.test(req.url()))result.net.push(req.url());});
    page.on('pageerror',err=>result.errors.push(err.message));
    page.on('console',message=>{if(message.type()==='error')result.errors.push(message.text());});
    await page.goto(new URL(atlas,import.meta.url).href);
    const tree=page.getByRole('tree',{name:'Registers'}), control=page.getByRole('treeitem',{name:'CONTROL',exact:true}), input=page.getByRole('textbox',{name:'Divider',exact:true});
    await control.click(); await input.fill('99');
    const check=async (id,wanted)=>assert.equal(await page.locator('#'+id).innerText(),String(wanted));
    const summary=page.getByRole('region',{name:'Validation issues'}).getByRole('button');
    await summary.waitFor(); await check('selected',0); await check('committed',3);
    assert.equal(await input.getAttribute('aria-invalid'),'true');
    const width=await page.getByRole('form',{name:'CONTROL'}).evaluate(el=>el.getBoundingClientRect().width);
    assert.equal(width,280);
    await tree.focus(); await page.keyboard.press('ArrowDown'); await check('active',1);
    const bank=page.getByRole('treeitem',{name:'Clock bank',exact:true});
    await bank.locator('[data-tree-disclosure]').click();
    await check('selected',0);await check('active',101);assert.equal(await control.count(),0);
    assert.equal(await input.inputValue(),'99');await check('committed',3);
    await bank.locator('[data-tree-disclosure]').click(); await control.waitFor();
    assert.equal(await control.getAttribute('aria-selected'),'true');
    await summary.click();
    assert.ok(await input.evaluate(el=>el===el.ownerDocument.activeElement));
    await check('last', JSON.stringify({type:'focusField',fieldId:'divider',controlId:'divider-0',entityId:0}));
    result.observations.treeCollapse={entity:0,inputValue:await input.inputValue(),committed:3,ancestor:101,inspectorWidth:width,summaryFocus:'divider-0'};
    const n13=await attachQaHarnessToPage(page);
    for(const theme of ['light','dark','hc-light','hc-dark']){
      await page.locator('body').evaluate((el,t)=>el.dataset.gui3Theme=t,theme);
      const rules=await runAxeAudit(page,require.resolve('axe-core/axe.min.js'),theme);
      const structure=await n13.auditA11yTree();
      (result.observations.profiles??={})[theme]={axe:rules,structure};
      assert.ok(rules.ok,JSON.stringify(rules.violations));
      assert.ok(structure.ok,JSON.stringify(structure.violations));
    }
    await page.getByRole('treeitem',{name:'STATUS',exact:true}).click();await check('selected',1);await check('committed',6);assert.equal(await input.inputValue(),'6');
    await control.click();await check('selected',0);assert.equal(await input.inputValue(),'99');await check('committed',3);
    result.observations.entitySwitch={other:1,otherValue:6,restored:0,restoredInvalidDraft:'99'};
    const section=page.getByRole('button',{name:'Clock settings'});
    await section.click();assert.equal(await section.getAttribute('aria-expanded'),'false');
    await summary.focus();await page.keyboard.press('Enter');const panel=await section.getAttribute('aria-expanded');
    const after=await page.evaluate(()=>({id:document.activeElement.id,role:document.activeElement.tagName,accessibleName:document.activeElement.getAttribute('aria-label')}));
    result.observations.closedFieldSummary={expectedField:'divider-0',actual:after,sectionExpanded:panel==='true',focusReached:after.id==='divider-0'};
    assert.equal(after.id,'divider-0');
    assert.equal(panel,'true');
    assert.equal(await input.inputValue(),'99'); await check('committed',3);
    await check('last',JSON.stringify({type:'focusField',fieldId:'divider',controlId:'divider-0',entityId:0}));
    await input.fill('8');await page.keyboard.press('Enter');await check('committed',8);assert.equal(await summary.count(),0);
    result.observations.validCommit={entity:0,value:8};assert.deepEqual(result.net,[]);assert.deepEqual(result.errors,[]);
    console.log(name,JSON.stringify(result.observations));
  } finally {await browser.close();await writeFile('results-'+executableName+'.json',JSON.stringify(report,null,2)+'\n');}
}
