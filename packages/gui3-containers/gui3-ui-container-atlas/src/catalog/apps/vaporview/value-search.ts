import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const valueSearchSeed: NodeSeed = {
  id: "vaporview.value-search",
  app: "vaporview",
  title: "Waveform value search",
  group: "Search & selection",
  pattern: "quickpick",
  description: "Locate matching values within a waveform dump.",
  purpose: "Locate matching values within a waveform dump.",
  states: ["default", "query", "match", "empty"],
  elementNames: [
    "Waveform value search",
    "Value query",
    "Matching timestamp",
    "Next match",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Locate matching values within a waveform dump. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Repository README verifies named features and commands; exact icon geometry and toolbar composition need a pinned source revision or live product review. Remote samples do not connect to a backend.",
  notes: [],
};
