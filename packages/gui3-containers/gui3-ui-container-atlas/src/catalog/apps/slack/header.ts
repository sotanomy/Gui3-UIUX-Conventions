import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const headerSeed: NodeSeed = {
  id: "slack.header",
  app: "slack",
  title: "Conversation header",
  group: "Actions",
  pattern: "toolbar",
  description: "Present the channel name and conversation resource tabs.",
  purpose: "Present the channel name and conversation resource tabs.",
  states: ["default", "hover", "focus", "overflow"],
  elementNames: [
    "Conversation header",
    "Channel details",
    "Resource tab",
    "More channel actions",
  ],
  sources: [
    {
      title: "Slack quick start",
      url: "https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide",
    },
  ],
  implementation:
    "Present the channel name and conversation resource tabs. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Names and behaviors are documentation-backed; these are editable reference specimens rather than captured product screenshots. Plan, preference and release affect availability.",
  notes: [],
};
