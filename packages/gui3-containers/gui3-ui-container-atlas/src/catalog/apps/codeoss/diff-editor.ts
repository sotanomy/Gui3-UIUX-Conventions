import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const diffEditorSeed: NodeSeed = {
  id: "codeoss.diff-editor",
  app: "codeoss",
  title: "Diff Editor",
  group: "Editors",
  pattern: "editor",
  description: "Compare document revisions and inspect changed ranges.",
  purpose: "Compare document revisions and inspect changed ranges.",
  states: ["default", "selected", "focused", "narrow"],
  elementNames: [
    "Diff editor region",
    "Changed source range",
    "Diff navigation",
    "Comparison context",
  ],
  sources: [
    {
      title: "VS Code UX architecture",
      url: "https://code.visualstudio.com/api/ux-guidelines/overview",
    },
  ],
  evidence: "curated",
  implementation:
    "Use host document comparison rather than a custom review webview when native diff behavior meets the task.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
