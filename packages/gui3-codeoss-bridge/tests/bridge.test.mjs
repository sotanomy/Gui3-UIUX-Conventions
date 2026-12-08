// @gui3/codeoss-bridge 0.1.0 · N15 contracts that run without a browser (mountReactRoot runs in the Pages workbench test).
import assert from "node:assert/strict";
import test from "node:test";
import * as bridge from "../dist/index.js";

test("DisposableStore disposes in reverse order once and disposes late additions immediately", () => {
  const log = [];
  const store = new bridge.DisposableStore();
  store.add(bridge.toDisposable(() => log.push("a")));
  store.add(bridge.toDisposable(() => log.push("b")));
  store.dispose(); store.dispose();
  assert.deepEqual(log, ["b", "a"]);
  store.add(bridge.toDisposable(() => log.push("late")));
  assert.deepEqual(log, ["b", "a", "late"]);
});

test("paneWidthClass uses the 735/530/320 px pane breakpoints (GUI3-LAW-004)", () => {
  assert.equal(bridge.paneWidthClass(736), "wide");
  assert.equal(bridge.paneWidthClass(735), "medium");
  assert.equal(bridge.paneWidthClass(531), "medium");
  assert.equal(bridge.paneWidthClass(530), "narrow");
  assert.equal(bridge.paneWidthClass(320), "narrow");
  assert.equal(bridge.paneWidthClass(319), "minimum");
});

test("scopeCss prefixes rules, maps :root and recurses into @media, keeping @keyframes intact", () => {
  const out = bridge.scopeCss(":root{--a:1} .x, .y > z{color:red} @media (min-width: 10px){.w{a:b}} @keyframes k{from{opacity:0}to{opacity:1}}");
  assert.match(out, /\.gui3-root \{--a:1\}/);
  assert.match(out, /\.gui3-root \.x, \.gui3-root \.y > z \{color:red\}/);
  assert.match(out, /@media \(min-width: 10px\) \{\.gui3-root \.w \{a:b\}\}/);
  assert.match(out, /@keyframes k \{from\{opacity:0\}to\{opacity:1\}\}/);
});

test("mock host: commands, storage, theme events and context keys", async () => {
  const host = bridge.createMockHost({ theme: "dark" });
  host.registerCommand("gui3.hello", n => n + 1);
  assert.equal(await host.commandService.executeCommand("gui3.hello", 0), 1, "argument 0 survives");
  host.storageService.store("sel", 0, bridge.StorageScope.WORKSPACE);
  assert.equal(host.storageService.get("sel", bridge.StorageScope.WORKSPACE), "0");
  const seen = [];
  const sub = host.themeService.onDidColorThemeChange(t => seen.push(t.type));
  host.setTheme("hcLight"); sub.dispose(); host.setTheme("light");
  assert.deepEqual(seen, ["hcLight"]);
  const key = host.contextKeyService.createKey("gui3.focus", false);
  key.set(true);
  assert.equal(host.contextKeyService.getContextKeyValue("gui3.focus"), true);
});

test("keybinding firewall: owned keys stop at the root, chords pass, gui3.focus follows focus", () => {
  const listeners = {};
  const root = { addEventListener: (t, f) => (listeners[t] = f), removeEventListener: t => delete listeners[t], contains: () => false };
  const host = bridge.createMockHost();
  const firewall = bridge.installKeybindingFirewall(root, host.contextKeyService);
  let stopped = 0;
  const key = (k, mods = {}) => listeners.keydown({ key: k, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, ...mods, stopPropagation: () => stopped++ });
  key("ArrowDown"); key("Escape"); key("p", { ctrlKey: true, shiftKey: true });
  assert.equal(stopped, 2, "ArrowDown and Escape are owned; Ctrl+Shift+P reaches the host");
  assert.equal(bridge.chordOf({ key: "P", ctrlKey: true, shiftKey: true, altKey: false, metaKey: false }), "ctrl+shift+p");
  listeners.focusin();
  assert.equal(host.contextKeyService.getContextKeyValue("gui3.focus"), true);
  listeners.focusout({ relatedTarget: null });
  assert.equal(host.contextKeyService.getContextKeyValue("gui3.focus"), false);
  firewall.dispose();
  assert.equal(listeners.keydown, undefined, "dispose removes the listeners");
});
