import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
const req = createRequire(import.meta.url);
const playwright = req(process.env.PLAYWRIGHT_MODULE || "playwright");
const engine = process.env.ATLAS_BROWSER || process.argv[2] || "chromium";
const axePath =
  process.env.ATLAS_AXE_MODULE || req.resolve("axe-core/axe.min.js");
const reportDir = resolve(
  process.env.ATLAS_EVIDENCE_DIR || "assets/container-catalog-qa",
);
const fixture = pathToFileURL(
  resolve(process.env.ATLAS_DEMO_FILE || "dist/gui3-atlas-framework.html"),
).href;
const browser = await playwright[engine].launch({
  headless: true,
  ...(process.env.ATLAS_BROWSER_PATH
    ? { executablePath: process.env.ATLAS_BROWSER_PATH }
    : {}),
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  offline: true,
  deviceScaleFactor: 1,
});
const page = await context.newPage();
page.setDefaultTimeout(5500);
const errors = [],
  network = new Set(),
  checks = [],
  screens = [],
  accessibility = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("request", (req) => {
  if (/^https?:/.test(req.url())) network.add(req.url());
});
async function shot(name, region, caption) {
  if (engine === "chromium") {
    await region.screenshot({
      path: join(reportDir, name + ".png"),
      animations: "disabled",
    });
    screens.push({ file: name + ".png", caption });
  }
}
async function eq(locator, value) {
  await locator.filter({ hasText: value }).waitFor();
}
async function route(hash) {
  await page.goto(fixture + hash);
  const params = new URLSearchParams(hash.slice(1));
  const id = params.get("container");
  await page
    .locator(
      id
        ? '#cw-main[data-entry="' + id + '"]'
        : '#cw-main[data-view="' +
            (params.get("view") === "benchmark" ? "benchmark" : "directory") +
            '"]',
    )
    .waitFor();
}
function button(name) {
  return page.getByRole("button", { name, exact: true });
}
const preview = page.getByRole("region", { name: "Container preview" });
const main = page.locator("#cw-main");
async function check(label, action) {
  try {
    await action();
    checks.push({ label, status: "PASS" });
  } catch (e) {
    checks.push({ label, status: "FAIL", detail: e.message });
    throw Error(label + " · " + e.message);
  }
}
async function scan(label) {
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async () => {
    const r = await window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
      },
    });
    return r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      targets: v.nodes.slice(0, 3).map((n) => n.target),
    }));
  });
  accessibility.push({ label, violations: result });
  assert.equal(
    result.filter((v) => ["serious", "critical"].includes(v.impact)).length,
    0,
    label + " serious/critical: " + JSON.stringify(result),
  );
}
let failure;
try {
  await mkdir(reportDir, { recursive: true });
  await check("Directory, filtering and Code-OSS inventory", async () => {
    await route("");
    await eq(main, "UI/UX container catalog");
    assert.equal(await page.locator("[data-catalog-id]").count(), 213);
    await shot(
      "titlebar-controls",
      page.locator(".cw-titlebar"),
      "Workbench title bar with Quick Open, explorer toggle and theme selector",
    );
    await shot(
      "statusbar-controls",
      page.locator(".cw-status"),
      "Workbench status bar with current view and catalog totals",
    );
    await shot(
      "container-directory",
      main,
      "Directory with Code-OSS, engineering and ArtCraft entries",
    );
    await scan("Container directory");
    await page
      .getByRole("navigation", { name: "Collections", exact: true })
      .getByRole("link", { name: /Code-OSS/ })
      .click();
    await eq(main, "41 of 41 containers");
    assert.equal(await page.locator("[data-catalog-id]").count(), 41);
    await page
      .getByRole("searchbox", { name: "Filter containers" })
      .fill("status bar");
    await eq(main, "1 of 41 containers");
    assert.equal(await page.locator("[data-catalog-id]").count(), 1);
    await page.locator("[data-catalog-id]").click();
    await eq(main, "Status Bar");
  });
  await check(
    "Status bar specimen, state selection and status actions",
    async () => {
      await page.getByLabel("Specimen state").selectOption("warning");
      await page
        .locator('[data-container="codeoss.status-bar"][data-state="warning"]')
        .waitFor();
      await button("Inspect workbench status").click();
      await eq(page.getByRole("dialog"), "codeoss.status-bar");
      await page.keyboard.press("Escape");
      assert.equal(
        await button("Inspect workbench status").evaluate(
          (el) => el === document.activeElement,
        ),
        true,
      );
      await button("Atlas status").click();
      await shot(
        "status-action",
        page.getByRole("dialog"),
        "Status-bar action showing the selection, coverage and iterator history",
      );
      await scan("Status actions");
      await page.getByRole("link", { name: "Open Problems panel" }).click();
      await eq(main, "Problems panel & source location");
    },
  );
  await check(
    "Title-bar Quick Open, keyboard selection, and focus return",
    async () => {
      await route("#container=codeoss.title-bar");
      await button("Try Quick Open").click();
      await page.keyboard.press("Escape");
      assert.equal(
        await button("Try Quick Open").evaluate(
          (el) => el === document.activeElement,
        ),
        true,
      );
      await page.getByRole("button", { name: /^Quick Open/ }).focus();
      await page.keyboard.press("Control+p");
      const input = page.getByRole("combobox", {
        name: "Search containers and benchmark views",
      });
      await input.fill("sequence lanes");
      await shot(
        "quick-open",
        page.getByRole("dialog"),
        "Title-bar Quick Open filtered to the sequence lab",
      );
      await scan("Quick Open");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await eq(main, "Sequence lanes & step inspector");
    },
  );
  await check("Message stepping, keyboard back and reset", async () => {
    await button("Next step").click();
    await eq(preview, "Step 2 / 6");
    await page.getByLabel("Message sequence").focus();
    await page.keyboard.press("ArrowRight");
    await eq(preview, "Step 3 / 6");
    await page.keyboard.press("Home");
    await eq(preview, "Step 1 / 6");
    await page.getByRole("button", { name: /5\. Report ready/ }).click();
    await eq(preview, "Step 5 / 6");
    await shot(
      "sequence-portion",
      preview,
      "Sequence lanes and event inspector at step five",
    );
  });
  await check("54 linked reference views and L17 mapping", async () => {
    await route("#view=benchmark");
    assert.equal(await page.locator("[data-view-id]").count(), 54);
    await page.getByLabel("Benchmark section").selectOption("Sequences");
    await eq(main, "17 of 54 reference views");
    assert.equal(await page.locator("[data-view-id]").count(), 17);
    await page.getByLabel("Benchmark section").selectOption("");
    await page
      .getByRole("searchbox", { name: "Find a benchmark view" })
      .fill("L17");
    await eq(main, "1 of 54 reference views");
    assert.equal(await page.locator("[data-view-id]").count(), 1);
    await shot(
      "chip-gw-l17",
      main,
      "Benchmark lookup showing L17 and its linked GUI3 canvas",
    );
    await page.locator("[data-view-id]").click();
    await eq(main, "Topology canvas & node inspector");
  });
  await check("Topology selection and independent pin", async () => {
    await page
      .locator(".cw-map")
      .getByRole("button", { name: "Remote clients" })
      .click();
    await button("Pin node").click();
    await page
      .locator(".cw-inline")
      .getByRole("button", { name: "Gateway" })
      .click();
    await eq(preview, "Gateway · Request router");
    await eq(preview, "Remote clients · Client → Gateway");
    await shot(
      "topology-inspector",
      preview,
      "Selected gateway with an independently pinned client",
    );
    await scan("Topology lab");
  });
  await check("Capacity, deferral and draining", async () => {
    await route("#container=gui3.simulator-console");
    await page.getByLabel("Queue capacity").selectOption("2");
    await button("Run batch").click();
    await eq(preview, "2 of 2 occupied · 2 deferred");
    await button("Drain queue").click();
    await eq(preview, "0 of 2 occupied");
    await eq(preview, "Drained 2 slots");
  });
  await check(
    "Routing table filtering, sorting and empty results",
    async () => {
      await route("#container=gui3.routing-matrix");
      await page.getByLabel("Filter routes").fill("Trace");
      assert.equal(await preview.locator("tbody tr").count(), 2);
      await preview.getByRole("button", { name: /Endpoint/ }).click();
      await button("trace.index").click();
      await eq(preview, "trace.index · Trace store → Inspector");
      await page.getByLabel("Filter routes").fill("missing-id");
      await eq(preview, "No matching routes");
    },
  );
  await check("Source folders, files and line selection", async () => {
    await route("#container=gui3.source-browser");
    await button("Capture").click();
    await button("decode.ts").click();
    await preview.getByRole("button", { name: /^Line 3,/ }).click();
    await eq(preview, "decode.ts · line 3");
  });
  await check("Decision result follows both inputs", async () => {
    await route("#container=gui3.decision-inspector");
    await page.getByLabel("Task lifetime").selectOption("Long-running");
    await page.getByLabel("Data volume").selectOption("Streaming");
    await eq(preview, "Streaming worker");
    await page.getByLabel("Data volume").selectOption("Small");
    await eq(preview, "Background job");
  });
  await check("Nested activity restores each workspace selection", async () => {
    await route("#container=gui3.nested-activity");
    await page.getByRole("tab", { name: "Signals" }).focus();
    await page.keyboard.press("ArrowRight");
    await eq(page.getByRole("tabpanel"), "Capture / Markers");
    await button("Design").click();
    await page.getByRole("tab", { name: "Assets" }).click();
    await button("Capture").click();
    await eq(page.getByRole("tabpanel"), "Capture / Markers");
  });
  await check("Problems filter and source navigation", async () => {
    await route("#container=gui3.problems-panel");
    await page.getByLabel("Severity").selectOption("Error");
    await preview
      .getByRole("button", { name: /Clock period is missing/ })
      .click();
    await eq(preview, "clock.ts:3");
    await eq(preview, "return index * period;");
  });
  await check(
    "ArtCraft layer visibility, reorder, canvas and undo",
    async () => {
      await route("#container=artcraft.layer-stack");
      const canvas = preview.locator("canvas");
      const before = await canvas.evaluate((c) => c.toDataURL());
      await button("Hide Probe contacts").click();
      assert.notEqual(await canvas.evaluate((c) => c.toDataURL()), before);
      await button("Move up").click();
      await eq(preview, "Silicon die · 3 of 3");
      await button("Undo").click();
      await eq(preview, "Silicon die · 2 of 3");
      await button("Undo").click();
      assert.equal(await canvas.evaluate((c) => c.toDataURL()), before);
      await shot(
        "artcraft-layers",
        preview,
        "ArtCraft-inspired composition with its layer stack and order controls",
      );
    },
  );
  await check("Framing presets, pan, save and recall", async () => {
    await route("#container=artcraft.shot-framer");
    await button("Close-up").click();
    const pan = page.getByRole("slider");
    await pan.focus();
    await pan.press("ArrowRight");
    await button("Save shot").click();
    await button("Wide").click();
    await button("Recall shot").click();
    assert.equal(await button("Close-up").getAttribute("aria-pressed"), "true");
    await eq(preview, "Close-up · pan 5");
  });
  await check("Element inspection, contract and browser history", async () => {
    await route("#container=codeoss.activity-bar");
    const part = page.locator(".specimen-frame [data-inspect]").first();
    await part.focus();
    await part.press("Enter");
    await button("Unpin").waitFor();
    await page
      .getByRole("link", { name: "Interaction contract", exact: true })
      .click();
    await eq(main, "Implementation");
    await page.goBack();
    await preview.waitFor();
  });
  await check("Theme persistence and constrained layout", async () => {
    await page.getByLabel("Color theme").selectOption("dark");
    await page.reload();
    await preview.waitFor();
    assert.equal(
      await page.locator("html").getAttribute("data-gui3-theme"),
      "dark",
    );
    await page.getByLabel("Color theme").selectOption("hc-dark");
    await page.setViewportSize({ width: 390, height: 844 });
    await route("#container=gui3.topology-canvas");
    await preview.waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const a = await preview.boundingBox(),
      b = await page
        .getByRole("complementary", { name: "Interaction inspector" })
        .boundingBox();
    assert.ok(b.y >= a.y + a.height - 1);
    await shot(
      "narrow-high-contrast",
      main,
      "Narrow high-contrast layout with the inspector below the canvas",
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByLabel("Color theme").selectOption("light");
  });
  await check(
    "Previously released cases, static states and return to directory",
    async () => {
      for (const [id, state] of [
        ["register-draft", "applied"],
        ["dialog-return", "ready"],
        ["track-settings", "committed"],
      ]) {
        await page.goto(fixture + "#case=" + id + "&state=" + state);
        await page.locator(".g3af-frame").waitFor();
        assert.ok(page.url().includes("#case=" + id));
      }
      await page.getByRole("link", { name: /Container catalog/ }).click();
      await eq(main, "UI/UX container catalog");
      assert.equal(await page.locator("[data-catalog-id]").count(), 213);
      await page.goto(new URL("atlas-casebook/index.html", fixture).href);
      assert.equal(
        (await page.locator('a[href^="./pages/"],a[href^="pages/"]').count()) >=
          11,
        true,
      );
    },
  );
  await check("Clean browser console and offline resource use", async () => {
    assert.deepEqual(errors, []);
    assert.equal(network.size, 0);
  });
} catch (error) {
  failure = String(error.stack || error);
}
const report = {
  engine,
  version: browser.version(),
  suite: "GUI3 container workbench",
  scope: "Offline UI workflows and representative portion screenshots",
  passed: checks.filter((c) => c.status === "PASS").length,
  checks,
  accessibility,
  screens,
  errors,
  network: [...network],
};
await writeFile(
  join(reportDir, engine + ".json"),
  JSON.stringify(report, null, 2) + "\n",
);
await browser.close();
if (failure) {
  console.error(failure);
  process.exitCode = 1;
} else console.log(engine + ": " + report.passed + " workflows passed.");
