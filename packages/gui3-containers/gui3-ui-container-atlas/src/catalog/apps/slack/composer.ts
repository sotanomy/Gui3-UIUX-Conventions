import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const composerSeed: NodeSeed = {
  id: "slack.composer",
  app: "slack",
  title: "Message composer",
  group: "Input",
  pattern: "composer",
  description: "Compose formatted text with mentions and attachments.",
  purpose: "Compose formatted text with mentions and attachments.",
  states: ["default", "empty", "focused", "draft", "attachment", "sending"],
  elementNames: [
    "Channel message form",
    "Formatted message input",
    "Attachment and tools",
    "Send message",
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
    "Documented message field supports composing messages with formatting and attachments. Treat send behavior as user-configurable; do not infer the current account preference.",
  notes: [],
};
