import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const toolsSeed: NodeSeed = {
  id: "chatgpt.tools",
  app: "chatgpt",
  title: "Composer tools menu",
  group: "Overlays",
  pattern: "menu",
  description: "Select available tools for the next request.",
  purpose: "Select available tools for the next request.",
  states: ["default", "closed", "open", "hover", "focus"],
  elementNames: [
    "Composer tools menu",
    "Tool command",
    "Availability label",
    "Tool option",
  ],
  sources: [
    {
      title: "ChatGPT release notes",
      url: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
    },
  ],
  implementation:
    "Select available tools for the next request. Structural surface is source-backed; visual states and sizing are authored reference fixtures. The official help center documents features rather than a stable public component API. Exact controls, labels and placement vary by account, workspace and device.",
  notes: [],
};
