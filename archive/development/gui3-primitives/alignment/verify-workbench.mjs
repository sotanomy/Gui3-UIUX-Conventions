import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const atlasTools = createRequire(new URL('../atlas/package.json', import.meta.url));
const {chromium, firefox} = atlasTools('playwright');
const pageURL = new URL('GUI3-Capture-Review.html', import.meta.url).href;
for (const [name, engine] of Object.entries({chromium,firefox})) {
  const browser = await engine.launch({headless:true, executablePath: process.env[name.toUpperCase() + '_EXECUTABLE'] || undefined});
  try {
    const page = await browser.newPage({offline:true, viewport:{width:1170,height:780}});
    const errors = [], external = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', req => { if (/^https?:/.test(req.url())) external.push(req.url()); });
    await page.goto(pageURL);
    const filter = page.getByRole('searchbox',{name:'Filter records'});
    const selected = page.getByRole('checkbox',{name:'Select CAP-01',exact:true});
    const other = page.getByRole('checkbox',{name:'Select CAP-02',exact:true});
    const toggle = page.getByRole('button',{name:'Touch targets'});
    await other.waitFor();
    await filter.fill('Clock');
    await other.waitFor({state:'hidden'});
    await selected.check();
    assert.equal(await toggle.evaluate(el => getComputedStyle(el).getPropertyValue('--gui3-action-target-size').trim()), '24px');
    await toggle.focus();
    await toggle.press('Enter');
    await page.getByText('Touch density',{exact:true}).waitFor();
    const rect = await toggle.boundingBox();
    assert.ok(rect && rect.height >= 44);
    assert.equal(await page.locator('.ta-example').getAttribute('data-gui3-density'), 'touch');
    assert.equal(await filter.inputValue(), 'Clock');
    assert.ok(await selected.isChecked());
    await filter.fill('');
    await other.waitFor();
    assert.ok(await selected.isChecked());
    assert.equal(await other.isChecked(), false);
    await toggle.click();
    await page.getByText('Compact density',{exact:true}).waitFor();
    assert.equal(await page.locator('.ta-example').getAttribute('data-gui3-density'), 'compact');
    assert.ok(await selected.isChecked());
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(name + ' ' + browser.version() + ': filter, select, keyboard and pointer density changes, state retention; 0 page errors, 0 external requests.');
  } finally { await browser.close(); }
}
