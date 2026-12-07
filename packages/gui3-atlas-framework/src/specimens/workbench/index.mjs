// GUI3 v0.6.0 · Iteration 0018 Component Atlas · Cone B (Workbench specimens).
//
// Eight live VS Code Workbench specimens over public exports of @gui3/primitives 0.1.0-alpha.2 and the standalone
// @gui3/containers 0.1.0-alpha.5. Each specimen carries copyable TSX, compact Code-OSS geometry, its Codicons, the
// `--vscode-*` tokens it paints with, and one deterministic script per addressable state. Scripts drive the behavior
// models in component-atlas/workbench, which mirror the cited package source.
//
// ID 0 safety: every command carries `entityId: 0` and every lookup compares ids with ===, so a numeric 0 is a real
// command target, menu item and selection.
import { records } from "../../../component-atlas/workbench/records.mjs";
import { iconButtonModel, toggleButtonModel } from "../../../component-atlas/workbench/models.mjs";
import {
  splitButtonModel, comboboxModel, tooltipModel, popoverModel, tabsModel, commandPaletteModel,
} from "../../../component-atlas/workbench/models-more.mjs";

export const CONE = "gui3-01-workbench-specimens-and-contract-leaf";
export const PACKAGE_VERSIONS = Object.freeze({ "@gui3/primitives": "0.1.0-alpha.2", "@gui3/containers": "0.1.0-alpha.5" });

const languages = [
  { value: "ts", label: "TypeScript" }, { value: "js", label: "JavaScript" },
  { value: "json", label: "JSON" }, { value: "py", label: "Python" },
];

function paletteCommands(ran) {
  return [
    { id: "workbench.action.toggleSidebarVisibility", label: "View: Toggle Primary Side Bar Visibility", keywords: ["side"], run: () => ran.push("sidebar") },
    { id: "workbench.action.toggleAuxiliaryBar", label: "View: Toggle Secondary Side Bar Visibility", keywords: ["side"], run: () => ran.push("auxiliary") },
    { id: "workbench.action.files.save", label: "File: Save", run: () => ran.push("save") },
    { id: "workbench.action.togglePanel", label: "View: Toggle Panel Visibility", disabled: true, run: () => ran.push("panel") },
  ];
}

