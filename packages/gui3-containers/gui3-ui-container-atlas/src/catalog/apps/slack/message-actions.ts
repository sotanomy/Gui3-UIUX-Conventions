import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const messageActionsSeed: NodeSeed = {
  id: "slack.message-actions",
  app: "slack",
  title: "Message action toolbar",
  group: "Actions",
  pattern: "toolbar",
  description: "Expose contextual actions beside a message.",
  purpose: "Expose contextual actions beside a message.",
  states: ["default", "hover", "focus", "menu-open"],
  elementNames: [
    "Message action toolbar",
    "Add reaction",
    "Reply in thread",
    "More message actions",
  ],
  sources: [
    {
      title: "Slack threads",
      url: "https://slack.com/help/articles/115000769927-Use-threads-to-organize-discussions",
    },
  ],
  implementation:
    "Contextual message actions belong to the message, not the conversation header. Reveal the same commands on hover and keyboard focus; keep the menu anchored to the original message.",
  notes: [],
};
