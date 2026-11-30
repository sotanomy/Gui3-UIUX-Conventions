import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const canvasToolbarSeed: NodeSeed = {
  id: "chatgpt.canvas-toolbar",
  app: "chatgpt",
  title: "Canvas toolbar",
  group: "Actions",
  pattern: "toolbar",
  description: "Access Canvas actions above editable content.",
  purpose: "Access Canvas actions above editable content.",
  states: ["default", "hover", "focus", "overflow"],
  elementNames: [
    "Canvas toolbar",
    "Document action",
    "Preview action",
    "More document actions",
  ],
  sources: [
    {
      title: "ChatGPT release notes",
      url: "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
    },
  ],
  implementation:
    "Access Canvas actions above editable content. Structural surface is source-backed; visual states and sizing are authored reference fixtures. The official help center documents features rather than a stable public component API. Exact controls, labels and placement vary by account, workspace and device.",
  notes: [],
};
