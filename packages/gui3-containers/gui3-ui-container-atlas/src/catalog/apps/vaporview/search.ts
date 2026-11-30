import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const searchSeed: NodeSeed = {
  id: "vaporview.search",
  app: "vaporview",
  title: "Netlist search",
  group: "Search & selection",
  pattern: "quickpick",
  description: "Find a scope or variable in the design hierarchy.",
  purpose: "Find a scope or variable in the design hierarchy.",
  states: ["default", "focused", "results", "empty"],
  elementNames: [
    "Netlist search surface",
    "Signal query",
    "Matching scope or signal",
    "Clear query",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Vaporview documents Ctrl/Cmd+F to search the netlist. Search results represent design scopes and variables rather than waveform value matches.",
  notes: [],
};
