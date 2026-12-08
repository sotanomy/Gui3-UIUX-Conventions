// v0.9.0 · The authentic React Component Atlas: 16 components x 50 `#component=<id>&state=<id>&theme=<id>` routes render REAL
// @gui3/* package DOM inside the .g3af-frame workbench, offline, in Chromium and Firefox (one page per engine).
//   node --test tests/functional/authentic-atlas-specimens.test.mjs      (GUI3_ENGINES=chromium,firefox)
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { startAtlasServer } from "../../packages/gui3-atlas-framework/component-atlas/qa/server.mjs";
import { collectFacts, violations, PLACEHOLDER } from "../../packages/gui3-atlas-framework/component-atlas/qa/specimen-check.mjs";
import { records } from "../../packages/gui3-atlas-framework/component-atlas/shell/registry.mjs";
import { THEMES, formatRoute, idKey } from "../../packages/gui3-atlas-framework/component-atlas/shell/router.mjs";

const require = createRequire(import.meta.url);
const playwright = (() => { try { return require("playwright"); } catch { return null; } })();
const routes = records.flatMap(record => record.states.map(state => ({ record, state })));
const faultDir = fileURLToPath(new URL("../../packages/gui3-atlas-framework/component-atlas/qa/faults/", import.meta.url));
const clone = value => structuredClone(value);

async function launch(engine) {
  const browser = await playwright[engine].launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const external = [];
  const errors = [];
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.protocol === "data:" || url.protocol === "blob:" || url.hostname === "127.0.0.1") return route.continue();
    external.push(url.href);
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", error => errors.push(String(error)));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  return { browser, page, external, errors };
}
const go = async (page, hash) => {
  await page.evaluate(next => { window.location.hash = next; }, hash);
  const { component, state } = Object.fromEntries(new URLSearchParams(hash.slice(1)));
  await page.locator(`section[data-component='${component}'][data-state='${state}']`).waitFor();
  await page.waitForFunction(() => !document.querySelector("[data-replay='pending']"));
};
const tab = (page, name) => page.getByRole("tab", { name });

