import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const layersSeed: NodeSeed = {
  id: "photocraft.layers",
  app: "photocraft",
  title: "Layers panel",
  group: "Panels",
  pattern: "layers",
  description: "Manage layers, groups, masks and visibility.",
  purpose: "Manage layers, groups, masks and visibility.",
  states: ["default", "selected", "group-expanded", "hidden", "locked"],
  elementNames: [
    "Layer hierarchy",
    "Layer thumbnail and name",
    "Layer visibility",
    "Layer actions",
  ],
  sources: [
    {
      title: "PhotoCraft repository",
      url: "https://github.com/storytold/photocraft",
    },
    {
      title: "PhotoCraft UI parity ledger",
      url: "https://github.com/storytold/photocraft/blob/main/docs/ui-parity.md",
    },
  ],
  implementation:
    "Source-backed layer management surface. The authored specimen distinguishes selected, hidden and locked layers, with separate visibility and disclosure controls.",
  notes: [],
};
