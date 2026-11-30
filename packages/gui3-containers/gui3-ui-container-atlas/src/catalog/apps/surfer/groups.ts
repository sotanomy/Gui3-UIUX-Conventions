import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const groupsSeed: NodeSeed = {
  id: "surfer.groups",
  app: "surfer",
  title: "Signal group",
  group: "Hierarchy",
  pattern: "tree",
  description: "Organize waveform items into nested groups.",
  purpose: "Organize waveform items into nested groups.",
  states: ["default", "expanded", "collapsed", "focused", "selected"],
  elementNames: [
    "Signal group hierarchy",
    "Group or signal row",
    "Group disclosure",
    "Group actions",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
  ],
  implementation:
    "Organize waveform items into nested groups. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Native and browser builds differ. File reload and some command-file operations are not available in browser builds. State fixtures are examples, not a running waveform engine.",
  notes: [],
};
