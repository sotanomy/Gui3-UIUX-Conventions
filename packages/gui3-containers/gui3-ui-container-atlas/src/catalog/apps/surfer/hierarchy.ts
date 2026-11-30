import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const hierarchySeed: NodeSeed = {
  id: "surfer.hierarchy",
  app: "surfer",
  title: "Scopes / variables side panel",
  group: "Hierarchy",
  pattern: "tree",
  description: "Browse design scopes and variables.",
  purpose: "Browse design scopes and variables.",
  states: ["default", "expanded", "collapsed", "selected", "empty"],
  elementNames: [
    "Design hierarchy",
    "Scope or variable row",
    "Scope disclosure",
    "Add variable",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
    {
      title: "Surfer theme parameters",
      url: "https://docs.surfer-project.org/book/configuration/themes/parameters.html",
    },
  ],
  implementation:
    "Browse design scopes and variables. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Native and browser builds differ. File reload and some command-file operations are not available in browser builds. State fixtures are examples, not a running waveform engine.",
  notes: [],
};
