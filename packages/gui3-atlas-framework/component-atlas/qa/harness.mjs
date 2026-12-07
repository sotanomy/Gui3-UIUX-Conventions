// Shared QA helpers. The specs bind to the Playwright that is running them, so no package install
// or repository-local node_modules is needed.
import { createRequire } from "node:module";

export const { test, expect } = createRequire(process.argv[1])("playwright/test");

// Abort and record every request that leaves the local QA server; record page errors.
export async function guard(page) {
  const external = [];
  const errors = [];
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.protocol === "data:" || url.protocol === "blob:" || url.hostname === "127.0.0.1") return route.continue();
    external.push(url.href);
    return route.abort();
  });
  page.on("pageerror", error => errors.push(String(error)));
  return { external, errors };
}

export async function open(page, query, hash) {
  await page.goto(`/shell/index.html${query}${hash}`);
  await page.locator("html[data-atlas-ready='true']").waitFor();
}

export const shown = page => page.locator("section.atlas-component");
