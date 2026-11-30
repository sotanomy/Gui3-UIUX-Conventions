// Optional browser regression suite. Build first and install Playwright for this check.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const {chromium, firefox} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.ATLAS_BROWSER || 'chromium';
assert(['chromium', 'firefox'].includes(engine));
const browser = await ({chromium, firefox}[engine]).launch({headless:true, executablePath:process.env.ATLAS_BROWSER_PATH || undefined});
const root = fileURLToPath(new URL('../', import.meta.url));
const version = (await readFile(resolve(root, 'VERSION'), 'utf8')).trim();
const workbench = pathToFileURL(resolve(root, `dist/downloads/ui-container-atlas-v${version}.html`)).href;
const route = '#container=codeoss.context-menu&state=open&tab=preview';
const themes = ['light', 'dark', 'hc-light', 'hc-dark'];
const densities = {compact:24, comfortable:32, touch:44};
const context = await browser.newContext({offline:true, viewport:{width:1440,height:900}});
const errors = [], requests = [];
context.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });
const page = await context.newPage();
page.setDefaultTimeout(6000);
page.on('pageerror', e => errors.push(e.message));
const appearance = page.getByRole('button',{name:'Appearance', exact:true});
const box = async selector => page.locator(selector).first().boundingBox();
const id = () => page.locator('.inspector-element-id').textContent();
try {
  await page.goto(workbench + route);
  await appearance.waitFor();
  await page.evaluate(() => { localStorage.setItem('atlas.dark','true'); localStorage.removeItem('atlas.theme'); });
  await page.reload();
  await page.waitForSelector('html[data-gui3-theme=dark]');
  const size = await Promise.all(['.activity-rail','.catalog-sidebar','.element-inspector','.statusbar'].map(box));
  assert.deepEqual([size[0].width,size[1].width,size[2].width,size[3].height],[48,320,280,22]);
  await appearance.click();
  const colors = new Set();
  for(const theme of themes) {
    await page.getByRole('combobox',{name:'Theme',exact:true}).selectOption(theme);
    colors.add(await page.locator('body').evaluate(el => getComputedStyle(el).color + getComputedStyle(el).backgroundColor));
    for(const [density,target] of Object.entries(densities)) {
      await page.getByRole('combobox',{name:'Density',exact:true}).selectOption(density);
      assert.equal(await page.locator('html').getAttribute('data-gui3-density'), density);
      assert.equal((await box('.appearance-trigger')).width, target);
      assert((await box('.app-tree-row')).height >= target);
      assert.equal(new URL(page.url()).hash, route);
    }
  }
  assert.equal(colors.size,4);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.atlas-appearance').isVisible(),false);
  await page.reload();
  await page.waitForSelector('html[data-gui3-theme=hc-dark][data-gui3-density=touch]');
  await page.locator('html').evaluate(el => el.style.setProperty('--vscode-editor-background','rgb(4, 24, 46)'));
  assert.equal(await page.locator('.editor-area').evaluate(el => getComputedStyle(el).backgroundColor),'rgb(4, 24, 46)');
  const pinned = await id();
  await page.getByRole('button',{name:'Pin inspected element',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'Unpin inspected element'}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Next container'}).click();
  assert.equal(await id(),pinned);
  await page.getByRole('button',{name:'Unpin inspected element'}).click();
  assert.notEqual(await id(),pinned);
  for(const width of [320,360,520,900,1440]) {
    await page.setViewportSize({width,height:900});
    await page.reload();
    await appearance.waitFor();
    assert.equal(await page.locator('html').evaluate(el=>el.scrollWidth),width);
    const trigger = await box('.appearance-trigger');
    assert(trigger.x>=0 && trigger.x+trigger.width<=width);
    assert((await box('.command-trigger')).width >= 44);
  }
  const staticPage = await context.newPage();
  await staticPage.setViewportSize({width:360,height:800});
  await staticPage.goto(pathToFileURL(resolve(root,'dist/html/pages/codeoss.context-menu/open.html')).href);
  const nav = staticPage.getByRole('navigation',{name:'Color theme'});
  const labels = await nav.getByRole('link').allTextContents();
  assert.equal(labels.length,4);
  for(const [i,label] of labels.entries()) {
    await nav.getByRole('link',{name:label,exact:true}).click();
    assert.equal(await staticPage.locator('html').getAttribute('data-gui3-theme'),themes[i]);
    assert.equal(await nav.getByRole('link',{name:label,exact:true}).getAttribute('aria-current'),'true');
    assert(staticPage.url().endsWith('/pages/codeoss.context-menu/open.html'));
    assert.equal(await staticPage.locator('script').count(),0);
    assert.equal(await staticPage.locator('.ox-global').evaluate(el => el.scrollWidth),360);
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(requests,[]);
  console.log(`${engine} ${browser.version()}: 12 appearance combinations, host override, migration, reload, pin ownership, 5 widths, four direct-file routes, zero external requests.`);
} finally {
  await browser.close();
}
