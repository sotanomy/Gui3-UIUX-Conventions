import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const editorAreaSeed: NodeSeed = {
  id: "codeoss.editor-area",
  app: "codeoss",
  title: "Editor Area",
  group: "Editors",
  pattern: "editor",
  description:
    "One or more Editor Groups hold editors, custom editors, and webview panels.",
  purpose:
    "Editor content reflows to the group's allocated space; document identity is distinct from the group.",
  states: [
    "default",
    "single-group",
    "split-group",
    "empty",
    "active",
    "inactive",
    "narrow",
  ],
  elementNames: [
    "Editor area",
    "Active document editor",
    "Editor group toolbar",
    "Editor context",
  ],
  sources: [
    {
      title: "VS Code UX architecture",
      url: "https://code.visualstudio.com/api/ux-guidelines/overview",
    },
  ],
  implementation:
    "Use the host workbench contract; no direct extension API is implied for internal layout containers.. Editor content reflows to the group's allocated space; document identity is distinct from the group.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
