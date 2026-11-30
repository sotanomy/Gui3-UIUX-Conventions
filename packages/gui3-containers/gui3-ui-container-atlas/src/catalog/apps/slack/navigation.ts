import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const navigationSeed: NodeSeed = {
  id: "slack.navigation",
  app: "slack",
  title: "Navigation rail",
  group: "Navigation",
  pattern: "activity",
  description: "Switch between Home, DMs, Activity and Files.",
  purpose: "Switch between Home, DMs, Activity and Files.",
  states: ["default", "hover", "focus", "selected"],
  elementNames: [
    "Workspace navigation",
    "Home destination",
    "Activity badge",
    "More destinations",
  ],
  sources: [
    {
      title: "Slack quick start",
      url: "https://slack.com/help/articles/360059928654-How-to-use-Slack--your-quick-start-guide",
    },
  ],
  implementation:
    "Application navigation reference. Home, DMs, Activity and Files are documented Slack destinations; exact availability and order vary by Slack release and account.",
  notes: [],
};
