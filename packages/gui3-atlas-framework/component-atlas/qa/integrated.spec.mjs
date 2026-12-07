// A3 · Every integrated component and state route renders in each engine, offline, and the DataGrid
// route with row 0 selected survives reload, Back and Forward.
// A4 (shell part) · Each route renders at 320, 960 and 1440 CSS px in the four token themes without
// horizontal overflow, with named links and landmarks. axe and live-component Escape focus return
// need React, the package builds and axe-core, which the repository does not vendor offline; the
// QA output records them as blocked rather than approximating them here.
import { expect, guard, open, shown, test } from "./harness.mjs";
import { records } from "../shell/registry.mjs";
import { records as workbench } from "../workbench/records.mjs";
import { records as engineering } from "../engineering/records.mjs";
import { THEMES, THEME_CLASS, formatRoute, idKey, validateRegistry } from "../shell/router.mjs";

const routes = records.flatMap(record => record.states.map(state => ({ record, state })));
const VIEWPORTS = [320, 960, 1440];

test("the integrated registry holds 16 components and 50 states with unique ids", () => {
  expect(validateRegistry(records)).toEqual([]);
  expect([workbench.length, engineering.length]).toEqual([8, 8]);
  expect([workbench, engineering].map(list => list.reduce((n, r) => n + r.states.length, 0))).toEqual([26, 24]);
  expect(routes.length).toBe(50);
});

test("all 16 component routes and 50 state routes render offline", async ({ page }) => {
  const watch = await guard(page);
  const seen = new Set();
  for (const { record, state } of routes) {
    await open(page, "", formatRoute({ component: record.id, state: state.id }));
    await expect(shown(page)).toHaveAttribute("data-component", idKey(record.id));
    await expect(shown(page)).toHaveAttribute("data-state", idKey(state.id));
    await expect(page.locator("#atlas-title")).toHaveText(record.title);
    seen.add(idKey(record.id));
  }
  for (const record of records) {
    await open(page, "", formatRoute({ component: record.id }));
    await expect(shown(page)).toHaveAttribute("data-state", idKey(record.states[0].id));
  }
  expect(seen.size).toBe(16);
  expect(watch.external).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test("the DataGrid route with row 0 selected survives reload, Back and Forward", async ({ page }) => {
  const watch = await guard(page);
  const grid = records.find(record => record.exportName === "DataGrid");
  const selected = grid.states.find(state => state.id === "multiselected");
  const sorted = grid.states.find(state => state.id === "sorted");
  expect(selected.expected).toMatch(/\b0\b/);
  await open(page, "", formatRoute({ component: grid.id, state: selected.id }));
  await expect(shown(page)).toHaveAttribute("data-state", "multiselected");
  await page.reload();
  await page.locator("html[data-atlas-ready='true']").waitFor();
  await expect(shown(page)).toHaveAttribute("data-state", "multiselected");
  await page.locator(".atlas-states").getByRole("link", { name: String(sorted.id), exact: true }).click();
  await expect(shown(page)).toHaveAttribute("data-state", "sorted");
  await page.goBack();
  await expect(shown(page)).toHaveAttribute("data-component", idKey(grid.id));
  await expect(shown(page)).toHaveAttribute("data-state", "multiselected");
  await expect(page.locator(".atlas-details")).toContainText(selected.expected);
  await page.goForward();
  await expect(shown(page)).toHaveAttribute("data-state", "sorted");
  expect(watch.external).toEqual([]);
  expect(watch.errors).toEqual([]);
});

for (const width of VIEWPORTS) {
  test(`every route fits ${width} CSS px in the four token themes`, async ({ page, browserName }, testInfo) => {
    const watch = await guard(page);
    await page.setViewportSize({ width, height: 900 });
    const log = [];
    const colors = new Map();
    for (const theme of THEMES) {
      for (const { record, state } of routes) {
        await open(page, "", formatRoute({ component: record.id, state: state.id, theme }));
        const facts = await page.evaluate(() => ({
          bodyClass: document.body.className,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          colors: `${getComputedStyle(document.body).backgroundColor} on ${getComputedStyle(document.body).color}`,
          unnamedLinks: [...document.querySelectorAll("a")].filter(a => a.textContent.trim() === "").length,
          landmarks: ["main", "nav[aria-labelledby]"].every(selector => document.querySelector(selector)),
          headings: document.querySelectorAll("h1").length,
        }));
        expect(facts.bodyClass).toContain(THEME_CLASS[theme]);
        expect(facts.overflow, `${theme} ${record.id}/${state.id} overflows at ${width}`).toBeLessThanOrEqual(0);
        expect(facts.unnamedLinks).toBe(0);
        expect(facts.landmarks).toBe(true);
        expect(facts.headings).toBe(1);
        colors.set(theme, facts.colors);
        log.push({ engine: browserName, viewport: width, theme, component: idKey(record.id), state: idKey(state.id), selector: state.selector, colors: facts.colors, overflow: facts.overflow });
      }
    }
    // Each theme resolves to its own token colors, so the route really drives the theme. Light and
    // high-contrast light share a white background, so the pair includes the text color.
    expect(new Set(colors.values()).size).toBe(THEMES.length);
    expect(log.length).toBe(THEMES.length * routes.length);
    await testInfo.attach(`cases-${browserName}-${width}.json`, { body: JSON.stringify(log, null, 1), contentType: "application/json" });
    expect(watch.external).toEqual([]);
    expect(watch.errors).toEqual([]);
  });
}
