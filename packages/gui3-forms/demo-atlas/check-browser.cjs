const fs=require('fs'),p=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url'),{createHash}=require('crypto');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const html=p.resolve('demo.html');
const axe=process.env.AXE_PATH || require.resolve('axe-core/axe.min.js');
async function run(type,label){
 const browser=await type.launch(label==='Chromium'?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']}:{}),observations=[];
 try{for(const width of [320,1040]){
 const c=await browser.newContext({offline:true,viewport:{width,height:820},serviceWorkers:'block'});const page=await c.newPage();page.setDefaultTimeout(5000);const issues=[];
 page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())});page.on('pageerror',e=>issues.push(String(e)));page.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
 await page.goto(pathToFileURL(html).href+'#inspector');await page.getByRole('textbox',{name:/Trigger threshold/}).waitFor();const read=async()=>JSON.parse(await page.getByTestId('record').textContent());
 const threshold=page.getByRole('textbox',{name:/Trigger threshold/}),hex=page.getByRole('textbox',{name:'Base address'});
 await threshold.fill('17');assert.equal((await read()).threshold,128);assert.equal(await threshold.getAttribute('aria-invalid'),'true');
 await threshold.fill('160');await threshold.press('Enter');assert.equal((await read()).threshold,160);
 await hex.fill('0x00001003');assert.equal((await read()).registers.base,'0x0000_1000');await hex.fill('0x00001004');await hex.press('Enter');assert.equal((await read()).registers.base,'0x0000_1004');
 await page.getByRole('combobox',{name:'Coupling'}).selectOption('DC');await page.getByRole('button',{name:'Channel enabled'}).click();assert.equal((await read()).coupling,'DC');assert.equal((await read()).enabled,false);
 await page.getByRole('combobox',{name:'Palette'}).selectOption('dark');await page.getByRole('combobox',{name:'Density'}).selectOption('touch');assert.equal((await read()).threshold,160);
 const over=()=>page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 const overflows=[await over()];await page.addScriptTag({path:axe});const scan=()=>page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return r.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)}))});
 const audits={inspector:await scan()};await page.getByRole('link',{name:'Ordered fields'}).click();
 await page.getByRole('button',{name:/Add step to/}).click();await page.getByRole('textbox',{name:'Step 3'}).fill('Store');await page.getByRole('button',{name:'Move Step 3 up'}).click();await page.getByRole('button',{name:'Remove Step 3'}).click();
 assert.deepEqual(await page.getByTestId('steps').locator('li').allTextContents(),['Acquire','Store']);overflows.push(await over());audits.array=await scan();
 await page.getByRole('link',{name:'Validation focus'}).focus();await page.keyboard.press('Enter');
 const frame=page.frameLocator('iframe');const fixtureSHA=createHash('sha256').update(await page.locator('iframe').getAttribute('srcdoc')).digest('hex');assert.equal(fixtureSHA,'ccc9a910172e37b041b5b63733eabda4b019f9cceb4e8a6fe212e87370028515');
 await frame.getByRole('treeitem',{name:'CONTROL',exact:true}).click();const divider=frame.getByRole('textbox',{name:'Divider',exact:true});await divider.fill('99');await divider.evaluate(el=>window.savedInput=el);await frame.getByRole('button',{name:'Clock settings'}).click();await frame.getByRole('region',{name:'Validation issues'}).getByRole('button').focus();await page.keyboard.press('Enter');assert(await divider.evaluate(el=>el===el.ownerDocument.activeElement&&el===window.savedInput));assert.equal(await divider.inputValue(),'99');assert.equal(await frame.locator('#committed').textContent(),'3');overflows.push(await over());
 await page.getByRole('link',{name:'Schema inspector'}).click();assert.equal((await read()).threshold,160);assert.deepEqual(issues,[]);assert.deepEqual(overflows,[0,0,0]);
 observations.push({width,overflows,fixtureSHA,axe:audits,externalRequests:0,pageOrConsoleErrors:0,interactions:['invalid numeric draft retains 128; valid 160 commits','unaligned hex rejected, aligned address committed','enum and boolean commands','theme and density preserve record','add, edit, move and remove array item','frozen fixture hidden-field reveal returns focus to same element at numeric ID 0','hash navigation and retained state']});await c.close();}
 return {engine:label,version:browser.version(),observations};
 }finally{await browser.close();}}
Promise.all([run(chromium,'Chromium'),run(firefox,'Firefox')]).then(data=>{fs.writeFileSync('browser-replay.json',JSON.stringify(data,null,2));console.log(JSON.stringify(data.map(r=>[r.engine,r.version,r.observations[0].axe])));}).catch(e=>{console.error(e);process.exitCode=1});
