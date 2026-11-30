const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const engine = process.env.GUI3_BROWSER || 'chromium';
const launch = {headless:true};
if (process.env.GUI3_BROWSER_PATH) launch.executablePath = process.env.GUI3_BROWSER_PATH;
if (engine === 'chromium') launch.args = ['--no-sandbox'];
const app = pathToFileURL(resolve(__dirname, '../dist/index.html')).href;

async function run() {
  const browser = await require('playwright')[engine].launch(launch);
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    const errors = [], remoteRequests = [];
    page.on('pageerror',error => errors.push(error.message));
    page.on('request',request => { if (/^https?:/.test(request.url())) remoteRequests.push(request.url()); });
    await page.goto(app);
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const theme = page.getByLabel('Workbench theme'), density = page.getByLabel('Workbench density');
    const colors = new Set();
    for (const name of ['light','dark','hc-light','hc-dark']) {
      await theme.selectOption(name);
      assert.equal(await page.locator('.app').getAttribute('data-gui3-theme'),name);
      colors.add(await page.locator('.app').evaluate(el => ['--gui3-editor-bg','--gui3-focus-ring','--gui3-selection-bg'].map(role => getComputedStyle(el).getPropertyValue(role).trim()).join(' ')));
      const violations = await page.evaluate(async () => (await axe.run(document, {
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
      })).violations.map(issue => [issue.id, issue.nodes.map(node => node.target)]));
      assert.deepEqual(violations,[],name + ' builder accessibility');
    }
    assert.equal(colors.size,4);
    for (const [key,height] of [['compact',32],['comfortable',36],['touch',44]]) {
      await density.selectOption(key);
      assert.equal((await page.locator('tr[data-record-id] td').first().boundingBox()).height,height);
    }
    const first = page.locator('tr[data-record-id="SC-1401"]');
    const second = page.locator('tr[data-record-id="SC-1402"]');
    await first.getByLabel('Select SC-1401').check();
    const open = second.getByRole('button',{name:'Open Mekong delta (SC-1402)'});
    await open.click();
    assert.equal(await first.getAttribute('data-picked'),'true');
    assert.equal(await second.getAttribute('data-inspected'),'true');
    assert.notEqual(await second.getAttribute('data-picked'),'true');
    await page.getByRole('button',{name:'Close side peek'}).click();
    assert.equal(await open.evaluate(el => document.activeElement === el),true);
    await page.reload();
    assert.equal(await theme.inputValue(),'hc-dark');
    assert.equal(await density.inputValue(),'touch');
    for (const width of [1440,768,520,360,320]) {
      await page.setViewportSize({width,height:800});
      const overflows = await page.evaluate(() => ['.app','.mast','.ta-compactbar'].filter(selector => {
        const el = document.querySelector(selector);
        return el.scrollWidth > el.clientWidth + 1;
      }));
      assert.deepEqual(overflows,[],String(width));
    }
    await page.setViewportSize({width:1440,height:900});
    await page.goto(app + '#sensor-matrix');
    await page.waitForSelector('.ta-virtual [aria-rowindex]');
    const firstVirtual = page.locator('.ta-virtual [aria-rowindex]').first();
    for (const [key,height] of [['touch',44],['compact',32],['comfortable',36]]) {
      await density.selectOption(key);
      await page.waitForFunction(expected => document.querySelector('.ta-virtual [aria-rowindex]')?.offsetHeight===expected,height);
      assert.equal((await firstVirtual.boundingBox()).height,height);
      const virtualHeight = await page.locator('.ta-virtual [role="table"]').evaluate(el => el.offsetHeight);
      assert.equal(Math.floor(virtualHeight/12000),height);
    }
    await page.getByRole('button',{name:/Jump to band 50/}).click();
    await page.waitForFunction(() => document.querySelector('.ta-virtual').scrollTop > 300000);
    assert.deepEqual(errors,[]);
    assert.deepEqual(remoteRequests,[]);
    console.log(engine + ' passed four theme audits, three row metrics, checked and inspected records, focus restoration, persistent settings, five viewports, virtual geometry, and offline loading.');
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
