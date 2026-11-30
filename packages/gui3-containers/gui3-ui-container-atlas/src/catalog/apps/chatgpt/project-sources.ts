import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const projectSourcesSeed: NodeSeed = {
  id: "chatgpt.project-sources",
  app: "chatgpt",
  title: "Project sources",
  group: "Panels",
  pattern: "panel",
  description: "Present source material belonging to a project.",
  purpose: "Present source material belonging to a project.",
  states: ["default", "empty", "loading", "error"],
  elementNames: [
    "Project source region",
    "Source file row",
    "Add source",
    "Source actions",
  ],
  sources: [
    {
      title: "ChatGPT projects",
      url: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt",
    },
  ],
  implementation:
    "Source files and project context are documented. The specimen uses a local file list; it does not upload files or connect to a ChatGPT account.",
  notes: [],
};
