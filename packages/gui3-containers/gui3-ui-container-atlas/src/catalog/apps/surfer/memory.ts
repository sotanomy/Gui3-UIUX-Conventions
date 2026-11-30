import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const memorySeed: NodeSeed = {
  id: "surfer.memory",
  app: "surfer",
  title: "Memory viewer window",
  group: "Data & feedback",
  pattern: "table",
  description: "Inspect a memory array from a design scope.",
  purpose: "Inspect a memory array from a design scope.",
  states: ["default", "closed", "open", "empty"],
  elementNames: [
    "Memory viewer table",
    "Address and value row",
    "Address header",
    "Memory format action",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
  ],
  implementation:
    "Surfer documents a memory viewer opened from design scopes. Exact data support and command availability must be checked against the selected native/browser build.",
  notes: [],
};
