import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const sidebarSeed: NodeSeed = {
  id: "chatgpt.sidebar",
  app: "chatgpt",
  title: "History sidebar",
  group: "Navigation",
  pattern: "sidebar",
  description: "Navigate recent chats and project entry points.",
  purpose: "Navigate recent chats and project entry points.",
  states: ["default", "expanded", "collapsed", "hover", "focus"],
  elementNames: [
    "History navigation",
    "Conversation row",
    "New chat",
    "Conversation actions",
  ],
  sources: [
    {
      title: "Finding chats, projects and files",
      url: "https://help.openai.com/en/articles/10056348-finding-your-chats-projects-and-files-in-chatgpt",
    },
    {
      title: "ChatGPT projects",
      url: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt",
    },
  ],
  implementation:
    "Navigate recent chats and project entry points. Structural surface is source-backed; visual states and sizing are authored reference fixtures. The official help center documents features rather than a stable public component API. Exact controls, labels and placement vary by account, workspace and device.",
  notes: [],
};
