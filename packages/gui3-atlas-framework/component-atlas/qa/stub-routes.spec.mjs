// A2 · Stub routes in each engine, offline: every route renders, id 0 resolves, reload, Back and
// Forward restore the route, unknown ids show not-found, with 0 external requests and 0 page errors.
import { expect, guard, open, shown, test } from "./harness.mjs";
import { records } from "../shell/stub-registry.mjs";
import { formatRoute, idKey } from "../shell/router.mjs";

test("every stub route renders its component and state offline", async ({ page }) => {
  const watch = await guard(page);
  for (const record of records) {
    for (const state of record.states) {
      await open(page, "?registry=stub", formatRoute({ component: record.id, state: state.id }));
      await expect(shown(page)).toHaveAttribute("data-component", idKey(record.id));
      await expect(shown(page)).toHaveAttribute("data-state", idKey(state.id));
    }
  }
  expect(watch.external).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test("id 0 survives reload, Back and Forward", async ({ page }) => {
  const watch = await guard(page);
  await open(page, "?registry=stub", "#component=0&state=0");
  await expect(shown(page)).toHaveAttribute("data-component", "0");
  await page.getByRole("link", { name: "second" }).click();
  await expect(shown(page)).toHaveAttribute("data-state", "second");
  await page.getByRole("link", { name: "Beta Stub" }).click();
  await expect(shown(page)).toHaveAttribute("data-component", "beta-stub");
  await page.goBack();
  await expect(shown(page)).toHaveAttribute("data-component", "0");
  await expect(shown(page)).toHaveAttribute("data-state", "second");
  await page.reload();
  await page.locator("html[data-atlas-ready='true']").waitFor();
  await expect(shown(page)).toHaveAttribute("data-component", "0");
  await expect(shown(page)).toHaveAttribute("data-state", "second");
  await page.goBack();
  await expect(shown(page)).toHaveAttribute("data-state", "0");
  await page.goForward();
  await expect(shown(page)).toHaveAttribute("data-state", "second");
  await page.goForward();
  await expect(shown(page)).toHaveAttribute("data-component", "beta-stub");
  expect(watch.external).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test("unknown ids show not-found and the page stays usable", async ({ page }) => {
  const watch = await guard(page);
  await open(page, "?registry=stub", "#component=missing&state=ready");
  await expect(page.locator("[data-status='not-found'] [role='alert']")).toContainText("missing");
  await open(page, "?registry=stub", "#component=alpha-stub&state=missing");
  await expect(page.locator("[data-status='not-found'] [role='alert']")).toContainText("Alpha Stub");
  await page.getByRole("link", { name: "Alpha Stub" }).click();
  await expect(shown(page)).toHaveAttribute("data-state", "ready");
  await open(page, "?registry=stub", "#container=codeoss.primary-sidebar");
  await expect(page.locator("[data-status='container']")).toBeVisible();
  expect(watch.external).toEqual([]);
  expect(watch.errors).toEqual([]);
});
