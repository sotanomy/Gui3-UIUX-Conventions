import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const toolbarSeed: NodeSeed = {
  id: "surfer.toolbar",
  app: "surfer",
  title: "Grouped toolbar",
  group: "Actions",
  pattern: "toolbar",
  description: "Provide file, zoom, navigation and waveform commands.",
  purpose: "Provide file, zoom, navigation and waveform commands.",
  states: ["default", "hover", "disabled", "overflow"],
  elementNames: [
    "Waveform command toolbar",
    "Open trace",
    "Zoom command",
    "More waveform commands",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
  ],
  implementation:
    "Provide file, zoom, navigation and waveform commands. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Native and browser builds differ. File reload and some command-file operations are not available in browser builds. State fixtures are examples, not a running waveform engine.",
  notes: [],
};
