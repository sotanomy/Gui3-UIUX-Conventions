import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const primarySidebarSeed: NodeSeed = {
  id: "codeoss.primary-sidebar",
  app: "codeoss",
  title: "Primary Sidebar",
  group: "Workbench",
  pattern: "sidebar",
  description:
    "Hosts one or more related Views in the selected View Container.",
  purpose:
    "Group related content. Prefer few Views; the official guidance suggests roughly 3–5 as a comfortable maximum. One-View containers consolidate that View's actions into the container toolbar.",
  states: [
    "default",
    "expanded",
    "collapsed",
    "narrow",
    "multiple-views",
    "single-view",
    "empty",
    "loading",
  ],
  elementNames: [
    "Primary Sidebar",
    "View Container title",
    "View toolbar",
    "View content",
  ],
  sources: [
    {
      title: "Sidebars guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/sidebars",
    },
  ],
  implementation:
    "contributes.views + a TreeDataProvider or WebviewViewProvider. Group related content. Prefer few Views; the official guidance suggests roughly 3–5 as a comfortable maximum. One-View containers consolidate that View's actions into the container toolbar.",
  tokens: [
    "sideBar.background",
    "sideBar.foreground",
    "sideBarTitle.foreground",
    "sideBarSectionHeader.background",
  ],
};
