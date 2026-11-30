import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const permissionSeed: NodeSeed = {
  id: "claude-code.permission",
  app: "claude-code",
  title: "Permission card",
  group: "Overlays",
  pattern: "dialog",
  description: "Present a requested action and its approval choices.",
  purpose: "Present a requested action and its approval choices.",
  states: ["default", "pending", "approved", "denied"],
  elementNames: [
    "Permission dialog",
    "Requested action detail",
    "Deny action",
    "Approve action",
  ],
  sources: [
    {
      title: "Claude Code Chrome integration",
      url: "https://code.claude.com/docs/en/chrome",
    },
  ],
  implementation:
    "A source-backed requested-action permission surface. Present action details before choices; approval applies to its described scope. The fixture never executes a tool.",
  notes: [],
};
