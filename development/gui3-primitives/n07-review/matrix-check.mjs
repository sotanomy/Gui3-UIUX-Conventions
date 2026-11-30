import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {mkdir, writeFile, readFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
import {chromium} from 'playwright';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = path.join(root, 'dist', 'matrix');
await mkdir(output, {recursive:true});
const bundle = await build({absWorkingDir:root, entryPoints:['primitive-matrix.tsx'], bundle:true, write:false,
  jsx:'automatic', format:'iife', outdir:output, minify:true, define:{'process.env.NODE_ENV':'"production"'}});
const script=bundle.outputFiles.find(f=>f.path.endsWith('.js')).text;
const styles=bundle.outputFiles.find(f=>f.path.endsWith('.css')).text;
const htmlPath = path.join(output,'index.html');
await writeFile(htmlPath,'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Control states</title><style>'+styles+'</style></head><body><div id="root"></div><script>'+script.replaceAll('</script','<\\/script')+'</script></body></html>');

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
const engine=browser.version();
const profiles=['light','dark','hc-light','hc-dark'];
const densities=[['compact',28,24],['comfortable',32,32],['touch',44,44]];
const pixels=[];
const ratios={};
const hash=buf=>createHash('sha256').update(buf).digest('hex');
function luminance(rgb) {
  const linear=rgb.match(/[\d.]+/g).slice(0,3).map(n=>Number(n)/255).map(n=>n<=0.04045?n/12.92:Math.pow((n+.055)/1.055,2.4));
  return .2126*linear[0]+.7152*linear[1]+.0722*linear[2];
}
try {
  for (let pass=0; pass<2; pass++) {
    const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1,offline:true,reducedMotion:'reduce',locale:'en-US'});
    const page=await context.newPage(); page.setDefaultTimeout(4500);
    const errors=[];
    page.on('pageerror', e=>errors.push(e.message));
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url());});
    for (const theme of profiles) {
      for (const [density,height,target] of densities) {
        await page.goto(pathToFileURL(htmlPath).href+'?'+new URLSearchParams({theme,density}));
        const inspect=page.getByRole('button',{name:'Inspect',exact:true});
        await inspect.waitFor();
        await page.evaluate(()=>document.fonts.ready);
        const save=async state=>{
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
          const digest=hash(await page.screenshot({animations:'disabled',caret:'hide'}));
          const id=theme+'/'+density+'/'+state;
          if(pass===0)pixels.push({id,sha256:digest});
          else assert.equal(digest,pixels.find(row=>row.id===id)?.sha256,id+' same-build rendering');
        };
        await save('rest');
        const combo=page.getByRole('combobox',{name:'Signal',exact:true});
        assert.ok((await combo.boundingBox()).height>=height-.1);
        const icon=await page.getByLabel('Search',{exact:true}).boundingBox();
        assert.ok(icon.height>=target && icon.width>=target);
        await combo.focus();await combo.press('ArrowDown');await page.getByRole('listbox').waitFor();
        assert.equal(await combo.getAttribute('aria-expanded'),'true');
        await save('combobox');
        await page.keyboard.press('Escape');
        const details=page.getByRole('button',{name:'Details',exact:true});
        await details.click();
        await page.getByRole('dialog',{name:'Signal details'}).waitFor();
        await save('hovercard');
        await page.keyboard.press('Escape');
        const options=page.getByRole('button',{name:'Options',exact:true});
        await options.click();const pop=page.getByRole('dialog',{name:'View options'});
        await pop.waitFor();
        const header=await page.locator('h1').boundingBox();
        await save('popover');await page.keyboard.press('Escape');
        assert.deepEqual(await page.locator('h1').boundingBox(),header,'header shift');
        const pair=await page.getByRole('button',{name:'Undo'}).evaluate(el=>[getComputedStyle(el).color,getComputedStyle(el).backgroundColor]);
        const [a,b]=pair.map(luminance);
        ratios[theme]={colors:pair,ratio:Number(((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2))};
      }
    }
    assert.deepEqual(errors,[]);
    await context.close();
  }
} finally { await browser.close(); }
const baselineArg=process.argv.indexOf('--baseline');
if (baselineArg!==-1) {
  const supplied=process.argv[baselineArg+1];
  assert.ok(supplied,'--baseline requires the path to a recorded matrix.json');
  const baseline=JSON.parse(await readFile(path.resolve(root,supplied),'utf8'));
  assert.equal(engine,baseline.engine,'use the recorded Chromium revision for comparison');
  assert.deepEqual(pixels,baseline.scenes,'rendered scene hashes differ from the supplied baseline');
  console.log('All '+pixels.length+' scenes matched the supplied visual baseline.');
}
const pathReport=path.join(root,'evidence','matrix.json');
await mkdir(path.dirname(pathReport),{recursive:true});
await writeFile(pathReport,JSON.stringify({engine,viewport:'960x540@1',reducedMotion:true,
  method:'Two independent offline contexts of this build. Frozen fixture, same Chromium binary; no approved prior visual baseline.',disabledText:ratios,scenes:pixels},null,2)+'\n');
console.log(pixels.length+' same-build scene pairs matched across 4 profiles × 3 densities; host contrast: '+JSON.stringify(ratios));
