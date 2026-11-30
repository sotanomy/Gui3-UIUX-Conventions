import { Button, Kbd } from "@gui3/primitives";
import type { Scenario } from "./scenarios.js";
import "./inspector.css";

interface Inspection {
  keys: readonly [string, string][];
  api: readonly [string, string][];
}

const inspection: Record<string, Inspection> = {
  preview: {
    keys: [
      ["Enter", "Open the focused preview control."],
      ["Esc", "Close the expanded preview and return to its trigger."],
    ],
    api: [
      ["PreviewModal", "subjectId tracks the editor selection. renderSubject receives the capture ID held by the preview."],
      ["triggerRef", "Connects the preview to its opener so focus can return there."],
    ],
  },
  panes: {
    keys: [
      ["← / →", "Move the focused separator by 8 px."],
      ["Shift + ← / →", "Move the separator by 32 px."],
      ["Home / End", "Move to the available minimum or maximum."],
    ],
    api: [
      ["SplitPane", "primary supplies the explorer. minSecondarySize reserves space for the editor."],
      ["storageKey", "Remembers the committed width. The main and companion windows use distinct keys."],
    ],
  },
  tabs: {
    keys: [
      ["← / →", "Move focus between Summary and Activity."],
      ["Enter / Space", "Select the focused tab or toggle Capture metadata."],
    ],
    api: [
      ["Tabs", "value and onValueChange control the selected tab. Inactive panels stay mounted."],
      ["CollapsibleSection", "defaultOpen expands the metadata section on first render. Collapsing preserves its contents."],
    ],
  },
  commands: {
    keys: [
      ["Ctrl / ⌘ + K", "Open the command palette."],
      ["Enter", "Run the highlighted command."],
      ["Esc", "Dismiss the palette."],
    ],
    api: [
      ["Toolbar", "actions identifies each command by a stable id. onCommand dispatches that id."],
      ["CommandPalette", "Each commands entry supplies a run callback. Both entry points use the same capture action."],
    ],
  },
  layers: {
    keys: [
      ["Enter", "Open the palette from Capture settings."],
      ["Esc", "Dismiss one overlay at a time."],
    ],
    api: [
      ["Drawer", "open and onClose control Capture settings. triggerRef identifies its opening control."],
      ["CommandPalette", "A second triggerRef identifies the button inside the drawer for focus return."],
    ],
  },
  windows: {
    keys: [
      ["Ctrl / ⌘ + K", "Open commands in the focused window."],
      ["Esc", "Return to the trigger in that window."],
    ],
    api: [
      ["Drawer", "The triggerRef belongs to the opening control in the current document."],
      ["SplitPane", "Each window uses its own storageKey for explorer width. Capture selection lives in its workbench."],
    ],
  },
};

const referenceAtlas = "https://ui-container-atlas.duongtu.chatgpt.site";
const specimen: Record<string, [string, string]> = {
  preview: ["codeoss.sticky-hover", "Sticky hover"],
  panes: ["codeoss.primary-sidebar", "Primary sidebar"],
  tabs: ["codeoss.editor-tabs", "Editor tabs"],
  commands: ["codeoss.command-palette", "Command palette"],
  layers: ["codeoss.modal-dialog", "Modal dialog"],
  windows: ["codeoss.workbench", "Workbench"],
};
const latestStandard = "https://drive.google.com/drive/folders/1s97RD0pDoPURMr7JSxC_NrBhMBsBHNbK";
const keyboardReview = "n07-keyboard-review.html#preview";

export function ScenarioDetails({ scenario, onAux }: { scenario: Scenario; onAux: () => void }) {
  const content = inspection[scenario.id];
  const [specimenId, specimenLabel] = specimen[scenario.id];
  const keyboardReviewHref = location.protocol === "file:"
    ? "https://gui3-ux-core-atlas.duongtu.chatgpt.site/" + keyboardReview
    : "./" + keyboardReview;

  return <div className="scenario-details">
    <header className="sd-heading"><h2>{scenario.title}</h2></header>
    <section aria-label="Scenario instructions" className="sd-steps">
      <h3>Try</h3><p>{scenario.action}</p>
      {scenario.id === "windows" && <Button onCommand={onAux}>Open companion window</Button>}
      <h3>Expect</h3><p>{scenario.expected}</p>
    </section>
    <details className="sd-group" open>
      <summary>Keyboard</summary>
      <dl className="sd-key-list">{content.keys.map(([key, description]) =>
        <div key={key}><dt><Kbd>{key}</Kbd></dt><dd>{description}</dd></div>
      )}</dl>
    </details>
    <details className="sd-group">
      <summary>Component API</summary>
      <dl className="sd-api-list">{content.api.map(([name, description]) =>
        <div key={name}><dt><code>{name}</code></dt><dd>{description}</dd></div>
      )}</dl>
    </details>
    <details className="sd-group" open>
      <summary>References</summary>
      <dl className="sd-refs">
        <div><dt>Design specimens</dt><dd><a href={referenceAtlas + "/#container=" + specimenId + "&tab=preview"} target="_blank" rel="noreferrer">UI Container Atlas · {specimenLabel}</a></dd></div>
        <div><dt>Implementation rules</dt><dd><a href={latestStandard} target="_blank" rel="noreferrer">GUI3 Latest Standard</a></dd></div>
        {scenario.id === "preview" && <div><dt>Expanded preview scrolling</dt><dd><a href={keyboardReviewHref} target="_blank" rel="noreferrer">Corrected keyboard review</a></dd></div>}
      </dl>
    </details>
  </div>;
}
