import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const sessionsSeed: NodeSeed = {
  id: "claude-code.sessions",
  app: "claude-code",
  title: "IDE sessions list",
  group: "Navigation",
  pattern: "sidebar",
  description: "Find and resume previous coding conversations.",
  purpose: "Find and resume previous coding conversations.",
  states: ["default", "hover", "selected", "filtered", "empty"],
  elementNames: [
    "Sessions navigation",
    "Session row",
    "New session",
    "Session actions",
  ],
  sources: [
    {
      title: "Claude Code in VS Code",
      url: "https://code.claude.com/docs/en/ide-integrations",
    },
  ],
  implementation:
    "Documented IDE sessions list. Session identity and resume behavior belong to the integration; filtering and selection are separate local UI states.",
  notes: [],
};
