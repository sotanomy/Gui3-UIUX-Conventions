import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {chromium, firefox} from "playwright";

const atlas = new URL("./GUI3-N06-Scenario-Atlas.html", import.meta.url);
const matrix = JSON.parse(await readFile(new URL("./src/decisions/package-matrix.json", import.meta.url), "utf8"));
const tree = JSON.parse(await readFile(new URL("./src/decisions/decision-tree.json", import.meta.url), "utf8"));
const container = matrix.nodes.find(node => node.id === "N07");
for (const [name, engine] of Object.entries({chromium, firefox})) {
  const browser = await engine.launch({headless: true,executablePath: process.env[name.toUpperCase()+"_EXECUTABLE"] || undefined});
  try {
    const page = await browser.newPage({offline: true});
    const concerns = [];
    page.on("pageerror", error => concerns.push(error.message));
    page.on("request", request => { if (/^https?:/.test(request.url())) concerns.push(request.url()); });
    const entries = [
      ...container.review.scenarios.map(item => ({from: "#package=N07", target: item})),
      ...tree.results.filter(result => result.containerReview).map(result => ({
        from: "#decision=" + result.id,
        target: container.review.scenarios.find(item => item.id === result.containerReview)
      }))
    ];
    for (const {from, target} of entries) {
      await page.goto(atlas.href + from);
      await page.getByRole("link", {name: target.label, exact: true}).click();
      const selected = page.getByRole("link", {name: target.label, current: "page", exact: true});
      await selected.waitFor();
      assert.equal(await selected.getAttribute("href"), "#" + target.id);
      await page.locator('[data-scenario="' + target.id + '"]').waitFor();
      assert.equal(new URL(page.url()).hash, "#" + target.id);
      await page.goBack();
      assert.equal(new URL(page.url()).hash, from);
    }
    assert.deepEqual(concerns, []);
    console.log(name, browser.version(), entries.length + " direct N07 handoffs and return paths passed offline.");
  } finally {
    await browser.close();
  }
}
