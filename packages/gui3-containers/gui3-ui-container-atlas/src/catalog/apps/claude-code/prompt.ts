import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const promptSeed: NodeSeed = {
  id: "claude-code.prompt",
  app: "claude-code",
  title: "IDE prompt box",
  group: "Input",
  pattern: "composer",
  description: "Compose requests and reference workspace files.",
  purpose: "Compose requests and reference workspace files.",
  states: [
    "default",
    "empty",
    "focused",
    "draft",
    "mention-open",
    "attachment",
  ],
  elementNames: [
    "IDE prompt form",
    "Request input",
    "File mention control",
    "Send request",
  ],
  sources: [
    {
      title: "Claude Code in VS Code",
      url: "https://code.claude.com/docs/en/ide-integrations",
    },
  ],
  implementation:
    "Documented VS Code prompt box supports workspace context. Model request and filesystem wiring are intentionally outside this authored UI reference.",
  notes: [],
};
