import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const panelSeed: NodeSeed = {
  id: "claude-code.panel",
  app: "claude-code",
  title: "IDE conversation panel",
  group: "Conversation",
  pattern: "chat",
  description: "Host the assistant conversation inside VS Code.",
  purpose: "Host the assistant conversation inside VS Code.",
  states: ["default", "loading", "empty", "error"],
  elementNames: [
    "IDE conversation log",
    "Assistant turn",
    "Tool-use disclosure",
    "Conversation actions",
  ],
  sources: [
    {
      title: "Claude Code in VS Code",
      url: "https://code.claude.com/docs/en/ide-integrations",
    },
  ],
  implementation:
    "Documented Claude Code VS Code conversation surface. Keep host panel sizing separate from conversation messages and tool-use details. The fixture does not execute agent requests.",
  notes: [],
};
