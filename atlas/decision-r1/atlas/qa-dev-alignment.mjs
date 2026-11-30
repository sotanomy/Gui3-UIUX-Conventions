import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium,firefox} from 'playwright';
const url = new URL('GUI3-N06-Scenario-Atlas.html', import.meta.url);
const report={sha256:createHash('sha256').update(await readFile(url)).digest('hex'),engines:{}};
for(const [name,engine] of Object.entries({chromium,firefox})) {
  const browser=await engine.launch({executablePath:process.env[name.toUpperCase()+'_EXECUTABLE']||undefined});
  const status=report.engines[name]={version:browser.version(), network:[], errors:[], paths:[]};
  try {
    const context=await browser.newContext({offline:true,viewport:{width:1100,height:760}});
    const page=await context.newPage();page.setDefaultTimeout(6000);
    page.on('request',r=>{if(/^https?:/i.test(r.url()))status.network.push(r.url());});
    page.on('pageerror',err=>status.errors.push(String(err)));
    const directory=url.href+'#package=N09';await page.goto(directory);
    await page.getByRole('heading',{name:'N09 · Forms'}).waitFor();
    assert.match(await page.locator('.decision-heading').innerText(),/candidate.*0.1.0-alpha.1/);
    await page.getByRole('link',{name:'Open N09 Forms Atlas',exact:true}).click();
    await page.getByRole('heading',{name:/@gui3\/forms 0.1.0-alpha.1/}).waitFor();
    status.paths.push('N09 directory to released Forms Atlas');
    await page.goBack();await page.getByRole('heading',{name:'N09 · Forms'}).waitFor();
    for(const corrected of [false,true]) {
      await page.goto(url.href+'#decision=form-data');
      await page.getByRole('link',{name:corrected?'Try the unreleased summary-focus correction':'Try the released Tree and Forms pair',exact:true}).click();
      await page.getByRole('heading',{name:'Register handoff review'}).waitFor();
      const field=page.getByRole('textbox',{name:'Divider',exact:true});
      await field.fill('99');await page.keyboard.press('Enter');
      const section=page.getByRole('button',{name:'Clock settings'});await section.click();
      assert.equal(await section.getAttribute('aria-expanded'),'false');
      const error=page.getByRole('button',{name:'Divider: Use 0–15.'});await error.focus();await page.keyboard.press('Enter');
      assert.equal(await section.getAttribute('aria-expanded'),String(corrected));
      assert.equal(await page.evaluate(()=>document.activeElement.id==='divider-0'),corrected);
      status.paths.push(corrected?'Unreleased correction reveals and focuses hidden invalid field':'Released pair reproduces hidden invalid field');
    }
    await page.goto(url.href+'#package=N08');
    await page.getByRole('link',{name:'Open N08 Tree Atlas',exact:true}).click();
    await page.getByRole('tree',{name:'Register explorer'}).waitFor();status.paths.push('Preserved N08 tree route');
    assert.deepEqual(status.network,[]);assert.deepEqual(status.errors,[]);
  } finally { await browser.close(); }
}
console.log(JSON.stringify(report,null,2));
if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n');
