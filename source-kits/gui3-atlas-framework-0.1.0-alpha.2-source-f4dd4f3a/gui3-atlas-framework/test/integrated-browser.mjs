import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);
const playwright = req(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const name = process.env.ATLAS_BROWSER ?? "chromium";
const executablePath = name === "firefox" ? process.env.FIREFOX_EXECUTABLE : process.env.CHROMIUM_EXECUTABLE;
const edition = process.env.ATLAS_CASEBOOK_DIR ?? "atlas-casebook";
const artifact = resolve(process.argv[2] ?? "demo/gui3-atlas-framework.html");
const file = pathToFileURL(artifact).href;
const book = new URL("./"+edition+"/",file);
const registry = JSON.parse(await readFile(new URL("registry.json",book),"utf8"));
const states = registry.cases.flatMap(c => c.states.map(s => ({c,s,hash:"#case="+c.id+"&state="+s.id})));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const tests = { browser:name, cases:registry.cases.length, remoteRequests:[], pageErrors:[], consoleErrors:[], live:[], static:[], viewports:[], source:[] };
const browser = await playwright[name].launch({headless:true,executablePath,args:name==="chromium"?["--no-sandbox","--disable-dev-shm-usage"]:[]});
tests.version=browser.version();
const b = (page,label) => page.getByRole("button",{name:label,exact:true});
const h1 = (page,label) => page.getByRole("heading",{name:label,level:1,exact:true});
const box = (page) => page.getByRole("searchbox",{name:"Filter cases and states"});
const expectFocus = async ref => assert.equal(await ref.evaluate(el => el.ownerDocument.activeElement === el),true);
const root = (page) => page.locator(".gui3-root");
const captures = process.env.ATLAS_SCREENSHOT_DIR;

async function openContext(scripts) {
  const context = await browser.newContext({viewport:{width:1440,height:900},offline:true,javaScriptEnabled:scripts});
  context.setDefaultTimeout(6000);
  context.on("request",request => {
    const url=request.url();
    if (!/^(file|data|blob|about):/.test(url)) tests.remoteRequests.push(url);
  });
  await context.route(/^https?:\/\//,route=>route.abort());
  const page=await context.newPage();
  page.on("pageerror",error=>tests.pageErrors.push(error.message));
  page.on("console",msg => {if(msg.type()==="error") tests.consoleErrors.push(msg.text());});
  return {context,page};
}

try {
  const live = await openContext(true), {page} = live;
  await page.addInitScript(() => {
    Object.defineProperty(navigator,"clipboard",{configurable:true,value:{
      async writeText(text) {
        if (window.__atlasRejectCopy) throw new DOMException("Denied", "NotAllowedError");
        window.__atlasCopied = text;
      },
    }});
  });
  const checkRoute = async ({c,s,hash}) => {
    await page.goto(file+hash);
    await h1(page,s.title).waitFor();
    assert.equal(new URL(page.url()).hash,hash);
    const standalone = page.getByRole("link",{name:"Open script-free state",exact:true});
    assert.equal(await standalone.getAttribute("href"),"./"+edition+"/"+s.url);
    if (c.id==="register-draft") {
      assert.equal(await page.locator('[data-part="draft-byte"]').inputValue(),s.data.draft);
      assert.equal(await page.locator('[data-part="stored-bits"]').getAttribute("aria-label"),"Stored value 0x"+s.data.stored);
    }
    tests.live.push(c.id+"/"+s.id);
  };
  await page.goto(file);
  await h1(page,states[0].s.title).waitFor();
  tests.tabWalk = [];
  for (let i=0;i<40;i++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el=document.activeElement, style=getComputedStyle(el);
      return {
        tag:el.tagName, label:el.getAttribute("aria-label") || el.innerText?.trim().slice(0,72),
        visible:el.matches(":focus-visible") && (style.outlineStyle!=="none" || style.boxShadow!=="none"),
      };
    });
    if (stop.tag!=="BODY") assert.equal(stop.visible,true,JSON.stringify(stop));
    tests.tabWalk.push(stop);
  }
  assert.ok(tests.tabWalk.some(stop=>stop.tag==="BUTTON"));
  for (const entry of states) await checkRoute(entry);
  assert.equal(tests.live.length,11);

  await page.goto(file+"#case=register-draft&state=stored");
  await h1(page,"Stored byte").waitFor();
  await b(page,"Find state").click();
  await box(page).fill("Preserved draft");
  assert.equal(await page.locator(".g3sb-result-count").innerText(),"1 state");
  await box(page).press("Enter");
  await h1(page,"Preserved draft").waitFor();
  const draft=page.locator('[data-part="draft-byte"]');
  assert.equal(await draft.inputValue(),"A5");
  await page.getByRole("button",{name:/^0x00 CTRL/}).waitFor();
  await page.goBack();
  await h1(page,"Stored byte").waitFor();
  await page.goForward();
  await h1(page,"Preserved draft").waitFor();

  await draft.fill("C4");
  await b(page,"Pin state").click();
  const theme=page.getByRole("combobox",{name:"Color theme"});
  await theme.selectOption("dark");
  assert.equal(await draft.inputValue(),"C4");
  await b(page,"TSX source").click();
  const registerText = await readFile(resolve(here,"../demo/RegisterCase.tsx"),"utf8");
  let source=page.getByRole("textbox",{name:"Specimen TSX source"});
  assert.equal(await source.inputValue(),registerText);
  await b(page,"Live specimen").click();
  assert.equal(await draft.inputValue(),"C4");
  await b(page,"Find state").click();
  await box(page).fill("Queue ready");
  await box(page).press("Enter");
  await h1(page,"Queue ready").waitFor();
  assert.equal(await page.getByTestId("inspected").innerText(),"Preserved draft");
  assert.equal(await page.locator('[data-fixture-key="draft"]').innerText(),"A5");
  assert.equal(await page.locator('[data-fixture-key="registerId"]').innerText(),"0");
  await b(page,"Release pin").click();
  assert.equal(await page.getByTestId("inspected").innerText(),"Queue ready");

  const opener=b(page,"Clear completed runs");
  await opener.focus();
  await opener.press("Enter");
  const modal=page.getByRole("dialog",{name:"Clear completed runs?"});
  await modal.waitFor();
  await expectFocus(b(page,"Cancel"));
  await page.keyboard.press("Escape");
  await modal.waitFor({state:"hidden"});
  await expectFocus(opener);
  assert.equal(await page.locator(".case-runs tbody tr").count(),3);

  for (const c of registry.cases) {
    await page.goto(file+"#case="+c.id+"&state="+c.states[0].id);
    await h1(page,c.states[0].title).waitFor();
    await b(page,"TSX source").click();
    source=page.getByRole("textbox",{name:"Specimen TSX source"});
    const text=await readFile(resolve(here,"..",c.source),"utf8");
    assert.equal(await source.inputValue(),text);
    assert.equal(text.endsWith("\n"),true);
    await page.evaluate(()=>{window.__atlasRejectCopy=false;});
    await b(page,"Copy TSX").click();
    await page.waitForFunction(expected=>window.__atlasCopied===expected,text);
    await page.evaluate(()=>{window.__atlasRejectCopy=true;});
    await b(page,"Copy TSX").click();
    await source.evaluate((el,expected)=>{
      if (!(el===document.activeElement && el.selectionStart===0 && el.selectionEnd===expected)) {
        throw new Error("Denied clipboard did not select the complete TSX");
      }
    },text.length);
    tests.source.push({path:c.source,bytes:Buffer.byteLength(text),sha256:sha(text),trailingLF:true,denialSelection:true});
    await b(page,"Live specimen").click();
  }

  await page.goto(file+"#case=track-settings&state=closed");
  const track=b(page,"Track settings");
  await track.press("Enter");
  const scale=page.getByRole("textbox",{name:"Vertical scale"});
  await expectFocus(scale);
  await scale.fill("0");
  await scale.press("Enter");
  await page.getByRole("alert").waitFor();
  await scale.fill("40");
  await scale.press("Enter");
  assert.equal(await page.locator('[data-part="scale"]').innerText(),"40 mV/div");
  await track.press("Enter");
  await page.keyboard.press("Escape");
  await expectFocus(track);
  assert.equal(await page.locator('[data-part="scale"]').innerText(),"40 mV/div");

  const expectedThemes=(await theme.locator("option").evaluateAll(el=>el.map(x=>x.value))).filter(v=>v!=="auto");
  const palette = {};
  for(const width of [1440,960,320]){
    await page.setViewportSize({width,height:900});
    for(const profile of expectedThemes) {
      await theme.selectOption(profile);
      const row = await page.evaluate(() => {
        const main=document.querySelector(".gui3-root");
        const e=main.querySelector('[data-slot="editor"]');
        const i=main.querySelector('[data-slot="inspector"]');
        const r=main.querySelector(".gui3-nested-primary");
        const ed=e.getBoundingClientRect(), inspector=i.getBoundingClientRect();
        return {
          profile:main.dataset.gui3Theme,width:innerWidth,documentWidth:document.documentElement.scrollWidth,
          sideBySide:inspector.x>ed.x && Math.abs(inspector.y-ed.y)<2,
          inspectorFollows:Boolean(e.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_FOLLOWING),
          below:inspector.y>=ed.bottom-2,
          railWidth:r.getBoundingClientRect().width,
          editorBackground:getComputedStyle(main).backgroundColor,
        };
      });
      assert.equal(row.profile,profile);
      assert.ok(row.documentWidth<=width+1);
      assert.ok(row.inspectorFollows);
      assert.equal(row.sideBySide,width>1000);
      if(width<=1000) assert.ok(row.below);
      assert.equal(row.railWidth,width===320 ? 0 : 48);
      if(process.env.AXE_MODULE) {
        await page.addScriptTag({path:process.env.AXE_MODULE});
        const result=await page.evaluate(async()=>await window.axe.run({ runOnly:{ type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"] }}));
        row.axeSeriousOrCritical=result.violations.filter(v=>["serious","critical"].includes(v.impact)).map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));
      }
      palette[profile]=row.editorBackground;
      tests.viewports.push(row);
    }
  }
  assert.notEqual(palette.light,palette.dark);
  assert.ok(Object.hasOwn(palette,"light")&&Object.hasOwn(palette,"dark"));
  assert.ok(tests.viewports.every(x=>!x.axeSeriousOrCritical?.length),JSON.stringify(tests.viewports.filter(x=>x.axeSeriousOrCritical?.length)));
  await theme.selectOption("light");
  await b(page,"Find state").focus();
  await b(page,"Find state").press("Enter");
  await box(page).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Filter cases and states");
  await page.keyboard.press("Escape");
  await box(page).waitFor({state:"hidden"});
  await expectFocus(b(page,"Find state"));
  assert.equal(await b(page,"Find state").evaluate(el=>el.matches(":focus-visible")),true);

  await page.setViewportSize({width:1440,height:900});
  await page.locator('[data-primary-id="conventions"]').focus();
  await page.keyboard.press("ArrowDown");
  await expectFocus(page.locator('[data-primary-id="review"]'));
  const chooser=page.getByRole("button",{name:"Choose Conventions view"});
  await page.locator('[data-child-id="cases"]').click();
  await page.locator('[data-primary-id="review"]').click();
  await page.locator('[data-primary-id="conventions"]').click();
  assert.equal(await page.locator('[data-child-id="cases"]').getAttribute("aria-pressed"),"true");
  await chooser.click();
  await page.getByRole("dialog",{name:"Conventions view chooser"}).waitFor();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expectFocus(chooser);

  await root(page).evaluate(el=>el.style.setProperty("--vscode-editor-background","rgb(21, 32, 43)"));
  assert.equal(await root(page).evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(21, 32, 43)");
  await root(page).evaluate(el=>el.style.removeProperty("--vscode-editor-background"));
  tests.focus=["Find/Escape and visible focus at 320","nested primary arrow, child memory and chooser Escape", "modal initial focus and Escape", "track editor keyboard apply and Escape"];
  tests.font=await page.evaluate(async()=>{
    await document.fonts.ready;
    return Array.from(document.fonts).filter(face=>face.family.includes("AtlasCustomIcons")).map(face=>({family:face.family,status:face.status}));
  });
  assert.ok(tests.font.some(f=>f.status==="loaded"),JSON.stringify(tests.font));

  if(captures) await page.screenshot({path:resolve(captures,"0015-integrated-1440.png")});
  await live.context.close();

  const sheets=await openContext(false);
  for (const width of [320,1280]) {
    await sheets.page.setViewportSize({width,height:850});
    await sheets.page.goto(new URL("index.html",book).href);
    for (const {c,s,hash} of states) {
      const id=c.id+"--"+s.id;
      const link=sheets.page.locator('.book-nav a[href="#'+id+'"]');
      await link.click();
      assert.equal(await sheets.page.locator(".book-state:visible").getAttribute("id"),id);
      const stateUrl=new URL(s.url,book).href;
      await sheets.page.goto(stateUrl);
      assert.equal(await sheets.page.locator(".book-state").getAttribute("id"),id);
      assert.equal(await sheets.page.locator("script").count(),0);
      assert.equal(await sheets.page.getByRole("link",{name:"Open live state",exact:true}).getAttribute("href"),"../../gui3-atlas-framework.html"+hash);
      const noOverflow=await sheets.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
      assert.ok(noOverflow,id+" at "+width+"px");
      tests.static.push({id,width});
      await sheets.page.goto(new URL("index.html",book).href);
    }
  }
  await sheets.context.close();
  assert.deepEqual(tests.remoteRequests,[]);
  assert.deepEqual(tests.pageErrors,[]);
  assert.deepEqual(tests.consoleErrors,[]);
  console.log("PASS",tests.browser,tests.version,tests.live.length,"live routes,",tests.static.length,"script-free page/width checks, theme, keyboard/focus, pin/copy, local fonts and zero remote requests/errors");
  tests.status="pass";
} catch(error) {
  tests.status="fail";
  tests.failure=String(error);
  throw error;
} finally {
  if(process.argv[3]) await writeFile(resolve(process.argv[3]),JSON.stringify(tests,null,2)+"\n");
  await browser.close();
}
