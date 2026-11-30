import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const logsSeed: NodeSeed = {
  id: "surfer.logs",
  app: "surfer",
  title: "Log window",
  group: "Terminal",
  pattern: "terminal",
  description: "Inspect viewer diagnostics.",
  purpose: "Inspect viewer diagnostics.",
  states: ["default", "closed", "open", "empty", "error"],
  elementNames: [
    "Viewer log region",
    "Diagnostic row",
    "Severity filter",
    "Log actions",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
  ],
  implementation:
    "Inspect viewer diagnostics. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Native and browser builds differ. File reload and some command-file operations are not available in browser builds. State fixtures are examples, not a running waveform engine.",
  notes: [],
};
