import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const findWidgetSeed: NodeSeed = {
  id: "codeoss.find-widget",
  app: "codeoss",
  title: "Find Widget",
  group: "Editors",
  pattern: "quickpick",
  description:
    "Find text within the active document without leaving its editor context.",
  purpose:
    "Find text within the active document without leaving its editor context.",
  states: ["default", "focused", "results", "empty"],
  elementNames: [
    "Find surface",
    "Find query",
    "Matching occurrence",
    "Find options",
  ],
  sources: [
    {
      title: "VS Code UX architecture",
      url: "https://code.visualstudio.com/api/ux-guidelines/overview",
    },
  ],
  evidence: "curated",
  implementation:
    "Keep editor-local search scoped to the current document. Distinguish find text from workspace search and command selection.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
