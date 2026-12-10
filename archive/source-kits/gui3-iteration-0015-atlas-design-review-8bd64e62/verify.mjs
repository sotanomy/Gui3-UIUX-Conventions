import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {chromium,firefox} = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const root = process.cwd(), preview=pathToFileURL(join(root,'START-HERE.html')).href;
const baseline=pathToFileURL(resolve(process.env.BASELINE_HTML || 'reference/released/gui3-atlas-framework.html')).href;
const output=resolve(process.env.QA_OUTPUT || 'evidence'); await mkdir(output,{recursive:true});
const registry=JSON.parse(await readFile('fixtures/UIUX-Case-Registry.json','utf8'));
const pending='#case=register-draft&state=pending', labels=[], rows=[];
for(const [name,engine,exe] of [['chromium',chromium,process.env.CHROMIUM_BIN],['firefox',firefox,process.env.FIREFOX_BIN]]){
  const browser=await engine.launch({headless:true,...(exe?{executablePath:exe}:{}),...(name==='chromium'?{args:['--no-sandbox']}: {})});
  try{
    const ctx=await browser.newContext({viewport:{width:1280,height:800},offline:true});
    const requests=[],errors=[]; ctx.on('request',r=>{if(/^https?:/i.test(r.url())) requests.push(r.url());});
    ctx.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
    const pg=await ctx.newPage();pg.setDefaultTimeout(4500);
    await pg.goto(baseline+pending);await pg.locator('[data-part=draft-byte]').waitFor();
    assert.equal(await pg.locator('[data-part=draft-byte]').inputValue(),'A5');
    const filter=pg.locator('input[type=search]'); await filter.fill('Preserved draft'); await pg.getByText('No matching cases.').waitFor();
    rows.push({browser:name,build:'released alpha.1',search:'Preserved draft',results:0,directRouteDraft:'A5'});
    await pg.goto(preview);await pg.locator('.result').first().waitFor();assert.equal(await pg.locator('.result').count(),11);
    await pg.getByRole('button',{name:'Find state',exact:true}).click();
    const query=pg.getByRole('searchbox');await query.fill('Preserved draft');
    assert.equal(await pg.locator('.result').count(),1);await query.press('Enter');
    await pg.waitForFunction(()=>location.hash==='#case=register-draft&state=pending');
    await pg.getByRole('heading',{name:'Preserved draft',level:1}).waitFor();
    assert.equal(await pg.locator('[data-part=draft-byte]').inputValue(),'A5');
    await pg.locator('[data-part=draft-byte]').fill('C4');await pg.getByRole('button',{name:'TSX source'}).click();
    const exact=await readFile('demo/RegisterCase.tsx','utf8');assert.equal(await pg.getByRole('textbox',{name:'Specimen TSX source'}).inputValue(),exact);
    await pg.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.fixtureClipboard=value;}}}));
    await pg.getByRole('button',{name:'Copy TSX'}).click();await pg.getByText('TSX copied').waitFor();
    assert.equal(await pg.evaluate(()=>window.fixtureClipboard),exact);
    await pg.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('denied'))}}));
    await pg.getByRole('button',{name:'Copy TSX'}).click();await pg.getByText('TSX selected. Use your system copy command.').waitFor();
    assert.equal(await pg.getByRole('textbox',{name:'Specimen TSX source'}).evaluate(e=>e.value.slice(e.selectionStart,e.selectionEnd)),exact);
    await pg.getByRole('button',{name:'Live specimen'}).click();assert.equal(await pg.locator('[data-part=draft-byte]').inputValue(),'C4');
    await pg.getByRole('button',{name:'Pin state',exact:true}).click();
    await query.fill('');const another=registry.cases.find(c=>c.id==='dialog-return').states[0];
    await pg.locator('.result').filter({hasText:another.title}).first().click();
    await pg.getByRole('heading',{name:another.title,level:1}).waitFor();assert.equal(await pg.getByTestId('inspected').textContent(),'Preserved draft');
    await pg.getByRole('button',{name:'Clear completed runs'}).click();await pg.getByRole('button',{name:'Cancel',exact:true}).waitFor();await pg.keyboard.press('Escape');
    await pg.waitForFunction(()=>document.activeElement?.getAttribute('data-part')==='open-confirmation');
    await pg.screenshot({path:join(output,name+'-pinned-comparison.png')});
    await pg.getByRole('button',{name:'Find state',exact:true}).click();await query.fill('Preserved draft');await query.press('Enter');
    await pg.getByRole('heading',{name:'Preserved draft',level:1}).waitFor();
    await pg.getByRole('combobox',{name:'Color theme'}).selectOption('dark');
    await pg.screenshot({path:join(output,name+'-dark.png')});
    await pg.getByRole('combobox',{name:'Color theme'}).selectOption('light');
    const routeIds=[];
    for(const c of registry.cases)for(const s of c.states){
      await pg.goto(preview+'#case='+c.id+'&state='+s.id);await pg.getByRole('heading',{name:s.title,level:1}).waitFor({state:'attached'});
      assert.equal(await pg.locator('h1').textContent(),s.title);routeIds.push(c.id+'/'+s.id);
      if(s.id==='confirm') await pg.keyboard.press('Escape');
    }
    await pg.goto(preview+pending);await pg.getByRole('heading',{name:'Preserved draft',level:1}).waitFor();
    const widthResults=[];
    for(const width of [1440,960,320]){
      await pg.setViewportSize({width,height:800});
      const measured=await pg.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,rail:Math.round(document.querySelector('.gui3-nested-primary').getBoundingClientRect().width)}));
      assert.ok(measured.document<=width);widthResults.push(measured);
      if(width===320){await pg.getByRole('button',{name:'Find state',exact:true}).click();await query.fill('Preserved draft');await query.press('Escape');assert.ok(await pg.getByRole('button',{name:'Find state',exact:true}).evaluate(e=>e===document.activeElement));await pg.screenshot({path:join(output,name+'-320.png')});}
    }
    const glyph=await pg.locator('.top-actions .gui3-icon').first().evaluate(async e=>{await document.fonts.ready;const style=getComputedStyle(e,'::before');return {class:e.className,font:style.fontFamily,content:style.content,fontLoaded:document.fonts.check('16px AtlasCustomIcons')};});
    assert.equal(glyph.fontLoaded,true);assert.ok(glyph.content && glyph.content!=='none');assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    rows.push({browser:name,version:browser.version(),build:'phase-0 preview',search:'Preserved draft',results:1,directRouteDraft:'A5',draftSurvivesSource:'C4',exactSourceCopyFallback:true,pinSurvivesSecondCase:true,dialogEscapeFocusReturns:true,routes:routeIds,widths:widthResults,glyph,remoteRequests:requests,pageErrors:errors});await ctx.close();console.log(name,browser.version(),'all checks passed');
  }finally{await browser.close();}
}
await writeFile(join(output,'planner-replay.json'),JSON.stringify(rows,null,2)+'\n');
