// Task E gate: stable #component=<id>&state=<id> routing over 16 components and 50 states, reload/Back/Forward safe,
// with #container= and #case= routes left to their owners and paired Latest Standard / Dev metadata on every specimen.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { atlasRegistry, ATLAS_TOTALS, createAtlasRouter, resolveAtlasRoute, validateAtlasRegistry, formatRoute } from "../src/router/index.mjs";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const catalog = JSON.parse(readFileSync(repo + "config/package-catalog.json", "utf8"));

// A window with a real history stack: assigning location.hash pushes; back()/forward() move and fire hashchange.
function fakeWindow(initial = "") {
  const listeners = new Set();
  const stack = [initial];
  let at = 0;
  const fire = () => listeners.forEach(fn => fn());
  const win = {
    location: { get hash() { return stack[at]; }, set hash(value) { const h = value.startsWith("#") ? value : "#" + value; stack.splice(at + 1); stack.push(h); at += 1; fire(); } },
    addEventListener: (type, fn) => type === "hashchange" && listeners.add(fn),
    removeEventListener: (type, fn) => type === "hashchange" && listeners.delete(fn),
    history: { back() { if (at > 0) { at -= 1; fire(); } }, forward() { if (at < stack.length - 1) { at += 1; fire(); } } },
    listeners,
  };
  return win;
}

test("16 components and 50 addressable states, valid and unique", () => {
  assert.deepEqual(ATLAS_TOTALS, { components: 16, states: 50 });
  assert.deepEqual(validateAtlasRegistry(), []);
  const routes = atlasRegistry.flatMap(item => item.routes);
  assert.equal(new Set(routes).size, 50);
  for (const item of atlasRegistry) {
    for (const [i, state] of item.states.entries()) {
      const result = resolveAtlasRoute(item.routes[i]);
      assert.equal(result.status, "ok", item.routes[i]);
      assert.equal(result.component.id, item.id);
      assert.equal(result.state.id, state.id);
    }
  }
});

test("every specimen links its selected package version and paired Latest Standard / Dev roots", () => {
  for (const item of atlasRegistry) {
    const entry = catalog.packages.find(p => p.name === item.package);
    assert.equal(item.version, entry.version, `${item.id} uses the selected ${item.package} version`);
    assert.ok(existsSync(repo + item.paired.latestStandard), item.paired.latestStandard);
    assert.ok(existsSync(repo + item.paired.dev), item.paired.dev);
  }
});

test("reload restores the route; Back and Forward re-render the right state", () => {
  const win = fakeWindow("#component=popover&state=open");
  const seen = [];
  const router = createAtlasRouter({ window: win, render: r => seen.push(r.status === "ok" ? `${r.component.id}/${r.state.id}` : r.status) });
  assert.deepEqual(seen, ["popover/open"], "load renders the current hash (a reload behaves the same)");
  router.navigate({ component: "tabs", state: "second-active" });
  router.navigate({ component: "tree", state: "child-selected" });
  win.history.back();
  win.history.back();
  win.history.forward();
  assert.deepEqual(seen, ["popover/open", "tabs/second-active", "tree/child-selected", "tabs/second-active", "popover/open", "tabs/second-active"]);
  const reloaded = [];
  createAtlasRouter({ window: fakeWindow(win.location.hash), render: r => reloaded.push(`${r.component.id}/${r.state.id}`) });
  assert.deepEqual(reloaded, ["tabs/second-active"]);
  router.dispose();
  assert.equal(win.listeners.size, 0);
});

test("#container= and #case= routes stay with their owners; unknown ids are reported, not guessed", () => {
  assert.deepEqual(resolveAtlasRoute("#container=activity-bar").status, "container");
  assert.equal(resolveAtlasRoute("#container=activity-bar").route.container, "activity-bar");
  assert.equal(resolveAtlasRoute("#case=register-draft&state=pending").status, "case");
  assert.deepEqual(resolveAtlasRoute("#component=nope"), { status: "not-found", missing: "component", route: { kind: "component", component: "nope", state: null, theme: "light" } });
  assert.equal(resolveAtlasRoute("#component=tabs&state=nope").missing, "state");
  assert.equal(resolveAtlasRoute("").status, "home");
});

test("a numeric id 0 is a real component and state id", () => {
  const registry = [{ id: 0, states: [{ id: 0 }, { id: "next" }] }];
  assert.equal(formatRoute({ component: 0, state: 0 }), "#component=0&state=0");
  const result = resolveAtlasRoute("#component=0&state=0", registry);
  assert.equal(result.status, "ok");
  assert.equal(result.state.id, 0);
});
