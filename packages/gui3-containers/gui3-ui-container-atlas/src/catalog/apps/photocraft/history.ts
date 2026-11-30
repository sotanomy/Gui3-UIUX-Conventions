import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const historySeed: NodeSeed = {
  id: "photocraft.history",
  app: "photocraft",
  title: "History panel",
  group: "Data & feedback",
  pattern: "table",
  description: "Inspect document edit states and snapshots.",
  purpose: "Inspect document edit states and snapshots.",
  states: ["default", "selected", "snapshot", "empty"],
  elementNames: [
    "History list",
    "Document edit state",
    "Snapshot action",
    "History menu",
  ],
  sources: [
    {
      title: "PhotoCraft UI parity ledger",
      url: "https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md",
    },
  ],
  implementation:
    "Inspect document edit states and snapshots. Structural surface is source-backed; visual states and sizing are authored reference fixtures. UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.",
  notes: [],
};
