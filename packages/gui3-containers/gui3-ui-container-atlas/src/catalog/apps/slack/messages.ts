import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const messagesSeed: NodeSeed = {
  id: "slack.messages",
  app: "slack",
  title: "Message viewport",
  group: "Conversation",
  pattern: "chat",
  description: "Read a channel or DM timeline.",
  purpose: "Read a channel or DM timeline.",
  states: ["default", "hover", "focus", "unread", "loading", "empty"],
  elementNames: [
    "Message log",
    "Authored message",
    "Message hover actions",
    "Jump to latest",
  ],
  sources: [
    {
      title: "Slack quick start",
      url: "https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide",
    },
    {
      title: "Slack message field",
      url: "https://slack.com/help/articles/201457107-Send-and-read-messages-in-Slack",
    },
  ],
  implementation:
    "Read a channel or DM timeline. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Names and behaviors are documentation-backed; these are editable reference specimens rather than captured product screenshots. Plan, preference and release affect availability.",
  notes: [],
};
