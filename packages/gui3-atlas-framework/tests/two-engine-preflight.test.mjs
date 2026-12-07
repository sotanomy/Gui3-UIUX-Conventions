// Cone D gate: offline two-engine preflight. Engine availability is recorded, never assumed; every check in an
// available engine must pass and no external HTTP request may leave the page.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runPreflight, tokenContrastReceipt, contrast, pageHtml, routes, THEMES, WIDTHS, ENGINES, RELEASE } from "../qa/03-preflight-harness.mjs";

const repo = fileURLToPath(new URL("../../../", import.meta.url));

test("WCAG contrast math matches known pairs", () => {
  assert.equal(contrast("#000000", "#ffffff"), 21);
  assert.equal(contrast("#ffffff", "#ffffff"), 1);
  assert.equal(contrast("#767676", "#ffffff"), 4.54);
});

test("token contrast passes in all four themes", () => {
  const receipt = tokenContrastReceipt();
  assert.deepEqual(receipt.themes.map(t => t.label), ["GitHub Light Default", "One Dark Pro", "High Contrast Light", "High Contrast Dark"]);
  assert.deepEqual(receipt.failures, []);
  assert.equal(receipt.checks, 24);
});

test("the offline page links all 50 component routes and references no external URL", () => {
  assert.equal(routes().length, 50);
  assert.equal(new Set(routes()).size, 50);
  for (const id of Object.keys(THEMES)) {
    const html = pageHtml(id);
    assert.doesNotMatch(html, /https?:\/\/|src=|<link /, `${id} page is self-contained`);
  }
});

test("two-engine preflight: zero regressions and zero external requests in every available engine", { timeout: 180_000 }, async () => {
  const receipt = await runPreflight();
  assert.deepEqual(receipt.engines.map(e => e.engine), [...ENGINES]);
  for (const engine of receipt.engines) {
    if (!engine.available) { assert.ok(engine.reason, `${engine.engine} records why it is unavailable`); continue; }
    assert.equal(engine.checks.length, Object.keys(THEMES).length * WIDTHS.length, engine.engine);
    assert.equal(engine.externalRequests, 0, engine.engine);
    for (const c of engine.checks) assert.equal(c.layout, c.width >= 720 ? "beside" : "below");
  }
  assert.deepEqual(receipt.regressions, []);
  assert.equal(receipt.pass, true);
});

test("committed receipts match the release and the current contrast results", () => {
  const contrastReceipt = JSON.parse(readFileSync(repo + `receipts/token-contrast-${RELEASE}.json`, "utf8"));
  assert.deepEqual(contrastReceipt, tokenContrastReceipt());
  const engines = JSON.parse(readFileSync(repo + `receipts/playwright-two-engine-${RELEASE}.json`, "utf8"));
  assert.equal(engines.release, RELEASE);
  assert.equal(engines.pass, true);
  assert.equal(engines.externalRequests, 0);
  assert.ok(engines.available.length >= 1, "at least one engine ran when the receipt was recorded");
  assert.deepEqual([...engines.available, ...engines.unavailable].sort(), [...ENGINES].sort());
});