// id -> {codicons, geometry (CSS px, compact Code-OSS density), tokens, create(), scripts{stateId: steps}}
// A step is a key name ("Tab", "Enter", " ", "Escape", "ArrowDown", ...) or {type: "text"}.
const META = {
  "icon-button": {
    codicons: ["save"], geometry: { width: 22, height: 22, iconSize: 16, radius: 5 },
    tokens: ["--vscode-icon-foreground", "--vscode-toolbar-hoverBackground", "--vscode-focusBorder", "--vscode-disabledForeground"],
    create: state => iconButtonModel({ label: "Save file", commandId: "codeoss.editor.save", disabled: state === "disabled", entityId: 0 }),
    scripts: { ready: ["Tab", "Enter"], focused: ["Tab"], disabled: ["Tab", "Enter"] },
  },
  "toggle-button": {
    codicons: ["word-wrap"], geometry: { width: 22, height: 22, iconSize: 16, radius: 3 },
    tokens: ["--vscode-inputOption-activeBackground", "--vscode-inputOption-activeBorder", "--vscode-inputOption-activeForeground", "--vscode-focusBorder"],
    create: () => toggleButtonModel({ label: "Word wrap", commandId: "codeoss.view.toggleWordWrap", pressed: false, entityId: 0 }),
    scripts: { off: ["Tab"], on: ["Tab", " "], restored: ["Tab", " ", " "] },
  },
  "split-button": {
    codicons: ["play", "chevron-down"], geometry: { height: 26, primaryMinWidth: 48, triggerWidth: 18, radius: 2 },
    tokens: ["--vscode-button-background", "--vscode-button-foreground", "--vscode-button-hoverBackground", "--vscode-button-separator", "--vscode-menu-background", "--vscode-menu-selectionBackground", "--vscode-focusBorder"],
    create: () => splitButtonModel({
      label: "Run", menuLabel: "Run options", primaryCommandId: "codeoss.titlebar.run",
      items: [{ id: 0, label: "Run active file" }, { id: 1, label: "Run without debugging" }],
      menuCommandIds: { 0: "codeoss.titlebar.runActiveFile", 1: "codeoss.titlebar.runWithoutDebugging" },
    }),
    scripts: { ready: ["Tab", "Enter"], "menu-open": ["Tab", "Enter", "Tab", "ArrowDown"], chosen: ["Tab", "Enter", "Tab", "ArrowDown", "ArrowDown", "Enter"] },
  },
  combobox: {
    codicons: ["chevron-down", "check"], geometry: { height: 26, rowHeight: 22, listMaxHeight: 220, radius: 2 },
    tokens: ["--vscode-input-background", "--vscode-input-foreground", "--vscode-input-border", "--vscode-quickInputList-focusBackground", "--vscode-list-activeSelectionForeground", "--vscode-disabledForeground", "--vscode-focusBorder"],
    create: () => comboboxModel({ options: languages, label: "Select language", commandId: "codeoss.quickpick.accept", entityId: 0 }),
    scripts: { closed: ["Tab"], filtered: ["Tab", { type: "j" }], empty: ["Tab", { type: "zzz" }], committed: ["Tab", { type: "j" }, "ArrowDown", "Enter"] },
  },
  tooltip: {
    codicons: ["warning"], geometry: { statusItemHeight: 22, paddingBlock: 4, paddingInline: 8, maxWidth: 500, radius: 3 },
    tokens: ["--vscode-statusBarItem-hoverBackground", "--vscode-editorHoverWidget-background", "--vscode-editorHoverWidget-foreground", "--vscode-editorHoverWidget-border", "--vscode-widget-shadow"],
    create: () => tooltipModel({ triggerLabel: "Problems", description: "Show the Problems panel", commandId: "codeoss.statusbar.showProblems", entityId: 0 }),
    scripts: { hidden: [], "focused-visible": ["Tab"], dismissed: ["Tab", "Escape", "Enter"] },
  },
  popover: {
    codicons: ["settings-gear"], geometry: { triggerSize: 22, panelWidth: 280, paddingBlock: 8, paddingInline: 12, radius: 4 },
    tokens: ["--vscode-editorWidget-background", "--vscode-editorWidget-border", "--vscode-widget-shadow", "--vscode-input-background", "--vscode-focusBorder"],
    create: () => popoverModel({ triggerLabel: "Editor settings", label: "Editor settings", commandId: "codeoss.editor.fontSize", value: "13" }),
    scripts: { closed: ["Tab"], open: ["Tab", "Enter"], returned: ["Tab", "Enter", { type: "14" }, "Escape"] },
  },
  tabs: {
    codicons: ["file-code", "close"], geometry: { tabHeight: 35, tabMinWidth: 80, closeSize: 16, paddingInline: 10 },
    tokens: ["--vscode-tab-activeBackground", "--vscode-tab-inactiveBackground", "--vscode-tab-activeForeground", "--vscode-tab-inactiveForeground", "--vscode-tab-border", "--vscode-tab-activeBorderTop", "--vscode-focusBorder"],
    create: () => tabsModel({
      label: "Open editors", commandId: "codeoss.editor.activateTab", activation: "manual",
      items: [{ id: "main", label: "main.ts", content: "main" }, { id: "util", label: "util.ts", content: "util" }],
    }),
    scripts: { "first-active": ["Tab"], "second-focused": ["Tab", "ArrowRight"], "second-active": ["Tab", "ArrowRight", "Enter"] },
  },
  "command-palette": {
    codicons: ["search"], geometry: { width: 600, inputHeight: 26, rowHeight: 22, top: 11, radius: 6 },
    tokens: ["--vscode-quickInput-background", "--vscode-quickInput-foreground", "--vscode-quickInputList-focusBackground", "--vscode-pickerGroup-foreground", "--vscode-input-background", "--vscode-widget-shadow", "--vscode-focusBorder"],
    create: () => { const ran = []; const m = commandPaletteModel({ commands: paletteCommands(ran) }); m.ran = ran; return m; },
    scripts: { open: ["Enter"], filtered: ["Enter", { type: "side" }], invoked: ["Enter", { type: "side" }, "Enter"], cancelled: ["Enter", "Escape"] },
  },
};

export function runScript(model, steps) {
  for (const step of steps) {
    if (typeof step === "string") model.press(step);
    else model.type(step.type);
  }
  return model;
}

/** Run one state's script on a fresh model and return a plain snapshot. */
export function playState(componentId, stateId) {
  const meta = META[componentId];
  if (meta === undefined) throw new RangeError(`unknown workbench specimen ${componentId}`);
  const steps = meta.scripts[stateId];
  if (steps === undefined) throw new RangeError(`unknown state ${componentId}/${stateId}`);
  const model = runScript(meta.create(stateId), steps);
  return { component: componentId, state: stateId, focus: model.focus, commands: model.adapter.log.map(entry => ({ ...entry })), model };
}

export const workbenchSpecimens = Object.freeze(records.map(record => {
  const meta = META[record.id];
  return Object.freeze({
    id: record.id, title: record.title, cone: "workbench", package: record.package, exportName: record.exportName,
    version: PACKAGE_VERSIONS[record.package], source: record.source, region: record.region, tsx: record.tsx,
    codicons: meta.codicons, geometry: meta.geometry, tokens: meta.tokens,
    states: record.states.map(state => ({ ...state, script: meta.scripts[state.id] })),
  });
}));

export function workbenchSpecimen(id) {
  return workbenchSpecimens.find(item => item.id === id);
}
