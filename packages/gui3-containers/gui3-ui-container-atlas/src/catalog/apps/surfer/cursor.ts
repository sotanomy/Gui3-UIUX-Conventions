import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const cursorSeed: NodeSeed = {
  id: "surfer.cursor",
  app: "surfer",
  title: "Primary time cursor",
  group: "Waveforms",
  pattern: "timeline",
  description: "Select a simulation time in the waveform.",
  purpose: "Select a simulation time in the waveform.",
  states: ["default", "moving", "snapped"],
  elementNames: [
    "Cursor overlay region",
    "Time-aligned signal lane",
    "Primary time cursor",
    "Cursor time readout",
  ],
  sources: [
    {
      title: "Surfer cursors and markers",
      url: "https://docs.surfer-project.org/book/cursors.html",
    },
  ],
  implementation:
    "Surfer documents primary-button cursor placement snapping near transitions. The specimen shows marker state; exact waveform navigation belongs to the production viewer.",
  notes: [],
};
