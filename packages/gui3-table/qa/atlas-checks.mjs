import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {auditAtlas} from './profile-checks.mjs';
import {settle} from './performance.mjs';
export async function atlasTests(page,engine) {
  const checks={};
  async function check(name,fn){try{checks[name]={status:'passed',observed:await fn()};}catch(e){checks[name]={status:'failed',error:String(e).slice(0,1200)};}}
  const control=(name)=>page.getByRole('combobox',{name});
  const sourceTab=page.getByRole('tab',{name:'React source'});
  const liveTab=page.getByRole('tab',{name:/live example/i});
  const recipe=async(mode,intent,action)=>{
    for(const name of [{local:'Local',server:'Server'}[mode],{browse:'Browse',edit:'Edit'}[intent],{single:'Single row',bulk:'Bulk'}[action]]){
      const radio=page.getByRole('radio',{name,exact:true});await radio.focus();await radio.press('Space');
    }
    await page.getByRole('button',{name:'Open example'}).click();
    await page.locator('[data-row-id="0"]').waitFor();
    const id=mode+'-'+intent+'-'+action;
    assert.ok(page.url().endsWith('#'+id) || (id==='local-browse-single'&&!page.url().includes('#')));return id;
  };
  await check('decisionTreeAndSource',async()=>{
    const routes=[];
    for(const mode of ['local','server'])for(const intent of ['browse','edit'])for(const action of ['single','bulk']){
      const id=await recipe(mode,intent,action);await sourceTab.click();
      const code=await page.getByLabel('RegisterMap.tsx contents').innerText();
      for(const item of [mode,intent,action])assert.ok(code.includes('"'+item+'"'));
      assert.ok(code.includes('export default function RegisterMap'));
      routes.push({id,sourceBytes:Buffer.byteLength(code),sha256:createHash('sha256').update(code).digest('hex')});await liveTab.click();
    }
    assert.equal(new Set(routes.map(x=>x.sha256)).size,8);return routes;
  });
  await check('copyCode',async()=>{
    await sourceTab.click();const code=await page.getByLabel('RegisterMap.tsx contents').innerText();
    const btn=page.getByRole('button',{name:/copy code|copy text/i});
    await btn.click();
    await page.locator('[data-copy-state="copied"]').waitFor();
    // A user paste exercises the browser clipboard and the file:// fallback.
    await page.evaluate(()=>{const area=document.createElement('textarea');area.id='paste-proof';area.setAttribute('aria-label','Paste result');document.body.append(area);area.focus();});
    await page.keyboard.press('Control+v');
    await page.waitForFunction(()=>document.querySelector('#paste-proof').value.length>0,null,{timeout:2000});
    const copied=await page.locator('#paste-proof').inputValue();await page.locator('#paste-proof').evaluate(e=>e.remove());
    assert.equal(copied.trimEnd(),code.trimEnd());await liveTab.click();return {pastedCodeBytes:Buffer.byteLength(copied)};
  });
  await check('statesAndRetry',async()=>{
    if(await liveTab.count())await liveTab.click();
    await recipe('server','edit','bulk');const state=control('Preview state');
    await state.selectOption('loading');await page.getByText(/Loading/i).filter({visible:true}).first().waitFor();
    await page.locator('[data-row-id="0"]').waitFor();
    await state.selectOption('empty');await page.getByText('No matching rows',{exact:true}).waitFor();await settle(page);
    const empty=await page.locator('[data-testid="recipe-live"]').innerText();assert.match(empty,/no .*row|no .*record|no .*result|empty/i);
    await state.selectOption('error');const retry=page.getByRole('button',{name:/retry/i});await retry.waitFor();await retry.click();await page.locator('[data-row-id="0"]').waitFor();return {loading:true,empty:true,retryRecovered:true};
  });
  await check('atlasAccessibility',async()=>{
    if(await liveTab.count())await liveTab.click();
    const result=await auditAtlas(page,engine+'-atlas');assert.equal(result.ok,true,JSON.stringify(result.violations));return result;
  });
  return {status:Object.values(checks).every(r=>r.status==='passed')?'passed':'failed',checks};
}
