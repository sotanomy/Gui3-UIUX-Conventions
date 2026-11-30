import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const planSeed: NodeSeed = {
  id: "claude-code.plan",
  app: "claude-code",
  title: "Plan review",
  group: "Panels",
  pattern: "panel",
  description: "Review proposed steps before accepting a plan.",
  purpose: "Review proposed steps before accepting a plan.",
  states: ["default", "editing", "accepted"],
  elementNames: [
    "Plan review region",
    "Proposed step",
    "Review action",
    "Accept plan",
  ],
  sources: [
    {
      title: "Claude Code in VS Code",
      url: "https://code.claude.com/docs/en/ide-integrations",
    },
  ],
  implementation:
    "A source-backed plan review surface with authored review-state specimens. Actual approval scope and execution behavior must match the selected Claude Code integration.",
  notes: [],
};
