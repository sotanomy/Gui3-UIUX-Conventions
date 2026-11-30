import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const activitySeed: NodeSeed = {
  id: "slack.activity",
  app: "slack",
  title: "Activity view",
  group: "Data & feedback",
  pattern: "table",
  description: "Review mentions, thread replies and reactions.",
  purpose: "Review mentions, thread replies and reactions.",
  states: ["default", "detailed", "dense", "empty", "unread"],
  elementNames: [
    "Activity feed",
    "Mention or reply item",
    "Activity filter",
    "Mark as read",
  ],
  sources: [
    {
      title: "Slack Activity view",
      url: "https://slack.com/help/articles/19693583638803-Get-your-work-done-from-the-Activity-view",
    },
  ],
  implementation:
    "Review mentions, thread replies and reactions. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Names and behaviors are documentation-backed; these are editable reference specimens rather than captured product screenshots. Plan, preference and release affect availability.",
  notes: [],
};
