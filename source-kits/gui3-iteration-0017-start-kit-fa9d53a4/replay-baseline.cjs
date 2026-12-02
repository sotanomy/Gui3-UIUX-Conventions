const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {createRequire} = require('node:module');
const fs = require('node:fs/promises');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const [referenceKit, releaseHtml, candidateHtml, directory] = process.argv.slice(2);
if (!directory) throw new Error('Usage: node replay-baseline.cjs <extracted-r5-replay-kit> <alpha.1 HTML> <alpha.2 HTML> <new-output-folder>');
const out = path.resolve(directory);
const load = createRequire(path.resolve(referenceKit,'browser','package.json'));
const {chromium,firefox} = load('playwright-core');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const pins = {release:'4675482c50695f0a66376ab098b68384f1db5848912bb76f331815547a879d12',candidate:'aa2f4655666bdcc5705b373923bac796d322b83ea09c7bc41e5db3ace2997de0'};
async function run(){
  await fs.mkdir(out,{recursive:true});assert.equal((await fs.readdir(out)).length,0,'Use a new output folder.');
  const report={kind:'Planner observation of the distributed standalone Atlas',node:process.version,playwright:load('playwright-core/package.json').version,rows:[]};
  for(const [role,file] of Object.entries({release:releaseHtml,candidate:candidateHtml}))assert.equal(sha(await fs.readFile(file)),pins[role]);
  for(const [engine,type] of Object.entries({chromium,firefox})){
    const browser=await type.launch();
    try{for(const [build,file] of Object.entries({release:releaseHtml,candidate:candidateHtml})){
      for(const width of [320,1440]){
        const ctx=await browser.newContext({offline:true,deviceScaleFactor:1,viewport:{width,height:900},reducedMotion:'reduce'});
        const page=await ctx.newPage();page.setDefaultTimeout(5500);
        const row={build,sha256:pins[build],engine,version:browser.version(),width,height:900,dpr:1,initialTheme:'light',requests:[],pageErrors:[],regions:[],actions:[],status:'PENDING'};
        report.rows.push(row);
        page.on('pageerror',e=>row.pageErrors.push(String(e)));
        page.on('request',r=>{if(/^https?:/i.test(r.url()))row.requests.push(r.url())});
        const top=page.locator('.g3af-titlebar'),bottom=page.locator('.g3af-statusbar'),root=page.locator('.g3af-frame');
        const shot=async(label,loc,locator,method)=>{
          const name=[build,engine,width,label].join('-')+'.png';
          const png=await loc.screenshot({animations:'disabled',caret:'hide',scale:'css'});
          row.regions.push({label,locator,method,file:name,bytes:png.length,sha256:sha(png),bounds:await loc.boundingBox()});
          await fs.writeFile(path.join(out,name),png);
        };
        try{
          await page.goto(pathToFileURL(path.resolve(file)).href);await top.waitFor();await bottom.waitFor();await page.evaluate(()=>document.fonts.ready);
          row.titleAccessible=await top.ariaSnapshot();row.statusAccessible=await bottom.ariaSnapshot();
          const tb=await top.boundingBox(),sb=await bottom.boundingBox();
          assert.ok(tb.y<sb.y);row.footerActionCount=await bottom.locator('button,a[href],select,input,[role="button"],[role="menuitem"]').count();
          assert.equal(row.footerActionCount,0);
          await shot('title-initial',top,'.g3af-titlebar','Open the distributed demo.');
          await shot('status-initial',bottom,'.g3af-statusbar','Open the distributed demo.');
          if(engine==='chromium'&&width===1440)await shot('workbench',root,'.g3af-frame','Wide workbench for position context.');
          if(width===1440){
            const theme=top.getByRole('combobox',{name:build==='release'?'Theme':'Color theme',exact:true});await theme.selectOption('dark');assert.equal(await root.getAttribute('data-gui3-theme'),'dark');await theme.selectOption('light');
            row.actions.push('Selected One Dark Pro in the title bar, verified frame theme and restored light.');
            if(build==='release'){
              const density=top.getByRole('combobox',{name:'Density'});await density.selectOption('comfortable');assert.equal(await root.getAttribute('data-gui3-density'),'comfortable');await density.selectOption('compact');
              const cases=page.getByRole('navigation',{name:'Cases',exact:true});await cases.getByRole('link',{name:'Dialog focus return'}).click();await page.waitForFunction(()=>document.querySelector('.g3af-statusbar').innerText.includes('Dialog focus return'));
              row.actions.push('Selected Comfortable density and restored Compact. Opened Dialog focus return via Explorer and verified the footer changed.');
            }else{
              const find=top.getByRole('button',{name:'Find state',exact:true});await find.focus();await find.press('Enter');
              const search=page.getByRole('searchbox',{name:'Filter cases and states'});await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Filter cases and states');await search.fill('Stored byte');await page.getByRole('button',{name:/Stored byte Register draft/}).click();
              const pin=page.getByRole('button',{name:'Pin state',exact:true});await pin.click();await page.waitForFunction(()=>/pinned/i.test(document.querySelector('.g3af-statusbar').textContent));
              row.actions.push('Activated Find state by keyboard. Filter cases and states received focus. Selected Stored byte and pinned it. The footer announced the new status.');
            }
            row.footerAfter=await bottom.innerText();await shot('status-after',bottom,'.g3af-statusbar',row.actions.at(-1));
          }
          assert.deepEqual(row.requests,[]);assert.deepEqual(row.pageErrors,[]);row.status='PASS';
        }catch(e){row.status='FAILED';row.error=String(e);process.exitCode=1}
        finally{await fs.writeFile(path.join(out,'baseline.json'),JSON.stringify(report,null,2)+'\n');await ctx.close()}
      }
    }}finally{await browser.close()}
  }
  console.log(report.rows.map(r=>[r.build,r.engine,r.width,r.status,r.error??'']));
}
run().catch(e=>{console.error(e);process.exit(1)});
