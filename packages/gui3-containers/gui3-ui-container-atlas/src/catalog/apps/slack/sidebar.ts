import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const sidebarSeed: NodeSeed = {
  id: "slack.sidebar",
  app: "slack",
  title: "Conversation sidebar",
  group: "Navigation",
  pattern: "sidebar",
  description: "Navigate channels and direct messages within Home.",
  purpose: "Navigate channels and direct messages within Home.",
  states: ["default", "hover", "focus", "collapsed", "expanded", "unread"],
  elementNames: [
    "Conversation navigation",
    "Channel row",
    "Create conversation",
    "Section menu",
  ],
  sources: [
    {
      title: "Slack quick start",
      url: "https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide",
    },
    {
      title: "Slack custom sidebar sections",
      url: "https://slack.com/help/articles/360043207674-Organize-your-sidebar-with-custom-sections",
    },
  ],
  implementation:
    "Documented channel and direct-message navigation. Custom sections and sidebar capabilities depend on the Slack plan and preferences. Keep section state separate from conversation selection.",
  notes: [],
};
