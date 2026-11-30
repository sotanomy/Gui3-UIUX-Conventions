import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const sectionSeed: NodeSeed = {
  id: "slack.section",
  app: "slack",
  title: "Sidebar section",
  group: "Hierarchy",
  pattern: "tree",
  description: "Group related conversations under a named section.",
  purpose: "Group related conversations under a named section.",
  states: ["default", "expanded", "collapsed", "hover", "focus"],
  elementNames: [
    "Named sidebar section",
    "Section disclosure",
    "Conversation row",
    "Section actions",
  ],
  sources: [
    {
      title: "Slack custom sidebar sections",
      url: "https://slack.com/help/articles/360043207674-Organize-your-sidebar-with-custom-sections",
    },
  ],
  implementation:
    "Use a disclosure container to group conversations. Section expansion belongs to the section; active conversation belongs to its row. Custom sections may require an eligible Slack plan.",
  notes: [],
};
