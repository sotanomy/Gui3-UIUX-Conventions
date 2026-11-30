import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const histogramSeed: NodeSeed = {
  id: "photocraft.histogram",
  app: "photocraft",
  title: "Histogram panel",
  group: "Panels",
  pattern: "panel",
  description: "Inspect image tonal distribution.",
  purpose: "Inspect image tonal distribution.",
  states: ["default", "compact", "expanded", "all-channels", "cached"],
  elementNames: [
    "Histogram region",
    "Channel distribution",
    "Channel selector",
    "Histogram options",
  ],
  sources: [
    {
      title: "PhotoCraft UI parity ledger",
      url: "https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md",
    },
  ],
  implementation:
    "Source-backed histogram panel. The sample chart represents image tonal distribution; values are deterministic illustration rather than analysis of a loaded image.",
  notes: [],
};
