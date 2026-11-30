import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const terminalLinksSeed: NodeSeed = {
  id: "vaporview.terminal-links",
  app: "vaporview",
  title: "Linked terminal output",
  group: "Terminal",
  pattern: "terminal",
  description: "Navigate from timestamps or instance paths to waveforms.",
  purpose: "Navigate from timestamps or instance paths to waveforms.",
  states: ["default", "hover", "activated"],
  elementNames: [
    "Linked terminal region",
    "Simulation output",
    "Timestamp or instance link",
    "Navigation feedback",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Vaporview documents Ctrl+click timestamp and netlist-path links in terminal output. Provide a keyboard activation alternative in a production integration.",
  notes: [],
};
