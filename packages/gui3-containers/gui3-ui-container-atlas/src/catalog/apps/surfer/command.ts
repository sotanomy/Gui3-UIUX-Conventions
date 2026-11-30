import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const commandSeed: NodeSeed = {
  id: "surfer.command",
  app: "surfer",
  title: "Command input",
  group: "Search & selection",
  pattern: "quickpick",
  description: "Run fuzzy-matched viewer commands.",
  purpose: "Run fuzzy-matched viewer commands.",
  states: ["default", "closed", "open", "query", "results", "unavailable"],
  elementNames: [
    "Command selection surface",
    "Fuzzy command query",
    "Matching command",
    "Command help",
  ],
  sources: [
    {
      title: "Surfer commands",
      url: "https://docs.surfer-project.org/book/commands/index.html",
    },
  ],
  implementation:
    "Surfer documents Space to open fuzzy-matched command input. Available commands depend on loaded data and whether the native or browser build is used.",
  notes: [],
};
