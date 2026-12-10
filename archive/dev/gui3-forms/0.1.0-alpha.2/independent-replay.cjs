const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {createHash} = require('node:crypto');
const engines = require(process.env.GUI3_PLAYWRIGHT_MODULE || 'playwright');
const html = path.resolve(process.argv[2]);
const output = process.argv[3];
async function test(engine) {
  const browser = await engines[engine].launch(engine==='chromium'?{executablePath:process.env.GUI3_CHROMIUM_PATH || undefined,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']}:{});
  const result={engine,version:browser.version(),cases:[]};
  try {
    for(const width of [320,960]) {
      const ctx=await browser.newContext({offline:true,serviceWorkers:'block',viewport:{width,height:640}});
      try {
        const page=await ctx.newPage();const issues=[];
        await ctx.route('**/*',r=>{if(new URL(r.request().url()).protocol==='file:')return r.continue();issues.push('External request');return r.abort()});
        page.on('pageerror', e=>issues.push(String(e)));page.on('console', m=>{if(m.type()==='error')issues.push(m.text())});
        page.setDefaultTimeout(3500);await page.goto(pathToFileURL(html).href);
        for (const [id,ref,committed] of [[0,'CONTROL',3],[1,'STATUS',6]]) {
          await page.getByRole('treeitem',{name:ref,exact:true}).click();
          const input=page.getByRole('textbox',{name:'Divider',exact:true});
          await input.fill(String(92+id));
          await input.evaluate(el=>window.__target=el);
          const section=page.getByRole('button',{name:'Clock settings'});
          await section.click();assert.equal(await section.getAttribute('aria-expanded'),'false');
          const invalid=page.getByRole('region',{name:'Validation issues'}).getByRole('button');
          await invalid.focus();await page.keyboard.press('Enter');
          const obs=await page.evaluate(()=>({focus:document.activeElement?.id,sameNode:window.__target===document.activeElement,draft:document.activeElement?.value,selected:document.querySelector('#selected').textContent,committed:document.querySelector('#committed').textContent,command:JSON.parse(document.querySelector('#last').textContent),pageOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
          const expanded=await section.getAttribute('aria-expanded');
          assert.equal(expanded,'true');assert.equal(obs.focus,'divider-'+id);assert.equal(obs.sameNode,true);assert.equal(obs.selected,String(id));assert.equal(obs.committed,String(committed));assert.equal(obs.draft,String(92+id));assert.equal(obs.command.entityId,id);assert.equal(obs.command.controlId,'divider-'+id);assert.equal(obs.command.type,'focusField');assert.deepEqual(issues,[]);
          result.cases.push({width,id,expanded,...obs});
        }
      } finally {await ctx.close();}
    }
  } finally {await browser.close();}
  return result;
}
(async()=>{
  const results=await Promise.all([test('chromium'),test('firefox')]);
  const out={scope:'Validation summary reopens hidden section and focuses exact field while preserving committed and draft values for numeric entity IDs 0 and 1',htmlSha256:createHash('sha256').update(fs.readFileSync(html)).digest('hex'),results,offline:true,externalRequests:0,pageOrConsoleErrors:0};
  fs.writeFileSync(output,JSON.stringify(out,null,2)+'\n');
  console.log(results.map(r=>[r.engine,r.version,r.cases.length,r.cases.map(o=>o.pageOverflow)]));
})().catch(err=>{console.error(err);process.exitCode=1;});
