import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const searchSeed: NodeSeed = {
  id: "slack.search",
  app: "slack",
  title: "Search interface",
  group: "Search & selection",
  pattern: "quickpick",
  description: "Find messages, files, channels and people.",
  purpose: "Find messages, files, channels and people.",
  states: ["default", "focused", "results", "empty"],
  elementNames: [
    "Workspace search surface",
    "Search query",
    "Matching result",
    "Search filters",
  ],
  sources: [
    {
      title: "Slack quick start",
      url: "https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide",
    },
  ],
  implementation:
    "Find messages, files, channels and people. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Names and behaviors are documentation-backed; these are editable reference specimens rather than captured product screenshots. Plan, preference and release affect availability.",
  notes: [],
};
