import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const markersSeed: NodeSeed = {
  id: "vaporview.markers",
  app: "vaporview",
  title: "Main / alt time markers",
  group: "Waveforms",
  pattern: "timeline",
  description: "Measure and navigate simulation timestamps.",
  purpose: "Measure and navigate simulation timestamps.",
  states: ["default", "main", "alternate", "moving"],
  elementNames: [
    "Time marker region",
    "Time-aligned lane",
    "Main or alternate marker",
    "Timestamp readout",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Source-backed main and alternate time markers. Keep labels and distinct line styles in addition to color; fixture values are authored demonstration data.",
  notes: [],
};
