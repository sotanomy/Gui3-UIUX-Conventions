// Cone B gate: 8 Workbench specimens, 26 addressable states, contract parity, ID 0 safety and Escape focus return.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { workbenchSpecimens, playState, PACKAGE_VERSIONS } from "../src/specimens/workbench/index.mjs";
import { resolveExport } from "../component-atlas/engineering/check.mjs";

const pkg = fileURLToPath(new URL("../", import.meta.url));
const repo = fileURLToPath(new URL("../../../", import.meta.url));
const contract = JSON.parse(readFileSync(pkg + "contracts/01-workbench-contract.json", "utf8"));
const catalog = JSON.parse(readFileSync(repo + "config/package-catalog.json", "utf8"));
const EXPECTED = ["icon-button", "toggle-button", "split-button", "combobox", "tooltip", "popover", "tabs", "command-palette"];

test("the cone ships the eight named Workbench specimens and 26 states", () => {
  assert.deepEqual(workbenchSpecimens.map(s => s.id), EXPECTED);
  assert.deepEqual(workbenchSpecimens.map(s => s.exportName),
    ["IconButton", "ToggleButton", "SplitButton", "Combobox", "Tooltip", "Popover", "Tabs", "CommandPalette"]);
  assert.equal(workbenchSpecimens.reduce((n, s) => n + s.states.length, 0), 26);
});

test("the frozen contract matches the specimens field for field", () => {
  assert.equal(contract.cone, "gui3-01-workbench-specimens-and-contract-leaf");
  assert.deepEqual(contract.totals, { components: 8, states: 26 });
  for (const [i, s] of workbenchSpecimens.entries()) {
    const c = contract.components[i];
    assert.deepEqual([c.id, c.export, c.package, c.version, c.region], [s.id, s.exportName, s.package, s.version, s.region]);
    assert.deepEqual(c.codicons, s.codicons);
    assert.deepEqual(c.geometry, s.geometry);
    assert.deepEqual(c.tokens, s.tokens);
    assert.deepEqual(c.states.map(x => [x.id, x.focusAfter]), s.states.map(x => [x.id, x.focusAfter]));
  }
});

test("every specimen is a public export of the selected package version", () => {
  for (const s of workbenchSpecimens) {
    const entry = catalog.packages.find(p => p.name === s.package);
    assert.ok(entry, s.package);
    assert.equal(entry.version, PACKAGE_VERSIONS[s.package]);
    const found = resolveExport(repo + entry.directory + "/src/index.ts", s.exportName);
    assert.ok(found, `${s.package} publicly exports ${s.exportName}`);
    assert.ok(found.endsWith(s.source), `${s.exportName} is declared in ${s.source}`);
  }
});

test("copyable TSX imports the public export and uses no private path", () => {
  for (const s of workbenchSpecimens) {
    assert.match(s.tsx, new RegExp(`import \\{[^}]*\\b${s.exportName}\\b[^}]*\\} from "${s.package}";`));
    assert.doesNotMatch(s.tsx, /\/src\/|\.\.\//);
  }
});

test("compact Code-OSS geometry, Codicons and --vscode-* tokens only", () => {
  for (const s of workbenchSpecimens) {
    assert.ok(s.codicons.length > 0 && s.codicons.every(name => /^[a-z][a-z0-9-]*$/.test(name)), s.id);
    assert.ok(s.tokens.length >= 4 && s.tokens.every(t => /^--vscode-[A-Za-z0-9.-]+$/.test(t)), s.id);
    assert.ok(s.tokens.includes("--vscode-focusBorder") || s.id === "tooltip", `${s.id} paints focus with --vscode-focusBorder`);
    for (const [key, px] of Object.entries(s.geometry)) assert.ok(Number.isInteger(px) && px >= 2 && px <= 600, `${s.id}.${key}`);
    const control = s.geometry.height ?? s.geometry.tabHeight ?? s.geometry.statusItemHeight ?? s.geometry.triggerSize ?? s.geometry.inputHeight;
    assert.ok(control <= 35, `${s.id} stays compact`);
  }
});

test("every addressable state replays to its recorded focus destination", () => {
  for (const s of workbenchSpecimens) {
    for (const state of s.states) {
      assert.equal(playState(s.id, state.id).focus, state.focusAfter, `${s.id}/${state.id}`);
    }
  }
});

test("ID 0 command and selection safety: entityId 0 and menu item 0 are kept", () => {
  for (const [component, state] of [["icon-button", "ready"], ["toggle-button", "on"], ["combobox", "committed"], ["tooltip", "dismissed"]]) {
    const { commands } = playState(component, state);
    assert.equal(commands.length, 1, `${component}/${state}`);
    assert.ok(Object.hasOwn(commands[0], "entityId") && commands[0].entityId === 0, `${component} keeps entityId 0`);
  }
  const chosen = playState("split-button", "chosen").commands;
  assert.deepEqual(chosen.map(c => c.commandId), ["codeoss.titlebar.run", "codeoss.titlebar.runWithoutDebugging"]);
  assert.equal(chosen[0].entityId, 0);
  assert.equal(playState("icon-button", "disabled").commands.length, 0);
});

test("Escape closes a surface and returns focus to its trigger", () => {
  const popover = playState("popover", "returned");
  assert.equal(popover.focus, "popover-trigger");
  assert.equal(popover.model.open, false);
  assert.equal(popover.model.value, "14", "the edited value is kept");
  const palette = playState("command-palette", "cancelled");
  assert.deepEqual([palette.focus, palette.model.open, palette.model.ran.length], ["palette-invoker", false, 0]);
  const tooltip = playState("tooltip", "dismissed");
  assert.deepEqual([tooltip.focus, tooltip.model.panel], ["status-action", null]);
  const invoked = playState("command-palette", "invoked");
  assert.deepEqual([invoked.focus, invoked.model.ran], ["palette-invoker", ["sidebar"]]);
});

test("the live frame source is copyable TSX over React only", () => {
  const frame = readFileSync(pkg + "src/specimens/workbench/WorkbenchSpecimen.tsx", "utf8");
  assert.match(frame, /export function WorkbenchSpecimen\(/);
  assert.deepEqual([...frame.matchAll(/from "([^"]+)"/g)].map(m => m[1]), ["react"]);
});
