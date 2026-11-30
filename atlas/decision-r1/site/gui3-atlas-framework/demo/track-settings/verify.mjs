import assert from "node:assert/strict";
import {mkdtemp, writeFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";
import {createRequire} from "node:module";
import {build} from "esbuild";
const {chromium} = createRequire(new URL("../../../qa/package.json",import.meta.url))("playwright");
const here = fileURLToPath(new URL(".",import.meta.url));
const temp = await mkdtemp(join(tmpdir(),"track-settings-"));
const target = join(temp,"case.html");
const bundle = await build({stdin:{contents:`
  import {createRoot} from 'react-dom/client';
  import '@gui3/tokens/tokens.css';
  import {TrackSettings} from './TrackSettings';
  createRoot(document.getElementById('root')).render(<><TrackSettings/><button type="button">Next track</button></>);
`,loader:"tsx",resolveDir:here}, bundle:true, jsx:"automatic", outfile:"case.js", write:false});
await writeFile(target,'<!doctype html><html><style>'+bundle.outputFiles.find(f=>f.path.endsWith(".css")).text+'</style><main class="gui3-root" data-gui3-theme="light" id="root"></main><script>'+bundle.outputFiles.find(f=>f.path.endsWith(".js")).text.replaceAll("</script","<\\/script")+'</script></html>');
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE || undefined});
try {
 const context = await browser.newContext({offline:true,viewport:{width:960,height:540}});
 const page = await context.newPage();
 const errors=[];page.on("pageerror",e=>errors.push(String(e)));
 await page.goto(pathToFileURL(target).href);
 const trigger=page.getByRole("button",{name:"Track settings"});
 const input=page.getByRole("textbox",{name:"Vertical scale"});
 const readout=page.locator('[data-part="scale"]');
 const wave=page.locator('[data-part="waveform"]');
 const focused=el=>el.evaluate(n=>n===n.ownerDocument.activeElement);
 await trigger.focus();await trigger.press("Space");await input.waitFor();
 assert.equal(await focused(input),true);
 assert.equal(await input.inputValue(),"20");
 const original=await wave.getAttribute("points");
 for(const bad of ["0","","1.5","101"]){
   await input.fill(bad);await page.getByRole("button",{name:"Apply"}).click();
   assert.equal(await readout.textContent(),"20 mV/div");
   assert.equal(await wave.getAttribute("points"),original);
   assert.equal(await input.getAttribute("aria-invalid"),"true");
   assert.equal(await focused(input),true);
   assert.equal(await page.getByRole("alert").textContent(),"Enter a whole number from 1 to 100.");
 }
 for(const value of [40,1,100,40]){
   if(!(await input.isVisible()))await trigger.press("Enter");
   await input.fill(String(value));await input.press("Enter");
   assert.equal(await readout.textContent(),value+" mV/div");
   assert.equal(await focused(trigger),true);
 }
 const scaled=await wave.getAttribute("points");
 assert.notEqual(scaled,original);
 await trigger.click();await input.fill("75");await input.press("Escape");
 assert.equal(await focused(trigger),true);
 assert.equal(await readout.textContent(),"40 mV/div");
 assert.equal(await wave.getAttribute("points"),scaled);
 await trigger.click();await input.fill("75");
 const next=page.getByRole("button",{name:"Next track"});await next.click();
 assert.equal(await focused(next),true);
 assert.equal(await input.isVisible(),false);
 await trigger.click();assert.equal(await input.inputValue(),"40");
 await input.press("Tab");await page.keyboard.press("Tab");await page.keyboard.press("Tab");
 assert.equal(await focused(next),true);
 await page.setViewportSize({width:220,height:230});
 const geometry=await page.getByRole("dialog").boundingBox();
 assert.ok(geometry.x>=0 && geometry.x+geometry.width<=220);
 assert.ok(geometry.height<=112);
 assert.deepEqual(errors,[]);
 console.log("PASS track-settings | open focus / four invalid drafts / 1–100 bounds / Enter commit / waveform rescale / Escape and outside focus / Tab leaves / 220px panel bounds");
} finally {await browser.close();await rm(temp,{recursive:true,force:true});}
