import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const netlistSeed: NodeSeed = {
  id: "vaporview.netlist",
  app: "vaporview",
  title: "Netlist tree",
  group: "Hierarchy",
  pattern: "tree",
  description: "Browse waveform scopes and variables.",
  purpose: "Browse waveform scopes and variables.",
  states: ["default", "expanded", "collapsed", "selected", "filtered"],
  elementNames: [
    "Netlist hierarchy",
    "Scope or signal row",
    "Scope disclosure",
    "Signal action",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Browse waveform scopes and variables. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Repository README verifies named features and commands; exact icon geometry and toolbar composition need a pinned source revision or live product review. Remote samples do not connect to a backend.",
  notes: [],
};
