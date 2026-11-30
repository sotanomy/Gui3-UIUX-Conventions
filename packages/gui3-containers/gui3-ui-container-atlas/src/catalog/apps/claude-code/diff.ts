import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const diffSeed: NodeSeed = {
  id: "claude-code.diff",
  app: "claude-code",
  title: "Inline diff review",
  group: "Editors & canvas",
  pattern: "editor",
  description: "Inspect proposed or applied source changes in context.",
  purpose: "Inspect proposed or applied source changes in context.",
  states: ["default", "selected", "accepted", "rejected"],
  elementNames: [
    "Diff review region",
    "Changed source block",
    "Change navigation",
    "Accept or reject change",
  ],
  sources: [
    {
      title: "Claude Code in VS Code",
      url: "https://code.claude.com/docs/en/ide-integrations",
    },
  ],
  implementation:
    "Documented inline source-change review. Keep diff selection, review decisions and filesystem mutation separate; this reference changes no files.",
  notes: [],
};
