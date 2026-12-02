/* Offline file-open smoke for the supplied package demos. Requires externally installed Playwright. */
const fs = require('node:fs/promises');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium, firefox} = require(process.env.GUI3_PLAYWRIGHT || 'playwright');
const root = path.resolve(__dirname, '..');
async function exercise(name, engine, executablePath) {
  const browser = await engine.launch({headless: true, ...(executablePath ? {executablePath} : {})});
  const context = await browser.newContext({offline: true, viewport: {width: 1440, height: 960}});
  const page = await context.newPage();
  const bad = [];
  const observed = [];
  page.on('pageerror', e => bad.push(e.message));
  try {
    const home = pathToFileURL(path.join(root, 'index.html')).href;
    await page.goto(home);
    const links = await page.getByRole('link', {name: 'Open demo', exact: true}).evaluateAll(nodes => nodes.map(n => n.href));
    if (links.length !== 13) throw new Error('Missing dedicated demo link');
    const snapshot = JSON.parse(await fs.readFile(path.join(root, 'inputs/paired-roots.json')));
    for (const p of snapshot.packages) {
      bad.length = 0;
      const target = pathToFileURL(path.join(root, p.localAtlas)).href;
      if (!links.includes(target)) throw new Error('Missing launcher link for '+p.key);
      await page.goto(target, {waitUntil:'load'});
      await page.waitForFunction(() => document.body.innerText.trim().length > 24);
      const readable = await page.locator('body').innerText();
      const entry = {package: p.key, title: await page.title(), visibleTextLength: readable.trim().length, pageErrors: [...bad]};
      observed.push(entry);
      if (p.key === 'gui3-primitives' && name === 'chromium') {
        const heading = page.getByRole('heading').first();
        if (await heading.isVisible()) await heading.screenshot({path: path.join(root,'evidence/selected-primitives-heading.png')});
      }
    }
    const result = {scope: 'Offline launch and visible content only', engine:name, browserVersion:browser.version(), packages:observed};
    await fs.writeFile(path.join(root,'evidence','offline-smoke-'+name+'.json'), JSON.stringify(result,null,2)+'\n');
    const failures = observed.filter(o => o.pageErrors.length);
    if(failures.length) throw Error(JSON.stringify(failures));
    console.log(name+': '+observed.length+' dedicated HTML files opened offline');
  } finally {await browser.close();}
}
Promise.allSettled([exercise('chromium',chromium,process.env.GUI3_CHROMIUM),exercise('firefox',firefox,process.env.GUI3_FIREFOX)]).then(out => {
  for (const result of out) if (result.status==='rejected') {console.error(String(result.reason)); process.exitCode=1;}
});
