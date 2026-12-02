import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [referenceDirectory, outputDirectory, fault] = process.argv.slice(2);
if (fault && fault!=='--focus-fault') throw new Error('Unknown control option: '+fault);
if (!referenceDirectory || !outputDirectory) throw new Error('Usage: node capture-regions.mjs <extracted-r5-kit> <fresh-output-directory>');
const kit = path.resolve(referenceDirectory);
const output = path.resolve(outputDirectory);
await mkdir(output, {recursive: true});
if ((await readdir(output)).length) throw new Error('Choose a new output directory to retain prior evidence.');
const require = createRequire(path.join(kit, 'browser', 'package.json'));
const {chromium, firefox} = require('playwright-core');
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const name = 'GUI3-N07-Nested-Activity-Bar-Atlas-0.1.0-alpha.5.html';
const html = path.join(kit, 'atlas', name);
const source = hash(await readFile(html));
const cells = [];
const runs = [];
const themes = ['light','dark','hc-light','hc-dark'];
const widths = [320,960,1440];
const regions = ['primary-rail','child-strip','editor-tabs','chooser','returned-focus'];
const report = {schema:1, purpose:'Reference replay; visual approval is a separate owner decision.',
  source:{file:name, version:'@gui3/containers@0.1.0-alpha.5', sha256:source},
  runtime:{node:process.version, playwright:require('playwright-core/package.json').version, os:os.platform(),release:os.release(),arch:os.arch()},
  required:{engines:['chromium','firefox'],themes,widths,regions}, captures:cells, runs};
const persisted = () => writeFile(path.join(output,'regions.json'),JSON.stringify(report,null,2)+'\n');
const active = locator => locator.evaluate(el=>el === el.ownerDocument.activeElement);
for (const [engine, type] of Object.entries({chromium,firefox})) {
  const custom=process.env['GUI3_'+engine.toUpperCase()+'_EXECUTABLE'];
  let browser;
  try {
    browser=await type.launch(custom ? {executablePath:custom} : {});
    for (const width of widths) for (const theme of themes) {
      const run = {engine,version:browser.version(),width,height:820,theme,status:'FAIL',errors:[],externalRequests:[]};
      runs.push(run);
      const ctx=await browser.newContext({viewport:{width,height:820},deviceScaleFactor:1,offline:true,reducedMotion:'reduce'});
      try {
        const page=await ctx.newPage();
        page.setDefaultTimeout(6000);
        page.on('pageerror',error=>run.errors.push(String(error)));
        page.on('request',req=>{if(/^https?:/.test(req.url())) run.externalRequests.push(req.url());});
        await page.goto(pathToFileURL(html).href);
        await page.getByRole('combobox',{name:'Color theme'}).selectOption(theme);
        await page.getByRole('combobox',{name:'Sidebar width'}).selectOption(width===320?'240':'320');
        const btn=name=>page.getByRole('button',{name,exact:true});
        const toolbar=name=>page.getByRole('toolbar',{name,exact:true});
        const search=btn('Search'), opener=btn('Choose Workspace view');
        await search.focus(); await search.press('Enter');
        await btn('Analysis').click(); await btn('Workspace').click();
        assert.equal(await search.getAttribute('aria-pressed'),'true');
        await page.evaluate(()=>document.fonts.ready);
        const take=async(region,loc,locatorText,rule,action,expected,padding=0)=>{
          await loc.waitFor({state:'visible'});
          assert.equal(await loc.count(),1);
          await loc.scrollIntoViewIfNeeded();
          await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
          const box=await loc.boundingBox();
          assert.ok(box && box.width>0 && box.height>0);
          const file=engine+'-'+width+'-'+theme+'-'+region+'.png';
          const norm={animations:'disabled',caret:'hide',scale:'css'};
          let data;
          let captureRect=box;
          if (padding) {
            captureRect=await loc.evaluate((el,pad)=>{
              const r=el.getBoundingClientRect();
              const x=Math.max(0,Math.floor(r.left-pad)),y=Math.max(0,Math.floor(r.top-pad));
              const right=Math.min(innerWidth,Math.ceil(r.right+pad)),bottom=Math.min(innerHeight,Math.ceil(r.bottom+pad));
              return {x:x+scrollX,y:y+scrollY,width:right-x,height:bottom-y};
            },padding);
            data=await page.screenshot({...norm,clip:captureRect});
          } else data=await loc.screenshot(norm);
          await writeFile(path.join(output,file),data);
          cells.push({key:[engine,width,theme,region].join('/'),caseId:'N07.WORKSPACE',rule,
            region,engine,engineVersion:run.version,theme,viewport:[width,820],dpr:1,locator:locatorText,
            action,expected,observed:expected,focus:await page.evaluate(()=>document.activeElement?.getAttribute('aria-label') || document.activeElement?.tagName),
            elementViewportBox:box,captureBox:captureRect,padding,sourceSha256:source,file,sha256:hash(data),status:'CAPTURED'});
        };
        assert.equal(await btn('Workspace').getAttribute('aria-pressed'),'true');
        await take('primary-rail',toolbar('Primary activities'),'toolbar / Primary activities','N07.WORKSPACE','Select Analysis then Workspace','Workspace is the selected group.');
        await take('child-strip',toolbar('Workspace views'),'toolbar / Workspace views','N07.WORKSPACE','Return to Workspace','Search remains the selected child.');
        const tabs=page.getByRole('navigation',{name:'Open editor files'});
        assert.ok((await tabs.innerText()).includes('signals.ts'));
        await take('editor-tabs',tabs,'navigation / Open editor files','N07.WORKSPACE','Return to Workspace','The editor tab strip still contains signals.ts.');
        await search.focus(); await search.press('End');
        assert.ok(await active(opener));
        await page.keyboard.press('Enter');
        const dialog=page.getByRole('dialog');
        assert.ok(await dialog.isVisible());
        await take('chooser',dialog,'dialog','N07.WORKSPACE','From a child tab stop, press End then Enter to open the chooser','One visible chooser dialog.');
        await page.keyboard.press('Escape'); await dialog.waitFor({state:'hidden'});
        assert.ok(await active(opener));
        assert.ok(await opener.evaluate(el=>el.matches(':focus-visible')));
        if (fault==='--focus-fault' && engine==='chromium' && width===960 && theme==='light') {
          await page.addStyleTag({content:'button[aria-label="Choose Workspace view"]:focus-visible { outline: none !important; box-shadow: none !important; }'});
        }
        await take('returned-focus',opener,'button / Choose Workspace view','N07.WORKSPACE','Dismiss with Escape','The exact chooser button regains keyboard-visible focus.',8);
        assert.deepEqual(run.externalRequests,[]);
        assert.deepEqual(run.errors,[]);
        run.status='PASS';
      } catch(e) { run.failure=String(e); process.exitCode=1; }
      finally {await ctx.close();await persisted();}
    }
  } catch(e) {runs.push({engine,status:'BLOCKED',failure:String(e)});process.exitCode=1;}
  finally {await browser?.close();await persisted();}
}
console.log(runs.filter(x=>x.status==='PASS').length+' successful browser/theme/viewport profiles; '+cells.length+' cropped PNGs.');
