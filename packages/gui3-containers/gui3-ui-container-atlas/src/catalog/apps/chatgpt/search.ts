import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const searchSeed: NodeSeed = {
  id: "chatgpt.search",
  app: "chatgpt",
  title: "Sidebar search",
  group: "Search & selection",
  pattern: "quickpick",
  description: "Find existing account content through filtered results.",
  purpose: "Find existing account content through filtered results.",
  states: ["default", "closed", "focused", "results", "empty"],
  elementNames: [
    "Account search surface",
    "Search query",
    "Chat or project result",
    "Result filters",
  ],
  sources: [
    {
      title: "Finding chats, projects and files",
      url: "https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt",
    },
  ],
  implementation:
    "Find existing account content through filtered results. Structural surface is source-backed; visual states and sizing are authored reference fixtures. The official help center documents features rather than a stable public component API. Exact controls, labels and placement vary by account, workspace and device.",
  notes: [],
};
