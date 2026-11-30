import {after, test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {chromium,firefox} from 'playwright-core';
import {makeFixture} from './test/packed-fixture.mjs';
import {interactionChecks} from './test/control-interactions.mjs';
import {demoChecks} from './test/demo-checks.mjs';

const fixture = await makeFixture();
after(() => fixture.dispose());
const demo = new URL('./demo.html', import.meta.url);
await readFile(fileURLToPath(demo));
const require = createRequire(import.meta.url);
console.log('N06 packed candidate', fixture.version, 'sha512-'+fixture.digest);
console.log('Playwright',require('playwright-core/package.json').version,'axe-core',require('axe-core/package.json').version);
const implementations = {chromium,firefox};
for(const engine of (process.env.BROWSERS || 'chromium,firefox').split(',').map(s=>s.trim())) {
  test(engine+' offline packed consumer', {timeout:240000}, async t => {
    assert.ok(engine in implementations, 'unsupported browser '+engine);
    const executablePath = process.env[engine.toUpperCase()+'_EXECUTABLE'];
    const browser = await implementations[engine].launch({headless:true,executablePath});
    t.after(() => browser.close());
    t.diagnostic(engine+' '+browser.version());
    async function run(url,title,check) {
      await t.test(title,{timeout:60000},async child => {
        const context = await browser.newContext({offline:true, viewport:{width:1100,height:820}, reducedMotion:'reduce'});
        child.after(() => context.close());
        const page = await context.newPage();
        page.setDefaultTimeout(3500);
        const errors = [], network = [];
        page.on('pageerror', e=>errors.push(e.message));
        page.on('request', r=>{if(/^https?:/i.test(r.url()))network.push(r.url());});
        await page.goto(url);
        await check(page,child);
        assert.deepEqual(errors,[], 'uncaught browser errors');
        assert.deepEqual(network,[], 'requests to external resources while offline');
      });
    }
    for(const [title,check] of Object.entries(interactionChecks)) await run(fixture.url,title,check);
    for(const [title,check] of Object.entries(demoChecks)) await run(demo.href,title,check);
  });
}
