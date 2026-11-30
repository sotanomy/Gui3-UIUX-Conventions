import type { NodeSeed } from "../../helpers";

// Container-owned metadata. Shared specimen behavior belongs to its renderer pattern.
export const activityBarSeed: NodeSeed = {
  id: "codeoss.activity-bar",
  app: "codeoss",
  title: "Activity Bar",
  group: "Workbench",
  pattern: "activity",
  description:
    "Navigation items select a View Container, normally exposing its Views in the Primary Sidebar.",
  purpose:
    "Use a distinct icon matching the host style and a clear container name. An Activity Bar item should select a View Container, not launch an editor Webview Panel.",
  states: [
    "default",
    "hover",
    "active",
    "keyboard-focus",
    "badge",
    "overflow",
    "hidden",
  ],
  elementNames: [
    "Activity Bar rail",
    "View Container icon",
    "Activity badge",
    "Global actions",
  ],
  sources: [
    {
      title: "Activity Bar guidelines",
      url: "https://code.visualstudio.com/api/ux-guidelines/activity-bar",
    },
    {
      title: "ActivitybarPart source",
      url: "https://github.com/microsoft/vscode/blob/main/src/vs/workbench/browser/parts/activitybar/activitybarPart.ts",
    },
  ],
  implementation:
    "contributes.viewsContainers.activitybar + contributes.views[containerId]. Use a distinct icon matching the host style and a clear container name. An Activity Bar item should select a View Container, not launch an editor Webview Panel.",
  tokens: [
    "activityBar.background",
    "activityBar.foreground",
    "activityBar.inactiveForeground",
    "activityBar.activeBorder",
    "activityBarBadge.background",
    "focusBorder",
  ],
  sizing:
    "Official icon guidance: centered monochrome 24 × 24 SVG artwork. Suggested specimen rail: 48 px; confirm the host revision and user layout settings.",
  code: '{\n  "contributes": {\n    "viewsContainers": {\n      "activitybar": [\n        {\n          "id": "waveform-analyzer",\n          "title": "Waveform Analyzer",\n          "icon": "resources/waveform-analyzer.svg"\n        }\n      ]\n    },\n    "views": {\n      "waveform-analyzer": [\n        {\n          "id": "waveform-analyzer.signals",\n          "name": "Signals"\n        }\n      ]\n    }\n  }\n}',
  related: [
    "codeoss.primary-sidebar",
    "codeoss.view-container",
    "codeoss.tree-view",
  ],
};
