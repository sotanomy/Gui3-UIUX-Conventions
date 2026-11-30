import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const viewContainerSeed: NodeSeed = {
  id: "codeoss.view-container",
  app: "codeoss",
  title: "View Container",
  group: "Views & panels",
  pattern: "panel",
  description:
    "A named parent that groups Views and is represented by a navigation item or panel tab.",
  purpose:
    "Keep View and View Container identities separate; users can rearrange both.",
  states: [
    "default",
    "selected",
    "unselected",
    "single-view",
    "multiple-views",
    "moved",
  ],
  elementNames: [
    "View Container",
    "Container title",
    "Container toolbar",
    "Hosted Views",
  ],
  sources: [
    {
      title: "Views guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/views",
    },
  ],
  implementation:
    "Use the host workbench contract; no direct extension API is implied for internal layout containers.. Keep View and View Container identities separate; users can rearrange both.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
