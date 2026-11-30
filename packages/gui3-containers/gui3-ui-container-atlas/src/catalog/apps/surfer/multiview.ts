import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const multiviewSeed: NodeSeed = {
  id: "surfer.multiview",
  app: "surfer",
  title: "Additional waveform viewport",
  group: "Waveforms",
  pattern: "timeline",
  description: "Inspect more than one waveform time window.",
  purpose: "Inspect more than one waveform time window.",
  states: ["default", "single", "split", "active"],
  elementNames: [
    "Additional waveform viewport",
    "Signal lane",
    "Viewport time cursor",
    "Viewport controls",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
  ],
  implementation:
    "Surfer documents additional waveform viewports. Keep viewport time range distinct from selected cursor timestamp, and preserve source coordinates while panning.",
  notes: [],
};
