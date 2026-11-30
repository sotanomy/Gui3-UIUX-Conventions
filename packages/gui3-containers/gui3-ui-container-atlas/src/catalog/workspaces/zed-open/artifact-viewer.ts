import type { ContainerNode } from "../../types";
import { design, element, state } from "./contracts";
export const artifactViewer: ContainerNode = {
  id: "open-design.artifact-viewer",
  app: "open-design",
  title: "Live artifact viewer",
  group: "Artifact workspace",
  pattern: "tabs",
  evidence: "documented",
  description:
    "This reconstruction depicts OpenDesign 0.27.3’s specialized LiveArtifactViewer. Live artifacts expose preview, code, data and refresh history. Ordinary HTML files use a separate Preview/Code workflow.",
  purpose:
    "Review the output, then inspect the material that produced it without switching to another project.",
  states: [
    state(
      "preview",
      "Rendered preview",
      "Choose Preview on the live artifact.",
      "The viewport displays the authored Field Notes example.",
      "The sample title and graphic appear inside the artifact body.",
    ),
    state(
      "code",
      "Template code",
      "Choose Code.",
      "The code view exposes Template and Rendered source variants and a source listing.",
      "The nested variant switch is visible only in the code view.",
    ),
    state(
      "data",
      "Data payload",
      "Choose Data.",
      "A structured JSON view replaces the rendered document.",
      "Object keys and example values are visible beneath the same artifact title.",
    ),
    state(
      "history",
      "Refresh history",
      "Choose Refresh history.",
      "Refresh status and a list of sample events occupy the viewer body.",
      "The event list is distinct from both the source and data representations.",
    ),
  ],
  elements: [
    element(
      "mode-tabs",
      "Artifact view switch",
      "tablist",
      "Selects the artifact representation.",
      "Viewer heading.",
      "Single row over the shared body.",
      "Select Preview, Code, Data or Refresh history.",
    ),
    element(
      "preview",
      "Rendered artifact",
      "region",
      "Holds a sandboxed preview upstream.",
      "Below the mode strip.",
      "Bounded document viewport.",
      "Inspect the example’s rendered content.",
    ),
    element(
      "variant",
      "Code variant",
      "group",
      "Selects template or rendered source in the code view.",
      "Above the code listing.",
      "Two inline options.",
      "Change which source representation the panel loads.",
    ),
    element(
      "payload",
      "Data payload",
      "region",
      "Displays the data supplied for this live artifact.",
      "Body of Data view.",
      "Scrollable monospaced listing.",
      "Review a structured data record.",
    ),
    element(
      "events",
      "Refresh history",
      "log",
      "Combines session events and persisted refresh information.",
      "Body of Refresh history.",
      "Status summary above the event sequence.",
      "Read the latest recorded refresh events.",
    ),
  ],
  contract: {
    placement: "File viewer inside a project workspace.",
    sizing:
      "The selected representation uses the shared preview-body rectangle.",
    overflow:
      "Keep long code, payloads and history within their own viewing region.",
    keyboard:
      "In the atlas, Tab focuses visible anatomy and Enter pins it. Native tab keys are outside this example.",
    accessibility:
      "Use visible active-tab styling and identify the active representation by its heading.",
    implementation:
      "LiveArtifactViewer switches between a sandboxed preview, a variant-aware code panel, JSON data and refresh history.",
  },
  tokens: ["artifact.surface", "artifact.activeTab", "code.foreground"],
  related: ["open-design.manual-inspector", "open-design.review-comments"],
  sources: [
    { title: "OpenDesign Help · Projects, files, and versions", url: "https://open-design.ai/help/projects/", note: "Design Files opens ordinary HTML artifacts in Preview or Code. The four modes below belong to the specialized live-artifact component." },
    design(
      "2597-2635",
      "LiveArtifactViewer",
      "Preview is a sandboxed iframe with mode-driven visibility. Other modes render code, data JSON or refresh history.",
    ),
    design(
      "2685-2718",
      "liveArtifactViewerTabs and LiveArtifactCodePanel",
      "The four tabs have distinct mode IDs. Code initially selects the template variant.",
    ),
    design(
      "3046-3056",
      "LiveArtifactRefreshHistoryPanel",
      "Computes status and reverses both the session-event and persisted-event sequences for the history surface.",
    ),
  ],
};
