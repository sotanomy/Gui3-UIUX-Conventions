import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const transcriptSeed: NodeSeed = {
  id: "claude-code.transcript",
  app: "claude-code",
  title: "Terminal transcript viewer",
  group: "Terminal",
  pattern: "terminal",
  description: "Expand execution and tool-use details.",
  purpose: "Expand execution and tool-use details.",
  states: ["default", "collapsed", "expanded", "scrolling"],
  elementNames: [
    "Terminal transcript",
    "Expanded tool output",
    "Referenced file link",
    "Execution status",
  ],
  sources: [
    {
      title: "Claude Code interactive mode",
      url: "https://code.claude.com/docs/en/interactive-mode",
    },
  ],
  implementation:
    "Expand execution and tool-use details. Structural surface is source-backed; visual states and sizing are authored reference fixtures. Do not conflate Claude web chat with Claude Code, or terminal UI with the VS Code extension. Proposed specimens deliberately separate these surfaces.",
  notes: [],
};
