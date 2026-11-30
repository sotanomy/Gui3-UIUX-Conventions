import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const treeViewSeed: NodeSeed = {
  id: "codeoss.tree-view",
  app: "codeoss",
  title: "Tree View",
  group: "Views & panels",
  pattern: "tree",
  description: "Hierarchical or list data backed by a TreeDataProvider.",
  purpose:
    "Row selection, disclosure and inline commands need distinct hit areas. State examples are atlas fixtures.",
  states: [
    "default",
    "hover",
    "selected",
    "focused",
    "expanded",
    "collapsed",
    "empty",
    "loading",
  ],
  elementNames: [
    "Tree View",
    "Tree item",
    "Disclosure control",
    "Inline item action",
  ],
  sources: [
    {
      title: "Tree View API guide",
      url: "https://code.visualstudio.com/api/extension-guides/tree-view",
    },
  ],
  implementation:
    "window.createTreeView / registerTreeDataProvider; onDidChangeTreeData refreshes data. Row selection, disclosure and inline commands need distinct hit areas. State examples are atlas fixtures.",
  tokens: ["focusBorder", "foreground", "editor.background"],
};
