import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const groupsSeed: NodeSeed = {
  id: "vaporview.groups",
  app: "vaporview",
  title: "Signal group",
  group: "Hierarchy",
  pattern: "tree",
  description: "Group selected waveform signals.",
  purpose: "Group selected waveform signals.",
  states: ["default", "expanded", "collapsed", "selected"],
  elementNames: [
    "Signal group hierarchy",
    "Group or signal row",
    "Group disclosure",
    "Group context action",
  ],
  sources: [
    {
      title: "Vaporview repository",
      url: "https://github.com/Lramseyer/vaporview",
    },
  ],
  implementation:
    "Group selected waveform signals. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Repository README verifies named features and commands; exact icon geometry and toolbar composition need a pinned source revision or live product review. Remote samples do not connect to a backend.",
  notes: [],
};
