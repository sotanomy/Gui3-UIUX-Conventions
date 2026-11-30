import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const waveformSeed: NodeSeed = {
  id: "vaporview.waveform",
  app: "vaporview",
  title: "Waveform editor",
  group: "Waveforms",
  pattern: "timeline",
  description: "Display sampled signals and simulation transitions.",
  purpose: "Display sampled signals and simulation transitions.",
  states: ["default", "zoomed", "panned", "empty"],
  elementNames: [
    "Waveform editor",
    "Waveform signal lane",
    "Main time marker",
    "Waveform navigation",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Display sampled signals and simulation transitions. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Repository README verifies named features and commands; exact icon geometry and toolbar composition need a pinned source revision or live product review. Remote samples do not connect to a backend.",
  notes: [],
};
