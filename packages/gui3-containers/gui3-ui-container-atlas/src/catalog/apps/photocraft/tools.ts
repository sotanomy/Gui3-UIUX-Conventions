import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const toolsSeed: NodeSeed = {
  id: "photocraft.tools",
  app: "photocraft",
  title: "Tool rail",
  group: "Navigation",
  pattern: "activity",
  description: "Choose selection, painting, type and navigation tools.",
  purpose: "Choose selection, painting, type and navigation tools.",
  states: ["default", "hover", "selected", "flyout-open"],
  elementNames: [
    "Editing tool rail",
    "Active tool",
    "Tool flyout",
    "Foreground color",
  ],
  sources: [
    {
      title: "PhotoCraft repository",
      url: "https://github.com/storytold/photocraft",
    },
  ],
  implementation:
    "Choose selection, painting, type and navigation tools. Structural surface is source-backed; visual states and sizing are authored reference fixtures. UI parity ledger distinguishes done, partial and missing. Do not imply OS-window panel tear-off or full Photoshop parity: external panel tear-off is marked missing in the source ledger.",
  notes: [],
};
