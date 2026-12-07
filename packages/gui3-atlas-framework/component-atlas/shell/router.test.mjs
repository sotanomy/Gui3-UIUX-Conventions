import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createRouter, formatRoute, idKey, parseRoute, resolve, validateRegistry } from "./router.mjs";
import { records } from "./stub-registry.mjs";

// A window whose history behaves like a browser's: assigning a new hash pushes an entry,
// Back and Forward move through entries, and every change fires `hashchange`.
function fakeWindow(initialHash = "") {
  const entries = [initialHash];
  let index = 0;
  const listeners = new Set();
  const fire = () => listeners.forEach(listener => listener());
  const normalize = value => (value === "" || value.startsWith("#") ? value : "#" + value);
  return {
    location: {
      get hash() { return entries[index]; },
      set hash(value) {
        const next = normalize(value);
        if (next === entries[index]) return;
        entries.splice(index + 1, entries.length, next);
        index += 1;
        fire();
      },
    },
    history: {
      back() { if (index > 0) { index -= 1; fire(); } },
      forward() { if (index < entries.length - 1) { index += 1; fire(); } },
    },
    addEventListener: (type, listener) => type === "hashchange" && listeners.add(listener),
    removeEventListener: (type, listener) => type === "hashchange" && listeners.delete(listener),
  };
}

function mount(window) {
  const rendered = [];
  const router = createRouter({ window, registry: records, render: result => rendered.push(result) });
  return { router, rendered, last: () => rendered.at(-1) };
}

const shown = result => result.status === "ok" ? [idKey(result.component.id), idKey(result.state.id)] : [result.status, result.missing];

test("the stub registry is valid and includes numeric id 0", () => {
  assert.deepEqual(validateRegistry(records), []);
  assert.equal(records.length, 3);
  assert.ok(records.some(item => item.id === 0), "a component with numeric id 0");
});

test("component id 0 and state id 0 resolve as real ids", () => {
  const hash = formatRoute({ component: 0, state: 0 });
  assert.equal(hash, "#component=0&state=0");
  const result = resolve(records, parseRoute(hash));
  assert.equal(result.status, "ok");
  assert.equal(result.component.id, 0);
  assert.equal(result.state.id, 0);
  // A component route without a state opens the first state, which for id 0 is state 0.
  assert.deepEqual(shown(resolve(records, parseRoute("#component=0"))), ["0", "0"]);
});

test("reload restores the same component and state", () => {
  const window = fakeWindow("");
  const first = mount(window);
  first.router.navigate({ component: "beta-stub", state: "open", theme: "hc-dark" });
  assert.deepEqual(shown(first.last()), ["beta-stub", "open"]);
  first.router.dispose();
  // A reload starts a new router on the same location.
  const reloaded = mount(window);
  assert.deepEqual(shown(reloaded.last()), ["beta-stub", "open"]);
  assert.equal(reloaded.last().route.theme, "hc-dark");
});

test("Back and Forward restore each visited component and state", () => {
  const window = fakeWindow("");
  const { router, last } = mount(window);
  router.navigate({ component: 0, state: 0 });
  router.navigate({ component: "alpha-stub", state: "chosen" });
  router.navigate({ component: 0, state: "second" });
  assert.deepEqual(shown(last()), ["0", "second"]);
  window.history.back();
  assert.deepEqual(shown(last()), ["alpha-stub", "chosen"]);
  window.history.back();
  assert.deepEqual(shown(last()), ["0", "0"]);
  window.history.forward();
  assert.deepEqual(shown(last()), ["alpha-stub", "chosen"]);
  window.history.forward();
  assert.deepEqual(shown(last()), ["0", "second"]);
});

test("unknown component or state shows not-found and the router keeps working", () => {
  const window = fakeWindow("#component=missing&state=ready");
  const { router, last } = mount(window);
  assert.deepEqual(shown(last()), ["not-found", "component"]);
  router.navigate({ component: "alpha-stub", state: "missing" });
  assert.deepEqual(shown(last()), ["not-found", "state"]);
  router.navigate({ component: "alpha-stub", state: "ready" });
  assert.deepEqual(shown(last()), ["alpha-stub", "ready"]);
  // "00", " 0" and "" are not id 0.
  for (const value of ["00", " 0", ""]) {
    assert.equal(resolve(records, parseRoute("#component=" + encodeURIComponent(value))).status, "not-found", JSON.stringify(value));
  }
});

test("#container= and #case= routes stay compatible", () => {
  assert.deepEqual(parseRoute("#container=codeoss.primary-sidebar&tab=preview"), { kind: "container", container: "codeoss.primary-sidebar", theme: "light" });
  assert.deepEqual(parseRoute("#case=register-draft&state=pending"), { kind: "case", case: "register-draft", state: "pending", theme: "light" });
  assert.equal(resolve(records, parseRoute("#container=codeoss.primary-sidebar")).status, "container");
  assert.equal(resolve(records, parseRoute("#case=register-draft")).status, "case");
  assert.equal(resolve(records, parseRoute("")).status, "home");
});

test("theme comes from the route and falls back to light", () => {
  assert.equal(parseRoute("#component=0&theme=dark").theme, "dark");
  assert.equal(parseRoute("#component=0&theme=hc-light").theme, "hc-light");
  assert.equal(parseRoute("#component=0&theme=neon").theme, "light");
  assert.equal(formatRoute({ component: "x", state: "y", theme: "light" }), "#component=x&state=y");
});

test("validateRegistry reports duplicate and empty ids", () => {
  const broken = [
    { id: 0, states: [{ id: "a" }, { id: "a" }] },
    { id: "0", states: [{ id: "b" }] },
    { id: "empty", states: [] },
  ];
  assert.deepEqual(validateRegistry(broken), ["duplicate state 0/a", "duplicate component id 0", "component empty has no states"]);
});

test("shell sources never test ids by truthiness and CSS uses tokens only", async () => {
  const folder = new URL("./", import.meta.url);
  const files = await readdir(folder);
  for (const file of files.filter(name => name.endsWith(".mjs") && !name.endsWith(".test.mjs"))) {
    const source = await readFile(new URL(file, folder), "utf8");
    assert.doesNotMatch(source, /if \(!?\s*(route|params|result)\.(component|state)\s*\)/, file);
    assert.doesNotMatch(source, /\|\|\s*(route|result)\.(component|state)\b/, file);
  }
  const css = await readFile(new URL("shell.css", folder), "utf8");
  const declarations = css.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(declarations, /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i, "no raw colors");
  assert.doesNotMatch(declarations, /\b\d+(\.\d+)?px\b/, "no pixel values");
  for (const name of declarations.matchAll(/var\((--[a-zA-Z0-9-]+)/g)) {
    assert.match(name[1], /^--(gui3|vscode)-/, name[1]);
  }
});
