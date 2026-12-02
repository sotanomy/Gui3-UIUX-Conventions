/* Offline Atlas regression. Usage: node verify-activity-atlas.cjs <HTML> [chromium|firefox]. */
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const modules = process.env.N07_QA_MODULES || path.join(__dirname,'node_modules');
const playwright = require(path.join(modules, 'playwright-core'));
const axePath = path.join(modules, 'axe-core/axe.min.js');
const work = path.resolve(process.env.N07_QA_OUT || path.join(__dirname,'results'));
fs.mkdirSync(work,{recursive:true});
const html = path.resolve(process.argv[2]);
const records = [];
const measure = (value, expected, msg) => assert.ok(Math.abs(value-expected) <= 1, msg + ': '+value+' vs '+expected);
const sha = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function labelButton(parent, name){return parent.getByRole('button', {name,exact:true});}
function activeButton(parent){return parent.locator('button[aria-pressed="true"]');}
function focused(loc){return loc.evaluate(el=>el.ownerDocument.activeElement===el);}
function visible(el){return el.isVisible();}
function activeText(loc){return loc.evaluate(el=>el.getAttribute('aria-label') || el.textContent.trim());}
const primary = page => page.getByRole('toolbar',{name:'Primary activities',exact:true});
const secondary = (page,group='Workspace') => page.getByRole('toolbar',{name:group+' views',exact:true});
const trigger = (page,group='Workspace') => labelButton(page,'Choose '+group+' view');
const chooser = (page,group='Workspace') => page.getByRole('dialog',{name:group+' view chooser',exact:true});
async function selectSize(page,n){let drop=page.getByRole('combobox',{name:'Sidebar width',exact:true});let val=await drop.locator('option').evaluateAll((opts,n)=>opts.find(el=>(el.value===String(n)||el.textContent.includes(n)))?.value,n);assert.ok(val,'width option '+n);await drop.selectOption(val);await page.waitForTimeout(100);}
async function checkBounds(el, parent){
 const a=await el.boundingBox(),b=await parent.boundingBox();assert.ok(a&&b);
 assert.ok(a.x>=b.x-1 && a.x+a.width<=b.x+b.width+1,'child outside containing row: '+JSON.stringify([a,b]));
}
async function main(kind){
 const browser=await playwright[kind].launch(kind==='chromium'?{executablePath:process.env.N07_CHROMIUM || undefined,args:['--no-sandbox']}:{executablePath:process.env.N07_FIREFOX || undefined});
 const results=[];
 async function test(name,action){
  const ctx=await browser.newContext({offline:true,viewport:{width:1140,height:760},reducedMotion:'reduce'});
  const requests=[], errors=[],consoleErrors=[];
  await ctx.route(/^(https?|wss?):/i,route=>{requests.push(route.request().url());return route.abort();});
  try{
   const page=await ctx.newPage();page.setDefaultTimeout(2500);page.on('pageerror',error=>errors.push(error.message));page.on('console',msg=>{if(msg.type()==='error')consoleErrors.push(msg.text())});
   await page.goto(pathToFileURL(html).href,{waitUntil:'load'});await primary(page).waitFor();
   const details=await action(page);
   assert.deepEqual(requests,[],'external requests');
   assert.deepEqual(errors,[],'runtime errors');
   assert.deepEqual(consoleErrors,[],'console errors');
   results.push({name,pass:true,details});
  }catch(e){results.push({name,pass:false,reason:e.message.split('\n').slice(0,3).join(' '),errors,requests,consoleErrors});}
  finally{await ctx.close();}
 }
 await test('Offline file, rail geometry and accessible state',async p=>{
  const prim=primary(p),sec=secondary(p);
  assert.equal(await prim.getAttribute('aria-orientation'),'vertical');assert.equal((await sec.getAttribute('aria-orientation'))||'horizontal','horizontal');
  assert.equal(await activeButton(prim).count(),1);assert.equal(await activeButton(sec).count(),1);
  assert.equal(await activeText(activeButton(prim)),'Workspace');assert.equal(await activeText(activeButton(sec)),'Explorer');
  const box=await labelButton(prim,'Workspace').boundingBox(); measure(box.width,48,'regular item width');measure(box.height,48,'regular item height');
  assert.ok(await trigger(p).isVisible());assert.equal(await trigger(p).getAttribute('aria-expanded'),'false');
  return {railItem:[box.width,box.height],activeParent:'Workspace',activeChild:'Explorer'};
 });
 await test('Independent vertical and horizontal keyboard activation',async p=>{
  const a=primary(p),w=labelButton(a,'Workspace');await w.focus();await p.keyboard.press('ArrowDown');
  assert.ok(!await focused(w));assert.ok(await focused(labelButton(a,'Analysis')));assert.equal(await activeText(activeButton(a)),'Workspace');
  await p.keyboard.press('Enter');assert.equal(await activeText(activeButton(a)),'Analysis');
  const inner=secondary(p,'Analysis'),first=activeButton(inner);await first.focus();let original=await activeText(first);await p.keyboard.press('ArrowRight');
  assert.ok(!await focused(first));assert.equal(await activeText(first),original);await p.keyboard.press('Space');
  assert.notEqual(await activeText(first),original);assert.equal(await activeText(activeButton(a)),'Analysis');
  await p.keyboard.press('Home');await p.keyboard.press('Enter');return {analysisSelection:await activeText(activeButton(inner))};
 });
 await test('Chooser selection and focus return; independent pin operation',async p=>{
  const open=trigger(p),dialog=chooser(p),a=secondary(p);await open.focus();await p.keyboard.press('Enter');await dialog.waitFor();
  assert.equal(await open.getAttribute('aria-expanded'),'true');assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)));
  const pin=labelButton(dialog,'Pin Run and Debug');await pin.focus();await p.keyboard.press('Space');
  assert.ok(await visible(dialog));assert.ok(await visible(labelButton(dialog,'Unpin Run and Debug')));assert.equal(await activeText(activeButton(a)),'Explorer');
  await p.keyboard.press('Escape');assert.ok(!await visible(dialog));assert.ok(await focused(open));
  await open.click();await labelButton(dialog,'Run and Debug').click();
  assert.equal(await activeText(activeButton(a)),'Run and Debug');assert.ok(!await visible(dialog));return {restoredFocusOnEscape:true,pinningKeptView:true,selectedChild:'Run and Debug'};
 });
 await test('Parent-local selected child, pinned state, remembered context',async p=>{
  const open=trigger(p),dl=chooser(p),a=secondary(p);await open.click();await labelButton(dl,'Run and Debug').click();
  assert.equal(await activeText(activeButton(a)),'Run and Debug');
  await open.click();const pin=labelButton(dl,'Pin Run and Debug');assert.ok(await pin.isVisible());await pin.click();await p.keyboard.press('Escape');
  await labelButton(primary(p),'Analysis').click();assert.equal(await activeText(activeButton(secondary(p,'Analysis'))),'Signals');
  await labelButton(primary(p),'Workspace').click();assert.equal(await activeText(activeButton(a)),'Run and Debug');
  await open.click();assert.ok(await visible(labelButton(dl,'Unpin Run and Debug')));await labelButton(dl,'Unpin Run and Debug').click();await p.keyboard.press('Escape');
  assert.equal(await activeText(activeButton(a)),'Run and Debug');
  return {activeUnpinnedVisible:true,selectionSurvivedParentRoundTrip:true};
 });
 await test('Editor draft, outside dismissal and persisted per-parent preference',async p=>{
  const editor=p.getByRole('navigation',{name:'Open editor files'});await labelButton(editor,'notes.md').click();
  const notes=p.getByRole('textbox',{name:'Notes editor'});await notes.fill('Preserve draft 0008');
  await trigger(p).click();await notes.click();assert.ok(!await visible(chooser(p)));assert.ok(await focused(notes));
  await labelButton(primary(p),'Analysis').click();await labelButton(secondary(p,'Analysis'),'Events').click();
  assert.equal(await notes.inputValue(),'Preserve draft 0008');await labelButton(primary(p),'Workspace').click();
  await trigger(p).click();await labelButton(chooser(p),'Pin Run and Debug').click();await p.keyboard.press('Escape');
  await p.reload();await primary(p).waitFor();await trigger(p).click();assert.ok(await labelButton(chooser(p),'Unpin Run and Debug').isVisible());await p.keyboard.press('Escape');
  await labelButton(primary(p),'Analysis').click();assert.equal(await activeText(activeButton(secondary(p,'Analysis'))),'Events');await labelButton(editor,'notes.md').click();
  assert.equal(await notes.inputValue(),'Preserve draft 0008');return {editorDraftRetained:true,outsideFocusPreserved:true,independentChildAndPinsRestored:true};
 });
 await test('Allocated sidebar width, overflow reachability and bounded chooser',async p=>{
  const a=secondary(p),o=trigger(p),d=chooser(p);let widths=[];
  for(const width of [320,160]){
   await selectSize(p,width);const rect=await a.boundingBox(); widths.push(rect.width);
   assert.ok(rect.width<=width+1,'strip should be inside '+width+'px pane');
   await checkBounds(o,a);const clear=await a.locator('button:visible').all();for(const item of clear)await checkBounds(item,a);
   await o.click();assert.equal(await d.getByRole('button').count(),10);for(const label of ['Explorer','Search','Source Control','Extensions','Run and Debug'])assert.ok(await visible(labelButton(d,label)));
   const db=await d.boundingBox(),vp=p.viewportSize();assert.ok(db.x>=0&&db.x+db.width<=vp.width+1&&db.y>=0&&db.y+db.height<=vp.height+1);
   await p.keyboard.press('Escape');
  }
  await selectSize(p,320);await o.click();if(kind==='chromium') await p.screenshot({path:path.join(work,'review-chooser-320.png')});
  return {stripWidth:widths};
 });
 await test('Themes and accessibility scan with chooser open',async p=>{
  const sel=p.getByRole('combobox',{name:'Color theme',exact:true});
  const opts=await sel.locator('option').evaluateAll(es=>es.map(e=>[e.value,e.textContent.trim()]));
  assert.ok(opts.length>=4);const measured=[];
  for(const [v,label] of opts){
   await sel.selectOption(v);await trigger(p).click();
   assert.equal(await activeText(activeButton(secondary(p))),'Explorer');
   await p.addScriptTag({path:axePath});const violations=await p.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.slice(0,6).map(n=>n.target)}));});
   measured.push({label,violations});await p.keyboard.press('Escape');
  }
  const violations=measured.filter(e=>e.violations.length);assert.equal(violations.length,0,JSON.stringify(violations));return measured;
 });
 records.push({browser:kind,version:browser.version(),results});
 await browser.close();console.log(kind,JSON.stringify(results,null,2));
}
(async()=>{for(const kind of process.argv[3]?[process.argv[3]]:['chromium','firefox']) await main(kind);fs.writeFileSync(path.join(work,'browser-results'+(process.argv[3]?'-'+process.argv[3]:'')+'.json'),JSON.stringify({html:path.basename(html),sha256:sha(html),results:records},null,2));process.exitCode=records.some(b=>b.results.some(r=>!r.pass))?1:0;})().catch(e=>{console.error(e);process.exitCode=2;});
