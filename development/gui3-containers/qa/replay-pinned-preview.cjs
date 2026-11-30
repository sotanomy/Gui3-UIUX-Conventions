const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const engines = require(process.env.GUI3_PLAYWRIGHT_MODULE || 'playwright');

async function inspect(page, body) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  return await body.evaluate(el => ({
    scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, top: el.scrollTop,
    tabIndex: el.tabIndex, label: el.getAttribute('aria-label'), role: el.getAttribute('role'),
    focused: el === el.ownerDocument.activeElement
  }));
}

async function audit() {
  const [html, resultFile] = process.argv.slice(2);
  const output = {html: path.basename(html), sha256: crypto.createHash('sha256').update(fs.readFileSync(html)).digest('hex'), network: [], errors: []};
  const type = process.env.GUI3_BROWSER || 'chromium';
  const browser = await engines[type].launch(type === 'firefox' ? {} : {executablePath: process.env.GUI3_CHROMIUM_PATH || undefined, args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking']});
  output.engine = type;
  output.browser = browser.version();
  try {
    const ctx = await browser.newContext({offline: true, serviceWorkers: 'block', viewport:{width:960,height:540}, reducedMotion: 'reduce'});
    await ctx.route('**/*', route => {
      if (new URL(route.request().url()).protocol === 'file:') return route.continue();
      output.network.push(route.request().url()); return route.abort();
    });
    const page = await ctx.newPage();
    page.on('pageerror', err => output.errors.push(err.message));
    page.on('console', evt => {if(evt.type()==='error')output.errors.push(evt.text())});
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(path.resolve(html)).href);
    const trigger = page.getByRole('button', {name:'Preview capture'});
    await trigger.evaluate(el => {window.__originalPreviewTrigger = el});
    await trigger.click();
    await page.getByRole('button', {name:'Pin preview'}).click();
    await page.getByRole('button', {name:'Select CAP-B Link training'}).click();
    await page.getByRole('button', {name:'Expand preview'}).click();
    const panel = page.locator('dialog[open]').last();
    const body = panel.locator('[data-preview-scroll]');
    const close = panel.getByRole('button',{name:'Close preview'});
    output.master = await page.getByTestId('editor-subject').innerText();
    output.detail = await panel.getByTestId('preview-subject').innerText();
    await close.focus();
    await page.keyboard.press('Tab');
    output.compact = await inspect(page,body);
    await page.keyboard.press('PageDown');
    if(output.compact.focused)await page.waitForFunction(() => document.activeElement.scrollTop > 0, null, {timeout:1500}).catch(()=>{});
    output.afterPage = await inspect(page,body);
    await page.keyboard.press('Tab');
    output.wrap = await close.evaluate(el => el === el.ownerDocument.activeElement);
    await page.keyboard.press('Shift+Tab');
    output.reverse = (await inspect(page,body)).focused;
    await page.setViewportSize({width:960,height:1600}); output.large = await inspect(page,body);
    await page.setViewportSize({width:960,height:540}); output.restored = await inspect(page,body);
    await page.keyboard.press('Escape');
    await panel.waitFor({state:'hidden'});
    output.focusReturned = await page.evaluate(() => document.hasFocus() && document.activeElement === window.__originalPreviewTrigger);
    output.assertions = {
      pinnedId: output.master==='CAP-B' && output.detail==='CAP-A',
      overflowIsFocusable: output.compact.scrollHeight>output.compact.clientHeight && output.compact.focused && output.compact.role==='region' && output.compact.tabIndex===0 && !!output.compact.label,
      pageDown: output.afterPage.top>output.compact.top,
      wrap: output.wrap && output.reverse,
      resize: output.large.scrollHeight<=output.large.clientHeight && output.large.tabIndex===-1 && output.large.role===null && output.restored.tabIndex===0 && output.restored.role==='region',
      focusReturn: output.focusReturned,
      noErrors:output.network.length===0 && output.errors.length===0
    };
    output.passed = Object.values(output.assertions).every(Boolean);
  } finally {
    fs.writeFileSync(resultFile, JSON.stringify(output,null,2)+'\n');
    await browser.close();
  }
  console.log(JSON.stringify({html:output.html,passed:output.passed,assertions:output.assertions}));
}
audit().catch(e => {console.error(e);process.exitCode=1});