for (const engine of (process.env.GUI3_ENGINES ?? "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean)) {
  test(`${engine}: 50 routes render real package DOM in the .g3af-frame, offline`, { timeout: 170_000 }, async t => {
    if (!playwright) return t.skip("playwright is not installed");
    let session;
    try { session = await launch(engine); } catch (error) {
      if (process.env.GUI3_REQUIRE_ENGINES === "1") throw error;
      return t.skip(`${engine} is not installed`);
    }
    const { browser, page, external, errors } = session;
    const server = await startAtlasServer();
    try {
      await page.goto(`${server.origin}/shell/index.html`);
      await page.locator("html[data-atlas-ready='true']").waitFor();
      const seen = [];
      for (const [index, { record, state }] of routes.entries()) {
        const theme = THEMES[index % THEMES.length];
        await go(page, formatRoute({ component: record.id, state: state.id, theme }));
        const facts = await collectFacts(page, idKey(record.id), idKey(state.id));
        assert.deepEqual(violations(facts), [], `${record.id}/${state.id} (${theme}): ${JSON.stringify(facts.specimen)} ${JSON.stringify(facts.geometry)}`);
        seen.push(`${record.id}/${state.id}`);
      }
      assert.equal(new Set(seen).size, 50);

      // HexAddressField: the invalid draft keeps aria-invalid across the React TSX tab, a state change and a route change.
      await go(page, formatRoute({ component: "hex-address-field", state: "invalid-draft" }));
      const draft = page.locator("#reg-ctrl");
      const retained = [];
      const step = async () => retained.push({ invalid: await draft.getAttribute("aria-invalid"), value: await draft.inputValue() });
      await step();
      await tab(page, "React TSX").click();
      assert.equal(await page.locator("#reg-ctrl").count(), 0, "React TSX unmounts the specimen");
      await tab(page, "Live preview").click();
      await step();
      await go(page, formatRoute({ component: "hex-address-field", state: "initial" }));
      await step();
      await go(page, formatRoute({ component: "numeric-field", state: "valid" }));
      await go(page, formatRoute({ component: "hex-address-field", state: "initial" }));
      await step();
      assert.deepEqual(retained.map(r => r.invalid), ["true", "true", "true", "true"]);
      assert.ok(retained.every(r => r.value === "0x4G"));
      assert.equal(await page.locator("[data-bar-item=problems]").textContent(), "Draft problems 1");
      await go(page, formatRoute({ component: "hex-address-field", state: "committed" }));
      assert.equal(await page.locator("[data-bar-item=problems]").textContent(), "Draft problems 0");

      // Entity id 0 is a real selection everywhere and reaches the package commands as entityId 0.
      const checkedZero = [];
      for (const record of records) {
        await go(page, formatRoute({ component: record.id, state: record.states.at(-1).id }));
        await page.locator("[data-entity-id='1']").click();
        await page.locator("[data-entity-id='0']").click();
        const entityZero = await page.evaluate(() => ({ status: document.querySelector("[data-bar-item=selection]").textContent,
          ariaSelected: document.querySelector("[data-entity-id='0']").getAttribute("aria-selected"), selection: window.gui3Atlas.barState().selection }));
        checkedZero.push(violations({ ...(await collectFacts(page, idKey(record.id), idKey(record.states.at(-1).id))), entityZero }).filter(rule => rule === "SPEC-ID0-001"));
      }
      assert.deepEqual(checkedZero.flat(), []);
      await go(page, formatRoute({ component: "icon-button", state: "ready" }));
      await page.getByRole("button", { name: "Copy file path" }).click();
      assert.match(await page.locator("[data-part=command-log]").textContent(), /"entityId":0\b/);

      // Deliberate-fault detection: the same checker flags each fault; the live page proves the placeholder list is detected too.
      await go(page, formatRoute({ component: "data-grid", state: "multiselected" }));
      await page.evaluate(() => document.querySelector("[data-part=live-preview]").insertAdjacentHTML("beforeend", '<ul role="listbox"><li role="option">Row 0</li><li role="option">Row 1</li></ul>'));
      const placeholderFacts = await collectFacts(page, "data-grid", "multiselected");
      assert.ok(PLACEHOLDER.test(placeholderFacts.text));
      assert.deepEqual(violations(placeholderFacts), ["SPEC-PLACEHOLDER-001"]);

      assert.deepEqual(external, [], "no request left the local server");
      assert.deepEqual(errors, [], "0 console errors");
    } finally {
      await browser.close();
      await server.close();
    }
  });
}

test("GOV-COV-001 deliberate faults are each detected by the specimen checker", async t => {
  if (!playwright) return t.skip("playwright is not installed");
  const session = await launch("chromium").catch(() => null);
  if (!session) return t.skip("chromium is not installed");
  const server = await startAtlasServer();
  try {
    const { page } = session;
    await page.goto(`${server.origin}/shell/index.html`);
    await page.locator("html[data-atlas-ready='true']").waitFor();
    await go(page, formatRoute({ component: "data-grid", state: "multiselected" }));
    await page.locator("[data-entity-id='0']").click();
    const entityZero = await page.evaluate(() => ({ status: document.querySelector("[data-bar-item=selection]").textContent,
      ariaSelected: document.querySelector("[data-entity-id='0']").getAttribute("aria-selected"), selection: window.gui3Atlas.barState().selection }));
    const baseline = { ...(await collectFacts(page, "data-grid", "multiselected")), entityZero, retention: [{ invalid: "true" }, { invalid: "true" }] };
    assert.deepEqual(violations(baseline), [], "the unfaulted facts pass");
    const files = readdirSync(faultDir).filter(file => file.endsWith(".mjs"));
    assert.ok(files.length >= 5);
    for (const file of files) {
      const fault = await import(pathToFileURL(faultDir + file).href);
      const facts = clone(baseline);
      fault.edit(facts);
      assert.deepEqual(violations(facts), [fault.rule], `${file} must trip exactly ${fault.rule}`);
    }
  } finally {
    await session.browser.close();
    await server.close();
  }
});
