// v0.7.0 · Interactive DOM journeys across the 16 Component Atlas specimens (50 #component=<id>&state=<id>
// routes) and the actionable Title Bar and Status Bar, in real headless browsers.
//   node --test packages/gui3-atlas-framework/tests/interactive-dom-journeys.test.mjs
// Engines: GUI3_ENGINES=chromium,firefox (default: every installed Playwright engine of the two).
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { BARS, BAR_COMMANDS, STATUS_BAR, TITLE_BAR, barViolations, createBarCommandRouter, matchKeybinding, statusText } from "../src/bars/index.mjs";
import { JOURNEY_IDS, runJourneys } from "../component-atlas/qa/journeys.mjs";
import { startAtlasServer } from "../component-atlas/qa/server.mjs";
import { records } from "../component-atlas/shell/registry.mjs";

const require = createRequire(import.meta.url);
const playwright = (() => { for (const name of ["playwright", "@playwright/test"]) { try { return require(name); } catch { /* next */ } } return null; })();

test("the bars hold 35 px and 22 px with routed, named commands", () => {
  assert.equal(TITLE_BAR.height, 35);
  assert.equal(STATUS_BAR.height, 22);
  assert.deepEqual(barViolations(), []);
  const ran = [];
  const router = createBarCommandRouter({ handlers: Object.fromEntries(BAR_COMMANDS.map(c => [c.id, ctx => ran.push([c.id, ctx.source])])) });
  for (const bar of BARS) for (const item of bar.items) assert.equal(router.execute(item.command, { source: `${bar.id}:${item.id}` }), true);
  assert.equal(ran.length, TITLE_BAR.items.length + STATUS_BAR.items.length);
  assert.equal(router.execute("workbench.action.unknown"), false);
  assert.throws(() => router.register("nope", () => {}), /unknown bar command/);
  assert.equal(matchKeybinding({ key: "P", ctrlKey: true, shiftKey: true }), "workbench.action.showCommands");
  assert.equal(matchKeybinding({ key: "0", ctrlKey: true }), "atlas.selectFirstEntity");
  assert.equal(matchKeybinding({ key: "p", ctrlKey: true }), null);
  const selection = STATUS_BAR.items.find(item => item.id === "selection");
  assert.equal(statusText(selection, { selection: 0 }), "Selected 0");
  assert.equal(statusText(selection, { selection: null }), "No selection");
  assert.equal(records.length, 16);
  assert.equal(records.reduce((n, r) => n + r.states.length, 0), 50);
});

const wanted = (process.env.GUI3_ENGINES ?? "chromium,firefox").split(",").map(s => s.trim()).filter(Boolean);
for (const engineName of wanted) {
  test(`${engineName}: the five DOM journeys pass with 0 external requests`, async t => {
    if (!playwright) return t.skip("playwright is not installed");
    let browser;
    try { browser = await playwright[engineName].launch(); } catch (error) {
      if (process.env.GUI3_REQUIRE_ENGINES === "1") throw error;
      return t.skip(`${engineName} is not installed: npx playwright install ${engineName}`);
    }
    const server = await startAtlasServer();
    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const { journeys, external, errors } = await runJourneys(context, server.origin);
      assert.deepEqual(journeys.map(j => j.id), JOURNEY_IDS);
      for (const journey of journeys) {
        assert.equal(journey.status, "PASS", `${journey.id}:\n${journey.failures.join("\n")}`);
        assert.ok(journey.checks >= 10, `${journey.id} ran ${journey.checks} checks`);
      }
      assert.deepEqual(external, []);
      assert.deepEqual(errors, []);
      await context.close();
    } finally {
      await browser.close();
      await server.close();
    }
  });
}
