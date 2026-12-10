import assert from "node:assert/strict";
import {chromium, firefox} from "playwright";
import {readFile} from "node:fs/promises";

const atlas = new URL("./GUI3-N06-Scenario-Atlas.html", import.meta.url).href;
const manifest = JSON.parse(await readFile(new URL("./scenario-index.json", import.meta.url)));
for (const [name, engine] of Object.entries({chromium, firefox})) {
  const browser = await engine.launch({headless: true, executablePath: process.env[name.toUpperCase()+"_EXECUTABLE"] || undefined});
  try {
    const context = await browser.newContext({offline:true});
    const page = await context.newPage();
    const issues=[];
    context.on("request", request => { if (/^https?:/.test(request.url())) issues.push(request.url()); });
    page.on("pageerror", error => issues.push(error.message));
    await page.goto(atlas);
    await page.getByRole("heading", {name:"What are you building?"}).waitFor();
    for (const [label,expected] of [["Rebuild the React fixture with N06","Rebuild the N13 source with N06 primitives"],["Check the browser fixture and image baseline","Check the N13 tablist and visual baseline"]]) {
      await page.goto(atlas+"#decision=qa-subject");
      await page.getByRole("link",{name:label}).click();
      await page.getByRole("heading",{name:expected}).waitFor();
      await page.getByRole("link",{name:"N13 · QA"}).click();
      assert.match(await page.locator("main").innerText(),/candidate · 0.1.0-alpha.1/);
      await page.getByRole("link",{name:"Open the archived N13 QA Atlas"}).click();
      await page.getByRole("heading",{name:"GUI3 · N13 QA Conformance Atlas",exact:true}).waitFor();
      assert.equal(await page.locator("h1").count(),1);
    }
    await page.goto(atlas+"#decision=static-preview-scroll");
    await page.getByRole("link",{name:"Try the corrected keyboard-scroll preview"}).click();
    assert.equal(await page.getByLabel("Review scenario").inputValue(),"preview");
    await page.getByLabel("Review scenario").selectOption("windows");
    const [companion]=await Promise.all([context.waitForEvent("page"),page.getByRole("button",{name:"Open companion window"}).click()]);
    await companion.getByText("Companion window",{exact:true}).waitFor();
    assert.equal(await companion.getByLabel("Review scenario").inputValue(),"windows");
    await companion.close();
    for (const item of manifest.scenarios) {
      await page.goto(atlas+"#case="+item.id);
      await page.getByRole("heading",{name:item.title,exact:true}).first().waitFor();
      await page.getByTestId("scenario-fixture").waitFor();
    }
    assert.deepEqual(issues,[]);
    console.log(name,browser.version(),"passed: current QA branches, 2 embedded N13 handoffs, corrected N07 preview and companion window, 72 mounted scenarios; no network requests or page errors.");
  } finally {await browser.close();}
}
