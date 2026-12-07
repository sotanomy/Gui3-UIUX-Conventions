// GUI3 v0.6.0 · Iteration 0018 Component Atlas · Cone C (Engineering & ArtCraft specimens).
//
// Eight live specimens over public exports of @gui3/tree, @gui3/forms, @gui3/table and @gui3/charts, all composed on
// the shared-host @gui3/containers 0.1.0-alpha.3 (config/package-catalog.json `compatibility`), never the standalone
// alpha.5. Each specimen reuses the deterministic fixture journey that the GOV-COV-001 checker validates.
import { records } from "../../../component-atlas/engineering/records.mjs";
import { fixtureFor } from "../../../component-atlas/engineering/fixtures.mjs";
import { validateNumericDraft } from "../../../component-atlas/engineering/check.mjs";

export const CONE = "gui3-02-engineering-artcraft-and-gov-cov-001-leaf";
export const SHARED_HOST = Object.freeze({ name: "@gui3/containers", version: "0.1.0-alpha.3" });

const TOKENS = {
  tree: ["--vscode-list-activeSelectionBackground", "--vscode-list-inactiveSelectionBackground", "--vscode-tree-indentGuidesStroke", "--vscode-focusBorder"],
  "numeric-field": ["--vscode-input-background", "--vscode-input-border", "--vscode-inputValidation-errorBorder", "--vscode-errorForeground", "--vscode-focusBorder"],
  "hex-address-field": ["--vscode-input-background", "--vscode-input-border", "--vscode-inputValidation-errorBorder", "--vscode-editor-font-family", "--vscode-focusBorder"],
  "array-field": ["--vscode-button-secondaryBackground", "--vscode-button-secondaryForeground", "--vscode-list-hoverBackground", "--vscode-focusBorder"],
  "property-inspector": ["--vscode-sideBar-background", "--vscode-sideBarSectionHeader-background", "--vscode-errorForeground", "--vscode-focusBorder"],
  "data-grid": ["--vscode-editor-background", "--vscode-list-activeSelectionBackground", "--vscode-tree-tableColumnsBorder", "--vscode-focusBorder"],
  "line-chart": ["--vscode-charts-blue", "--vscode-charts-lines", "--vscode-charts-foreground", "--vscode-focusBorder"],
  heatmap: ["--vscode-charts-red", "--vscode-charts-yellow", "--vscode-charts-foreground", "--vscode-focusBorder"],
};
const CODICONS = {
  tree: ["layers", "chevron-right", "chevron-down"], "numeric-field": ["symbol-numeric", "error"],
  "hex-address-field": ["symbol-number", "error"], "array-field": ["add", "trash"],
  "property-inspector": ["settings", "error"], "data-grid": ["table", "arrow-up", "arrow-down"],
  "line-chart": ["graph-line"], heatmap: ["symbol-color"],
};

export const engineeringSpecimens = Object.freeze(records.map(record => Object.freeze({
  id: record.id, title: record.title, cone: "engineering", package: record.package, exportName: record.exportName,
  version: record.version, source: record.source, region: record.region, tsx: record.tsx, host: SHARED_HOST,
  codicons: CODICONS[record.id], tokens: TOKENS[record.id], states: record.states.map(state => ({ ...state })),
})));

export function engineeringSpecimen(id) {
  return engineeringSpecimens.find(item => item.id === id);
}

/** The recorded journey step for a component state (deep copy). */
export function playEngineeringState(componentId, stateId) {
  const fixture = fixtureFor(componentId);
  const step = fixture.steps.find(item => item.state === stateId);
  if (step === undefined) throw new RangeError(`unknown state ${componentId}/${stateId}`);
  return { component: componentId, state: stateId, fixture, step };
}

/**
 * ArtCraft round trip: select layer ID 0 in the layer tree, edit its opacity in the property inspector, keep an
 * invalid draft visible without committing it, commit a valid value, then return to the workbench tree with the
 * same layer still selected and focused. Ids compare with ===, so layer 0 is a real selection.
 */
export function createLayerEditJourney({ layers = [{ id: 10, label: "Characters", parentId: null }, { id: 0, label: "Hero", parentId: 10 }, { id: 11, label: "Crowd", parentId: 10 }], opacity = 100 } = {}) {
  const constraints = { label: "Opacity", min: 0, max: 100, unit: "%", integer: false, required: true };
  const values = new Map(layers.map(layer => [layer.id, opacity]));
  const log = [];
  const j = {
    log, focus: "tree", selectedIds: [], activeId: null, draft: null, error: null,
    get selectedLayer() { return j.selectedIds.length === 1 ? layers.find(layer => layer.id === j.selectedIds[0]) ?? null : null; },
    committed(id) { return values.get(id); },
    selectLayer(id) {
      const layer = layers.find(item => item.id === id);
      if (layer === undefined) throw new RangeError(`no layer ${id}`);
      j.selectedIds = [id]; j.activeId = id; j.draft = null; j.error = null;
      log.push({ type: "select", id, selectedIds: [id] });
      return j;
    },
    openInspector() {
      if (j.selectedLayer === null) throw new Error("select a layer first");
      j.focus = "inspector:opacity";
      return j;
    },
    type(raw) {
      if (j.focus !== "inspector:opacity") return j;
      const result = validateNumericDraft(raw, constraints);
      j.draft = raw;
      j.error = result.ok ? null : result.message;
      log.push({ type: "draftNumber", entityId: j.activeId, raw, valid: result.ok, ...(result.ok ? {} : { error: result.message }) });
      return j;
    },
    commit() {
      if (j.focus !== "inspector:opacity" || j.draft === null) return j;
      const result = validateNumericDraft(j.draft, constraints);
      if (!result.ok) return j; // the invalid draft stays visible; nothing is committed
      values.set(j.activeId, result.value);
      log.push({ type: "commitNumber", entityId: j.activeId, value: result.value, raw: j.draft });
      j.draft = null; j.error = null;
      return j;
    },
    returnToWorkbench() {
      j.focus = "tree";
      log.push({ type: "focus", id: j.activeId });
      return j;
    },
  };
  return j;
}
