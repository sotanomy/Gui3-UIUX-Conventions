export type LabDefinition = {
  id: string;
  title: string;
  pattern: string;
  brief: string;
  gesture: string;
  expected: string;
  keys: string;
  parts: string[];
};
export const labDefinitions: LabDefinition[] = [
  {
    id: "gui3.topology-canvas",
    title: "Topology canvas & node inspector",
    pattern: "canvas",
    brief:
      "Follow connections between a client, gateway and two downstream nodes.",
    gesture:
      "Select Remote clients, then follow its connection to the Gateway. Pin a node and inspect another.",
    expected:
      "The selected node and its neighbors update together. A pinned node stays available for comparison.",
    keys: "Tab to a node or a connected node. Enter or Space selects it.",
    parts: [
      "Topology canvas",
      "Node selection",
      "Connection list",
      "Pinned comparison",
    ],
  },
  {
    id: "gui3.sequence-lanes",
    title: "Sequence lanes & step inspector",
    pattern: "timeline",
    brief:
      "Walk a request across four participants and inspect each message in order.",
    gesture: "Step forward, select a message directly, then reset the trace.",
    expected:
      "The active message, participant endpoints and step counter refer to the same event.",
    keys: "Use Left and Right on the sequence surface. Home returns to the first message.",
    parts: [
      "Participant lanes",
      "Message rows",
      "Step controls",
      "Event inspector",
    ],
  },
  {
    id: "gui3.simulator-console",
    title: "Simulator console & event log",
    pattern: "panel",
    brief:
      "Run a bounded sample against a configurable queue and inspect accepted and deferred work.",
    gesture: "Set queue capacity to 2, run 4 requests, then drain the queue.",
    expected:
      "Two requests enter the queue, two are deferred, and draining releases both slots.",
    keys: "Use Tab for capacity, batch size, Run, Drain and Reset.",
    parts: ["Simulation controls", "Capacity meter", "Counters", "Event log"],
  },
  {
    id: "gui3.routing-matrix",
    title: "Routing matrix & row detail",
    pattern: "table",
    brief:
      "Find an endpoint across producer, consumer and transport, then inspect its route.",
    gesture: "Filter to Trace, sort endpoints, then select a row.",
    expected:
      "Only matching routes remain. Row detail names the selected producer and consumer.",
    keys: "Tab to the filter, sort button and focusable endpoint buttons.",
    parts: ["Filter field", "Sortable header", "Route rows", "Row detail"],
  },
  {
    id: "gui3.source-browser",
    title: "Source tree & code viewer",
    pattern: "tree",
    brief:
      "Open a source file beside its directory tree and navigate to a specific line.",
    gesture: "Expand Capture, open decode.ts and select a source line.",
    expected:
      "The filename, highlighted line and line address all follow the selection.",
    keys: "Use Enter or Space on folders, file names and line numbers.",
    parts: ["Folder disclosure", "File tree", "Line gutter", "Code editor"],
  },
  {
    id: "gui3.decision-inspector",
    title: "Decision form & result inspector",
    pattern: "panel",
    brief:
      "Choose a task lifetime and data volume to inspect a placement rule.",
    gesture:
      "Choose Long-running and Streaming, then compare the result with Interactive and Small.",
    expected:
      "The recommendation and the two inputs which produced it update together.",
    keys: "Native selects support arrow keys. The result is announced on change.",
    parts: [
      "Lifetime selector",
      "Volume selector",
      "Rule result",
      "Explanation",
    ],
  },
  {
    id: "gui3.nested-activity",
    title: "Nested activity bars",
    pattern: "activity",
    brief:
      "A vertical workspace rail owns a horizontal row of views for each activity.",
    gesture:
      "In Capture, select Markers. Switch to Design, then return to Capture.",
    expected:
      "Each activity restores its last selected child view. The content follows both levels.",
    keys: "Tab through the activities. Use Left and Right in the horizontal tab list.",
    parts: [
      "Primary activity rail",
      "Horizontal tabs",
      "Active workspace",
      "Per-activity selection",
    ],
  },
  {
    id: "gui3.problems-panel",
    title: "Problems panel & source location",
    pattern: "panel",
    brief:
      "Filter diagnostics by severity and follow a problem to its source location.",
    gesture: "Filter to errors, then open the failed clock check.",
    expected:
      "The filtered count updates and the selected filename, line number and excerpt agree.",
    keys: "Use the severity selector then Tab to a diagnostic and press Enter.",
    parts: ["Severity filter", "Diagnostic list", "Count", "Source location"],
  },
  {
    id: "artcraft.layer-stack",
    title: "Layer stack & composition",
    pattern: "layers",
    brief:
      "Select, hide and reorder image layers while watching the composed scene.",
    gesture:
      "Hide the foreground, move the subject one level and undo the change.",
    expected:
      "Visibility and paint order update the canvas. Undo restores the previous composition.",
    keys: "Use Tab to select a layer and its visibility, order and undo controls.",
    parts: [
      "Layer stack",
      "Visibility controls",
      "Paint order",
      "Composition canvas",
    ],
  },
  {
    id: "artcraft.shot-framer",
    title: "Shot framer & camera presets",
    pattern: "canvas",
    brief:
      "Frame one scene with camera presets, horizontal pan and a saved shot.",
    gesture:
      "Choose Close-up, pan across the composition, save a shot, then recall it.",
    expected:
      "The crop changes immediately; Recall restores the recorded preset and pan value.",
    keys: "Preset buttons use Enter or Space. The pan slider supports arrow keys.",
    parts: ["Scene canvas", "Camera presets", "Pan control", "Saved shot"],
  },
];
