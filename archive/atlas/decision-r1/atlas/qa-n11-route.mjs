import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium,firefox} from 'playwright';
const chooser = new URL('./GUI3-N06-Scenario-Atlas.html', import.meta.url);
const results = {};
for (const [name,type] of Object.entries({chromium,firefox})) {
  const browser = await type.launch({executablePath: process.env[name.toUpperCase()+'_EXECUTABLE']});
  try {
    const context = await browser.newContext({offline:true});
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors=[],network=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if (/^https?:/.test(r.url())) network.push(r.url())});
    for (const route of ['#package=N11','#decision=chart-data']) {
      await page.goto(chooser.href+route);
      await page.getByRole('link',{name:'Historical N11 Charts Atlas · 0.1.0-alpha.1',exact:true}).press('Enter');
      await page.getByText('@gui3/charts 0.1.0-alpha.1',{exact:true}).first().waitFor();
    }
    await page.goto(chooser.href+'#decision=chart-data');
    await page.getByRole('link',{name:'Historical Table alpha.2 host · Charts 0.1.0-alpha.1',exact:true}).press('Enter');
    for(const [index,label] of ['Core clock','Bus clock'].entries()){
      const button=page.getByRole('button',{name:'Open chart detail for History'}).nth(index);
      const cell=button.locator('..');
      await cell.focus(); await cell.press('Enter');
      const dialog=page.getByRole('dialog');
      await dialog.getByText(label+' samples',{exact:true}).first().waitFor();
      await dialog.locator('svg[data-zr-dom-id] path').first().waitFor({state:'attached'});
      await page.keyboard.press('Escape'); await dialog.waitFor({state:'hidden'});
      await page.waitForFunction(e=>e===document.activeElement,await button.elementHandle());
    }
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    results[name]={version:browser.version(),routes:['#package=N11','#decision=chart-data'],chartDetailRows:[0,1],actualSvgRendered:true,escapeReturnedToOriginatingButton:true,network,errors};
  } finally {await browser.close();}
}
await writeFile(new URL('./evidence/n11-historical-rerun.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
console.log(results);
