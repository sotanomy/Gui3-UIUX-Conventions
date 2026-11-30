const fs=require('fs'),p=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const html=p.resolve('demo.html');
const axe=process.env.AXE_PATH || require.resolve('axe-core/axe.min.js');
async function run(type,label){
 const browser=await type.launch(label==='Chromium'?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']}:{}),observations=[];
 try{for(const width of [320,1040]){
 const c=await browser.newContext({offline:true,viewport:{width,height:820},serviceWorkers:'block'});const page=await c.newPage();page.setDefaultTimeout(5000);const issues=[];
 page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())});page.on('pageerror',e=>issues.push(String(e)));page.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
 await page.goto(pathToFileURL(html).href); const disabled=page.locator('[data-pair="disabled-fg/editor-bg"] strong'),editor=page.locator('[data-pair="editor-fg/editor-bg"] strong');
 const profiles={};for(const palette of ['light','dark','hc-light','hc-dark']){
 await page.getByRole('combobox',{name:'Palette',exact:true}).selectOption(palette);await page.waitForFunction(x=>document.querySelector('main').dataset.gui3Theme===x,palette);
 profiles[palette]={disabled:await disabled.textContent(),editor:await editor.textContent()};assert.match(profiles[palette].editor,/meets 4.5/);
 }
 assert.match(profiles.light.disabled,/2\.17:1/);assert.match(profiles.dark.disabled,/3\.35:1/);
 await page.getByRole('combobox',{name:'Palette',exact:true}).selectOption('light');
 await page.getByLabel('Preview color').fill('#000000');await page.waitForFunction(()=>document.querySelector('[data-pair="disabled-fg/editor-bg"] strong').textContent.startsWith('21.00:1'));
 await page.getByRole('button',{name:'Reset overrides'}).focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('[data-pair="disabled-fg/editor-bg"] strong').textContent.startsWith('2.17:1'));
 await page.getByLabel('Find a token').fill('row-height');assert.equal(await page.locator('.catalog>div').count(),2);
 await page.getByRole('combobox',{name:'Density',exact:true}).selectOption('touch');assert.equal(await page.locator('.catalog>div').first().locator('dd').first().textContent(),'44px');
 await page.getByLabel('Find a token').fill('no-such-role');assert.equal(await page.locator('.catalog>div').count(),0);
 await page.getByLabel('Find a token').fill('');await page.getByRole('combobox',{name:'Group',exact:true}).selectOption('palette');assert.equal(await page.locator('.catalog>div').count(),47);
 await page.getByRole('combobox',{name:'Group',exact:true}).selectOption('all');assert.equal(await page.locator('.catalog>div').count(),100);
 await page.addScriptTag({path:axe});const audit=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)}))});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.equal(overflow,0);assert.deepEqual(issues,[]);assert.deepEqual(audit,[]);
 observations.push({width,profiles,overflow,overrides:'black on white 21.00:1 and keyboard reset',registry:'100 tokens; 47 palette entries; empty-result and two geometry matches; touch 44px',axeViolations:audit.length,externalRequests:0,pageOrConsoleErrors:0});await c.close();}
 return {engine:label,version:browser.version(),observations};
 }finally{await browser.close();}}
Promise.all([run(chromium,'Chromium'),run(firefox,'Firefox')]).then(data=>{fs.writeFileSync('browser-replay.json',JSON.stringify(data,null,2));console.log('Tokens passed',data.map(r=>[r.engine,r.version]));}).catch(e=>{console.error(e);process.exitCode=1});
