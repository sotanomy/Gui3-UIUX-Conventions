const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});const rows=[];
{
const slug = 'standards', file = 'demo.html';
const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:800}});const r={slug,requests:[],errors:[],scenarios:[]};await ctx.route('**/*',rt=>{if(/^(file|blob|data):/.test(rt.request().url()))return rt.continue();r.requests.push(rt.request().url());return rt.abort()});let pg=await ctx.newPage();pg.on('pageerror',e=>r.errors.push(e.message));await pg.goto(pathToFileURL(path.resolve(file)).href);await pg.locator('body').waitFor();
if(slug==='standards'){
 const fr=pg.frameLocator('iframe');await fr.getByText('Live specimen',{exact:true}).waitFor();r.scenarios.push('Embedded offline workbench rendered');
 await pg.getByRole('button',{name:'Geometry contract'}).click();await pg.getByRole('searchbox').fill('tab-height');const match=pg.locator('tbody tr:visible');if(await match.count()!==1||!(await match.innerText()).includes('35'))throw Error('wrong geometry');r.scenarios.push('Filter tab-height returned 35 CSS px');
 await pg.getByRole('button',{name:'Desktop review'}).click();await pg.getByText('Ambiguous command scope',{exact:true}).click();if(await pg.locator('details[open]').count()!==1)throw Error('could not open checklist');r.scenarios.push('Opened command-scope review from published checklist');
}
rows.push(r);await ctx.close();
}
if(rows.some(r=>r.errors.length||r.requests.length))throw Error(JSON.stringify(rows));fs.writeFileSync('browser-replay.json',JSON.stringify(rows,null,2));console.log('RESULTS',JSON.stringify(rows));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
