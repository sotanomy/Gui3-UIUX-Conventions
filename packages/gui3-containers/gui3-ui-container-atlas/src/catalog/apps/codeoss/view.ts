import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const viewSeed: NodeSeed = {
  id: "codeoss.view",
  app: "codeoss",
  title: "View",
  group: "Views & panels",
  pattern: "panel",
  description:
    "A content surface in a sidebar or panel: Tree View, Welcome View, or Webview View.",
  purpose:
    "Prefer native trees for data and limit custom webviews. Supply a useful icon and short name.",
  states: [
    "default",
    "expanded",
    "collapsed",
    "empty",
    "loading",
    "error",
    "moved",
  ],
  elementNames: [
    "View content region",
    "View title",
    "View actions",
    "Local empty or error state",
  ],
  sources: [
    {
      title: "Views guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/views",
    },
  ],
  implementation:
    "Use the host workbench contract; no direct extension API is implied for internal layout containers.. Prefer native trees for data and limit custom webviews. Supply a useful icon and short name.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
