import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const projectsSeed: NodeSeed = {
  id: "chatgpt.projects",
  app: "chatgpt",
  title: "Project navigation",
  group: "Hierarchy",
  pattern: "tree",
  description: "Group related conversations, instructions and sources.",
  purpose: "Group related conversations, instructions and sources.",
  states: ["default", "hover", "focus", "selected", "empty"],
  elementNames: [
    "Project navigation",
    "Project row",
    "Project disclosure",
    "Project actions",
  ],
  sources: [
    {
      title: "ChatGPT projects",
      url: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt",
    },
  ],
  implementation:
    "Project navigation groups related chats, instructions and source material. Feature visibility and limits depend on the account. Keep project selection distinct from conversation selection.",
  notes: [],
};
