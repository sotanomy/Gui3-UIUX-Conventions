import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const dockSeed: NodeSeed = {
  id: "photocraft.dock",
  app: "photocraft",
  title: "Docked panel group",
  group: "Navigation",
  pattern: "tabs",
  description: "Switch among a related panel group.",
  purpose: "Switch among a related panel group.",
  states: ["default", "active-tab", "narrow", "overflow"],
  elementNames: [
    "Docked panel tab strip",
    "Active panel tab",
    "Panel close action",
    "Dock overflow",
  ],
  sources: [
    {
      title: "PhotoCraft UI parity ledger",
      url: "https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md",
    },
  ],
  implementation:
    "The upstream UI parity ledger lists dock regrouping and neighbor-pushing resize as partial; OS-window tear-off is missing. This specimen shows tab selection only and does not claim complete docking parity.",
  notes: [
    "Dock regrouping and neighbor-pushing resize are partial in upstream ledger; OS-window tear-off is missing.",
  ],
};
