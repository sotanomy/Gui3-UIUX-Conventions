import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const signalsSeed: NodeSeed = {
  id: "vaporview.signals",
  app: "vaporview",
  title: "Signal list",
  group: "Hierarchy",
  pattern: "tree",
  description: "Select, reorder and customize visible signals.",
  purpose: "Select, reorder and customize visible signals.",
  states: ["default", "selected", "dragging", "renamed"],
  elementNames: [
    "Visible signal hierarchy",
    "Signal label and value",
    "Bus disclosure",
    "Signal context action",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Source-backed signal selection, reordering and naming. Keep displayed row ordering separate from source netlist hierarchy and offer a keyboard reorder alternative.",
  notes: [],
};
