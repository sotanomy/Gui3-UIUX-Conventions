import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const canvasSeed: NodeSeed = {
  id: "chatgpt.canvas",
  app: "chatgpt",
  title: "Canvas workspace",
  group: "Editors & canvas",
  pattern: "canvas",
  description: "Edit writing or code alongside the conversation.",
  purpose: "Edit writing or code alongside the conversation.",
  states: ["default", "selected-text", "editing", "preview"],
  elementNames: [
    "Canvas workspace",
    "Editable document",
    "Canvas tools",
    "Document context",
  ],
  sources: [
    {
      title: "ChatGPT capabilities overview",
      url: "https://help.openai.com/en/articles/9260256-chatgpt-capabilities-overview",
    },
    {
      title: "ChatGPT release notes",
      url: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
    },
  ],
  implementation:
    "Canvas is a separate writing or code workspace alongside conversation. Selection controls and available actions vary with the document type. This fixture does not run a Canvas backend.",
  notes: [],
};
