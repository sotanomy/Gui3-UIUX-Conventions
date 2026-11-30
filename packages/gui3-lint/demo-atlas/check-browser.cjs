const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const {pathToFileURL}=require('node:url');
const {readFileSync,writeFileSync}=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const hash=b=>createHash('sha256').update(b).digest('hex');
const html=path.resolve(process.argv[2] || 'demo.html');
const data=JSON.parse(readFileSync(path.join(__dirname,'fixtures.json'),'utf8'));
async function run() {
 const report={package:'@gui3/lint',version:'0.1.0',packageSha256:'ef6cf2f4bd91dd9df81c686464a9ceaee6562a68daff0e891c7298948dd84d51',atlasVersion:'1.0.0',htmlSha256:hash(readFileSync(html)),cli:'Fresh offline, strict npm install; six runs of gui3-lint --format json --max-warnings 0 against individual files, three exit 1 (six errors total) and three exit 0 (zero findings).',engines:{}};
 for(const [engine,driver] of Object.entries({chromium,firefox})) {
  const browser=await driver.launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{});
  try {
   const ctx=await browser.newContext({offline:true,serviceWorkers:'block',viewport:{width:1120,height:760},acceptDownloads:true});
   const page=await ctx.newPage();const errors=[],network=[];page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   await page.goto(pathToFileURL(html).href);await page.getByRole('heading',{name:'Lint rule atlas'}).waitFor();
   const rec=report.engines[engine]={version:browser.version(),states:[],themes:[],errors,network};
   for(const f of data) {
    await page.getByLabel('Fixture',{exact:true}).selectOption(f.id);
    for(const state of ['before','after']) {
     const radio=page.getByRole('radio',{name:state==='before'?'Original':'Repaired'});await radio.focus();await page.keyboard.press('Space');await radio.check();
     console.log(engine,f.id,state);const expected=f[state+'Run'];await page.getByText('Exit '+expected.exit,{exact:true}).waitFor();
     const nav=page.getByRole('button',{name:/^Go to line/});assert.equal(await nav.count(),expected.output.errors);
     for(let i=0;i<expected.output.errors;i++) {await nav.nth(i).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'line-'+expected.output.diagnostics[i].line);}
     const sourceLink=page.getByRole('link',{name:'Download fixture'}), rawLink=page.getByRole('link',{name:'Download captured JSON'});
     const sourceUri=await sourceLink.getAttribute('href');assert.equal(decodeURIComponent(sourceUri.slice(sourceUri.indexOf(',')+1)),f[state]);assert.equal(await sourceLink.getAttribute('download'),f.filename);
     const summary=page.locator('summary');if(!await page.locator('details').evaluate(e=>e.open))await summary.click();
     assert.deepEqual(JSON.parse(await page.getByLabel('Captured diagnostic JSON').textContent()),expected.output);
     const jsonUri=await rawLink.getAttribute('href');assert.deepEqual(JSON.parse(decodeURIComponent(jsonUri.slice(jsonUri.indexOf(',')+1))),expected.output);
     if(f.id==='scope' && state==='before') {
      for(const [link,expectedContent] of [[sourceLink,f[state]],[rawLink,JSON.stringify(expected.output,null,2)+'\n']]) {
       const [download]=await Promise.all([page.waitForEvent('download'),link.click()]);assert.equal(readFileSync(await download.path(),'utf8'),expectedContent);
      }
     }
     rec.states.push({fixture:f.filename,state,cliExit:expected.exit,errors:expected.output.errors,sourceAndCapturedJsonBytesMatched:true,actualDiskDownloadPair:f.id==='scope'&&state==='before',keyboardDiagnosticTargets:expected.output.errors});
    }
   }
   for(const theme of ['light','dark','hc-light','hc-dark']) {await page.getByLabel('Theme').selectOption(theme);await page.addScriptTag({path:process.env.AXE_PATH || require.resolve('axe-core/axe.min.js')});const axe=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return r.violations.map(x=>({id:x.id,detail:x.nodes.map(n=>[n.target,n.failureSummary])}))});rec.themes.push({theme,violations:axe});if(axe.length)console.error(theme,axe);}
   await page.setViewportSize({width:320,height:640});await page.getByLabel('Fixture',{exact:true}).selectOption('scope');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),0);rec.width320OverflowPx=0;assert.deepEqual(errors,[]);assert.deepEqual(network,[]);await ctx.close();
  }finally{await browser.close()}
 }
 writeFileSync(path.join(__dirname,'browser-replay.json'),JSON.stringify(report,null,2)+'\n');for(const e of Object.values(report.engines))assert.ok(e.themes.every(x=>x.violations.length===0));
}
run().catch(e=>{console.error(e);process.exitCode=1});
