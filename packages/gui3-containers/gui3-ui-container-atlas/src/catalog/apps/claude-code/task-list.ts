import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const taskListSeed: NodeSeed = {
  id: "claude-code.task-list",
  app: "claude-code",
  title: "Terminal task list",
  group: "Data & feedback",
  pattern: "table",
  description: "Track session work in the terminal.",
  purpose: "Track session work in the terminal.",
  states: ["default", "running", "complete"],
  elementNames: ["Task list region", "Task row", "Task state", "Task details"],
  sources: [
    {
      title: "Claude Code interactive mode",
      url: "https://code.claude.com/docs/en/interactive-mode",
    },
  ],
  implementation:
    "Track session work in the terminal. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Do not conflate Claude web chat with Claude Code, or terminal UI with the VS Code extension. Proposed specimens deliberately separate these surfaces.",
  notes: [],
};
