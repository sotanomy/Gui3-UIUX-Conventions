import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const waveformSeed: NodeSeed = {
  id: "surfer.waveform",
  app: "surfer",
  title: "Waveform viewport",
  group: "Waveforms",
  pattern: "timeline",
  description: "Display signal values over simulation time.",
  purpose: "Display signal values over simulation time.",
  states: ["default", "zoomed", "panned", "empty", "loading"],
  elementNames: [
    "Waveform viewport",
    "Signal lane",
    "Primary time cursor",
    "Time navigation toolbar",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
  ],
  implementation:
    "Display signal values over simulation time. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Native and browser builds differ. File reload and some command-file operations are not available in browser builds. State fixtures are examples, not a running waveform engine.",
  notes: [],
};
