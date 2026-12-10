// Browser verification for A15-SHELL and A15-FOCUS against a built Atlas shell HTML fixture.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium, firefox } = require(process.env.PLAYWRIGHT_MODULE || "playwright-core");
const targetHtml = resolve(process.argv[2] || "atlas-0015-shell-fixture.html");
const targetUrl = pathToFileURL(targetHtml).href;

for (const [name, engine, executablePath] of [
  ["chromium", chromium, process.env.CHROMIUM_BIN],
  ...(process.env.FIREFOX_BIN ? [["firefox", firefox, process.env.FIREFOX_BIN]] : []),
]) {
  const browser = await engine.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    ...(name === "chromium" ? { args: ["--no-sandbox"] } : {}),
  });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, offline: true });
    const page = await context.newPage();
    await page.goto(targetUrl + "#case=register-draft&state=pending");
    await page.getByRole("heading", { name: "Preserved draft", level: 1 }).waitFor();

    // Verify regular rail (48/48/24 px) and compact rail (36/28/16 px) in both themes
    for (const theme of ["light", "dark"]) {
      await page.getByRole("combobox", { name: "Color theme" }).selectOption(theme);
      assert.equal(await page.locator(".gui3-root").getAttribute("data-gui3-theme"), theme);
      await page.getByRole("combobox", { name: "Activity rail" }).selectOption("regular");
      assert.equal(Math.round((await page.locator(".gui3-nested-primary").boundingBox()).width), 48);
      await page.getByRole("combobox", { name: "Activity rail" }).selectOption("compact");
      assert.equal(Math.round((await page.locator(".gui3-nested-primary").boundingBox()).width), 36);
      await page.getByRole("combobox", { name: "Activity rail" }).selectOption("regular");
    }

    // Verify roving keys, per-group child choice retention, and overflow chooser Escape focus return
    const conventionsBtn = page.locator('[data-primary-id="conventions"]');
    await conventionsBtn.focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-primary-id")), "review");
    await page.keyboard.press("ArrowUp");
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("data-primary-id")), "conventions");

    await page.locator('[data-child-id="cases"]').click();
    await page.locator('[data-primary-id="review"]').click();
    await page.locator('[data-primary-id="conventions"]').click();
    assert.equal(await page.locator('[data-child-id="cases"]').getAttribute("aria-pressed"), "true");

    const chooserBtn = page.getByRole("button", { name: "Choose Conventions view" });
    await chooserBtn.click();
    await page.getByRole("dialog", { name: "Conventions view chooser" }).waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await chooserBtn.evaluate((el) => el === document.activeElement), true);

    // Verify parent layout change preserves mounted child specimen draft
    await page.locator('[data-part="draft-byte"]').fill("C4");
    await page.getByRole("combobox", { name: "Workspace layout" }).selectOption("stacked");
    assert.equal(await page.locator('[data-part="draft-byte"]').inputValue(), "C4");
    await page.getByRole("combobox", { name: "Workspace layout" }).selectOption("beside-then-after");
    assert.equal(await page.locator('[data-part="draft-byte"]').inputValue(), "C4");

    // Verify 1440, 960, and 320 px widths, narrow reading order, and Find -> Escape focus return
    for (const width of [1440, 960, 320]) {
      await page.setViewportSize({ width, height: 860 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      assert.equal(overflow, true, `Overflow detected at ${width}px`);
    }
    const order = await page.evaluate(() => {
      const ed = document.querySelector('[data-slot="editor"]').getBoundingClientRect();
      const ins = document.querySelector('[data-slot="inspector"]').getBoundingClientRect();
      return ins.top >= ed.bottom - 1;
    });
    assert.equal(order, true, "Inspector must follow Editor vertically at 320px");

    const findBtn = page.getByRole("button", { name: "Find state", exact: true });
    await findBtn.click();
    await page.getByRole("searchbox").waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await findBtn.evaluate((el) => el === document.activeElement), true);
    console.log(`PASS ${name} ${browser.version()} A15-SHELL + A15-FOCUS`);
    await context.close();
  } finally {
    await browser.close();
  }
}
