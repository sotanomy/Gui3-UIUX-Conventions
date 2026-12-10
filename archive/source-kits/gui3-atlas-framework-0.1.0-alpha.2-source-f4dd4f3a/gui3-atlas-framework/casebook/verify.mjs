// Run from the Site source checkout, with qa/ dependencies installed.
import {createRequire} from "node:module";
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
const qa = createRequire(new URL("../../qa/package.json", import.meta.url));
const {chromium} = qa(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const root = new URL("./",import.meta.url);
const registry = JSON.parse(await readFile(new URL("registry.json",root),"utf8"));
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
try {
  const context = await browser.newContext({javaScriptEnabled:false,offline:true});
  const requests=[];
  context.on("request",r=>{ if (/^https?:/.test(r.url())) requests.push(r.url()); });
  const page = await context.newPage();
  for (const width of [320,1280]) {
    await page.setViewportSize({width,height:850});
    await page.goto(new URL("index.html",root).href);
    for (const item of registry.cases) for (const state of item.states) {
      const id = item.id+"--"+state.id;
      await page.locator('.book-nav a[href="#'+id+'"]').click();
      const view = page.locator('.book-state:visible');
      assert.equal(await view.count(),1);
      assert.equal(await view.getAttribute("id"),id);
      const metrics = await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
      assert.ok(metrics[1]<=metrics[0]+1,"Overflow "+id+" ("+metrics+")");
      assert.equal(await view.getByRole("link",{name:"Hosted live state",exact:true}).getAttribute("href"),state.live);
      assert.equal(await view.getByRole("link",{name:"Open live state",exact:true}).getAttribute("href"),"../gui3-atlas-framework.html"+new URL(state.live).hash);
      const standalone = new URL(state.url,root);
      const html = await readFile(fileURLToPath(standalone),"utf8");
      assert.ok(!/<script\b/i.test(html));
      assert.ok(html.includes('aria-label="'+item.title+' · '+state.title+'"'));
      if(item.id==="register-draft"){
        assert.equal(await view.locator('[data-part="draft-byte"]').inputValue(),state.data.draft);
        assert.equal(await view.locator('[data-part="stored-bits"]').getAttribute("aria-label"),"Stored value 0x"+state.data.stored);
      } else if (item.id==="dialog-return") {
        assert.equal(await view.locator("tbody tr").count(),state.data.totalRuns);
        assert.equal(await view.locator('dialog').isVisible(),state.data.open);
      } else {
        assert.equal(await view.locator('[data-part="scale"]').textContent(),state.data.committed+" mV/div");
        assert.equal(await view.locator('[data-part="panel"]').count(),state.data.expanded?1:0);
        assert.equal(await view.locator('[data-part="error"]').count(),state.data.invalid?1:0);
        assert.ok((await view.locator("svg[role=img] title").textContent()).includes(state.data.committed+" mV per division"));
      }
    }
  }
  assert.deepEqual(requests,[]);
  console.log("PASS 11 state links, recorded values, and 11 standalone files at 320 and 1280 px with scripts and networking disabled.");
} finally {await browser.close();}
