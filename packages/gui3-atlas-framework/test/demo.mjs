// Run with the site's qa dependencies or PLAYWRIGHT_MODULE pointing to a local installation.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";

const require = createRequire(new URL("../../qa/package.json", import.meta.url));
const { chromium, firefox } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const engine = process.env.ATLAS_BROWSER === "firefox" ? firefox : chromium;
const executable = engine === firefox ? process.env.FIREFOX_EXECUTABLE : process.env.CHROMIUM_EXECUTABLE;
const file = fileURLToPath(new URL("../demo/gui3-atlas-framework.html", import.meta.url));
const url = pathToFileURL(resolve(process.argv[2] || file)).href;
const browser = await engine.launch({executablePath:executable || undefined});
const ctx = await browser.newContext({offline:true, viewport:{width:1440,height:900}});
ctx.setDefaultTimeout(6000);
const page = await ctx.newPage();
const errors = [], network = [];
page.on("pageerror",e => errors.push(e.message));
ctx.on("request",req => {if (/^https?:/.test(req.url())) network.push(req.url());});
const button = (name) => page.getByRole("button",{name,exact:true});
const go = id => page.goto(url+"#case="+id);
const capture = async name => {
  if(!process.argv[3]) return;
  await mkdir(process.argv[3], {recursive:true});
  await page.screenshot({path:resolve(process.argv[3],name+".png")});
};
try {
  await go("register-draft");
  const draft = page.getByRole("textbox",{name:/Draft byte/});
  const filter = page.getByRole("searchbox",{name:"Filter cases"});
  await button("Search cases").click(); await filter.fill("dialog");
  await page.getByRole("link",{name:"Dialog focus return",exact:true}).waitFor();
  assert.equal(await page.getByRole("link",{name:"Register draft",exact:true}).count(),0);
  await filter.fill("");
  await draft.fill("A5");
  await page.getByRole("button",{name:/0x04 MASK/}).click();
  assert.equal(await draft.inputValue(),"2F");
  await page.getByRole("button",{name:/0x00 CTRL/}).click();
  assert.equal(await draft.inputValue(),"A5");
  const theme = page.getByRole("combobox",{name:"Theme",exact:true});
  const density = page.getByRole("combobox",{name:"Density",exact:true});
  await theme.selectOption("dark"); await density.selectOption("comfortable");
  assert.equal(await draft.inputValue(),"A5");
  await page.getByRole("tab",{name:"States",exact:true}).click();
  const statePanel = page.getByRole("tabpanel",{name:"States",exact:true});
  await statePanel.waitFor();
  await statePanel.getByRole("link").first().waitFor();
  await page.getByRole("tab",{name:"React source",exact:true}).click();
  assert.match(await page.locator("pre").innerText(), /function RegisterCase/);
  await page.getByRole("tab",{name:"Live preview",exact:true}).click();
  assert.equal(await draft.inputValue(),"A5");
  await button("Apply byte").click();
  await page.getByText("CTRL updated to 0xA5",{exact:true}).waitFor();
  await page.getByLabel("Stored value 0xA5").waitFor();
  await theme.selectOption("light"); await density.selectOption("compact");
  await capture("register");
  console.log("PASS register selection, draft retention across theme/density/source, byte commit");

  await page.getByRole("link",{name:"Dialog focus return",exact:true}).click();
  await page.waitForURL(u => u.hash === "#case=dialog-return");
  const opener = button("Clear completed runs");
  await opener.focus(); await opener.press("Enter");
  await page.getByRole("dialog",{name:"Clear completed runs?"}).waitFor();
  assert.equal(await button("Cancel").evaluate(el => el===document.activeElement),true);
  await capture("confirmation"); await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({state:"hidden"});
  assert.equal(await opener.evaluate(el => el===document.activeElement),true);
  assert.equal(await page.locator(".case-runs tbody tr").count(),3);
  await opener.click(); await button("Clear runs").click();
  await page.getByRole("status").filter({hasText:"Completed runs cleared"}).waitFor();
  assert.equal(await page.locator(".case-runs tbody tr").count(),1);
  assert.equal(await button("Restore sample runs").evaluate(el => el===document.activeElement),true);
  await button("Restore sample runs").click(); assert.equal(await page.locator(".case-runs tbody tr").count(),3);
  console.log("PASS modal initial focus, Escape/cancel and confirm focus return, sample restoration");
  await page.getByRole("link",{name:"Track settings",exact:true}).click();
  await page.waitForURL(u => u.hash === "#case=track-settings");
  const settings = button("Track settings");
  const scale = page.getByRole("textbox",{name:"Vertical scale"});
  const before = await page.locator('[data-part="waveform"]').getAttribute("points");
  await settings.click(); assert.equal(await scale.evaluate(el=>el===document.activeElement),true);
  await scale.fill("0"); await scale.press("Enter");
  await page.getByRole("alert").waitFor();
  assert.equal(await page.locator('[data-part="scale"]').innerText(),"20 mV/div");
  assert.equal(await page.locator('[data-part="waveform"]').getAttribute("points"),before);
  await scale.fill("40"); await scale.press("Enter");
  assert.equal(await page.locator('[data-part="scale"]').innerText(),"40 mV/div");
  assert.notEqual(await page.locator('[data-part="waveform"]').getAttribute("points"),before);
  await settings.click(); await scale.fill("75"); await scale.press("Escape");
  assert.equal(await settings.evaluate(el=>el===document.activeElement),true);
  assert.equal(await page.locator('[data-part="scale"]').innerText(),"40 mV/div");
  await capture("track");
  console.log("PASS anchored track settings, validation, waveform recomputation, draft cancel, focus return");
  await page.goBack();
  await page.waitForURL(u => u.hash === "#case=dialog-return");
  await page.goBack();
  await page.waitForURL(u => u.hash === "#case=register-draft");
  for (const profile of ["dark","hc-dark","hc-light","light"]) {
    await theme.selectOption(profile);
    assert.equal(await page.locator(".gui3-root").getAttribute("data-gui3-theme"), profile);
  }
  for (const [state, stored, edited] of [["stored","09","09"],["pending","09","A5"],["applied","A5","A5"]]) {
    await go("register-draft&state="+state);
    await page.getByLabel("Stored value 0x"+stored).waitFor(); assert.equal(await draft.inputValue(),edited);
  }
  const picker = page.getByRole("combobox",{name:"Specimen state",exact:true});
  await picker.selectOption("pending"); await page.waitForURL(u=>u.hash.includes("state=pending"));
  assert.equal(await draft.inputValue(),"A5"); await page.getByLabel("Stored value 0x09").waitFor();
  await draft.fill("7C");
  await page.getByRole("tab",{name:"React source",exact:true}).click();
  await page.getByRole("tab",{name:"Live preview",exact:true}).click();
  assert.equal(await draft.inputValue(),"7C");
  for (const state of ["ready","confirm","cleared"]) {
    await go("dialog-return&state="+state);
    if (state==="confirm") {
      const dialog = page.getByRole("dialog",{name:"Clear completed runs?"}); await dialog.waitFor();
      assert.equal(await dialog.evaluate(el=>el.matches(":modal")),true);
      assert.equal(await button("Cancel").evaluate(el=>el===document.activeElement),true);
      await page.keyboard.press("Escape"); await dialog.waitFor({state:"hidden"});
      assert.equal(await opener.evaluate(el=>el===document.activeElement),true);
    }
    await button(state==="cleared" ? "Restore sample runs" : "Clear completed runs").waitFor();
    assert.equal(await page.locator(".case-runs tbody tr").count(), state==="cleared"?1:3);
  }
  for (const [state, committed, showPanel] of [["closed",20,false],["open",20,true],["invalid",20,true],["committed",40,false],["cancelled",40,false]]) {
    await go("track-settings&state="+state);
    await page.locator('[data-part="scale"]').filter({hasText:committed+" mV/div"}).waitFor();
    await scale.waitFor({state: showPanel?"visible":"hidden"});
    if (state==="invalid") {await page.getByRole("alert").waitFor(); assert.equal(await scale.inputValue(),"0");}
  }
  console.log("PASS 11 state deep links, state picker, native seeded modal, source preserves current draft");
  await page.setViewportSize({width:320,height:640});
  await go("register-draft"); await draft.waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
  await capture("narrow");
  assert.deepEqual(network,[]); assert.deepEqual(errors,[]);
  console.log("PASS 320px layout, zero HTTP requests, zero runtime errors;",engine.name(),browser.version());
} finally { await browser.close(); }
