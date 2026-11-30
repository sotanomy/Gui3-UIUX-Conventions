import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const editorTabsSeed: NodeSeed = {
  id: "codeoss.editor-tabs",
  app: "codeoss",
  title: "Editor Tabs",
  group: "Editors",
  pattern: "tabs",
  description: "Switch between documents within one Editor Group.",
  purpose: "Switch between documents within one Editor Group.",
  states: ["default", "hover", "selected", "focused", "overflow"],
  elementNames: [
    "Editor tab strip",
    "Document tab",
    "Tab close action",
    "Tab overflow",
  ],
  sources: [
    {
      title: "VS Code UX architecture",
      url: "https://code.visualstudio.com/api/ux-guidelines/overview",
    },
  ],
  evidence: "curated",
  implementation:
    "Document identity belongs to the tab. Dirty, pinned and preview states must be specified separately from active group focus.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
