import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const terminalPromptSeed: NodeSeed = {
  id: "claude-code.terminal-prompt",
  app: "claude-code",
  title: "Terminal prompt",
  group: "Terminal",
  pattern: "terminal",
  description: "Enter interactive commands, multiline requests and shell mode.",
  purpose: "Enter interactive commands, multiline requests and shell mode.",
  states: [
    "default",
    "empty",
    "editing",
    "history-search",
    "command-completion",
  ],
  elementNames: [
    "Terminal prompt region",
    "Interactive request",
    "Command completion",
    "Prompt mode status",
  ],
  sources: [
    {
      title: "Claude Code interactive mode",
      url: "https://code.claude.com/docs/en/interactive-mode",
    },
  ],
  implementation:
    "Interactive terminal surface documented separately from the VS Code prompt box. Commands, input modes and completion follow the terminal integration rather than an invented shared IDE API.",
  notes: [],
};
