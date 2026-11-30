import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const breadcrumbsSeed: NodeSeed = {
  id: "codeoss.breadcrumbs",
  app: "codeoss",
  title: "Breadcrumbs",
  group: "Editors",
  pattern: "toolbar",
  description: "Show the active file and symbol location above the document.",
  purpose: "Show the active file and symbol location above the document.",
  states: ["default", "hover", "focused", "overflow"],
  elementNames: [
    "Breadcrumb trail",
    "File segment",
    "Symbol segment",
    "Segment picker",
  ],
  sources: [
    {
      title: "VS Code UX architecture",
      url: "https://code.visualstudio.com/api/ux-guidelines/overview",
    },
  ],
  evidence: "curated",
  implementation:
    "Host-rendered breadcrumb navigation. Extensions provide document symbols rather than drawing a replacement breadcrumb bar.",
  tokens: ["foreground", "focusBorder", "editor.background"],
};
