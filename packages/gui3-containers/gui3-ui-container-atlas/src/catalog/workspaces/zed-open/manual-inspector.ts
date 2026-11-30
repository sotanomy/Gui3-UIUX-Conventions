import type { ContainerNode } from "../../types";
import { design, element, state } from "./contracts";
export const manualInspector: ContainerNode = {
  id: "open-design.manual-inspector",
  app: "open-design",
  title: "Floating edit inspector",
  group: "Canvas editing",
  pattern: "panel",
  evidence: "documented",
  description:
    "Manual editing starts with a clear canvas. Pinning an element opens its floating inspector. Choosing the empty canvas can open a separate page-styles card.",
  purpose:
    "Distinguish editing one selected element from changing the design of the page.",
  states: [
    state(
      "target",
      "Pinned element",
      "In Edit mode select the sample heading.",
      "An outline marks the selected heading and a floating card names its element.",
      "The page and selected element remain visible together.",
    ),
    state(
      "canvas",
      "Edit mode entered",
      "Enter manual Edit with no element pinned.",
      "The canvas occupies the viewport and no inspector card is shown.",
      "The Edit control is active and the sample remains unobstructed.",
    ),
    state(
      "page",
      "Page styles",
      "Open page styles from empty canvas with no element pinned.",
      "A page-level style card occupies the upper-right corner.",
      "Page controls replace element fields and the heading outline disappears.",
    ),
    state(
      "dirty",
      "Modified draft",
      "Change the pinned element’s draft text.",
      "The field contains proposed text and reset and save actions appear available.",
      "The draft belongs to the same selected heading and can be distinguished from the saved value.",
    ),
  ],
  elements: [
    element(
      "edit-mode",
      "Manual Edit mode",
      "button",
      "Enters element-targeted editing.",
      "Artifact toolbar.",
      "Compact mode control retained above the canvas.",
      "Enable manual selection.",
    ),
    element(
      "target",
      "Element selection",
      "region",
      "Identifies the selected element in the preview.",
      "Over the example heading.",
      "A bounding outline follows the heading.",
      "Select the heading as the edit target.",
    ),
    element(
      "inspector",
      "Element inspector",
      "region",
      "Holds changes for a single selected target.",
      "Floating beside the selected element in the fixture.",
      "Compact card bounded by preview width.",
      "Edit properties supported by the target. Flex and Grid containers expose layout controls, while a link may expose its Href.",
    ),
    element(
      "draft-field",
      "Text draft",
      "textbox",
      "Shows the editable proposed heading.",
      "Inside the target inspector.",
      "Single field with its own current value.",
      "Edit the draft while retaining target identity.",
    ),
    element(
      "page-card",
      "Page styles card",
      "region",
      "Edits document-level styles.",
      "Upper-right of the preview.",
      "Separate card, aligned to the preview edge.",
      "Open the page context when no target is selected.",
    ),
  ],
  contract: {
    placement: "Floating above the artifact viewport.",
    sizing:
      "The element inspector is placed from target and preview bounds. The upstream page card has a top-right fallback.",
    overflow:
      "Keep the selected object and editing controls reachable in the same viewport.",
    keyboard:
      "During on-canvas text editing, Enter commits the text, Shift+Enter inserts a line break, and Escape cancels the text input. Focus after closing the separate inspector is unverified. Atlas Tab and Enter inspect its anatomy.",
    accessibility:
      "Identify whether the editing owner is the page or the selected element. Display the proposed value in text.",
    implementation:
      "ManualEditPanel is conditionally mounted. Editing a selected target sets draft-dirty state, enabling its reset path.",
  },
  tokens: ["edit.selection", "edit.surface", "edit.input"],
  related: ["open-design.artifact-viewer", "open-design.review-comments"],
  sources: [
    { title: "OpenDesign Help · Change a line of text", url: "https://open-design.ai/help/editing/#change-a-line-of-text", note: "Documents on-canvas keyboard behavior. Adjust an element or its layout describes context-dependent inspector fields." },
    design(
      "16821-16847",
      "HtmlViewer manualEditPanelActive",
      "Edit mode alone leaves the inspector hidden. A pinned element or an opened page context mounts the panel. A selected target’s draft change marks it dirty.",
    ),
    design(
      "16865-16888",
      "ManualEditPanel callbacks and placement",
      "The host supplies save, reset and history callbacks. A selected target receives calculated floating placement, while page styles use a top-right card.",
    ),
  ],
};
