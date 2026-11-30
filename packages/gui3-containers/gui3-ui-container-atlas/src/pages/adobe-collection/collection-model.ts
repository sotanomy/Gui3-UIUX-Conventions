import { isImplementationSource } from "../../catalog/workspaces/evidence";
import { applications, containers, findContainer } from "../../catalog";
import type { ContainerNode } from "../../catalog/types";

export const productKeys = [
  "photoshop",
  "illustrator",
  "premiere",
  "after-effects",
  "acrobat",
  "spectrum",
] as const;
export type ProductKey = (typeof productKeys)[number];

export const productStyle: Record<
  ProductKey,
  { name: string; monogram: string; color: string; fill: string }
> = {
  photoshop: {
    name: "Photoshop",
    monogram: "Ps",
    color: "#36c7ff",
    fill: "#05243d",
  },
  illustrator: {
    name: "Illustrator",
    monogram: "Ai",
    color: "#ffb24d",
    fill: "#38200a",
  },
  premiere: {
    name: "Premiere Pro",
    monogram: "Pr",
    color: "#bbadff",
    fill: "#242044",
  },
  "after-effects": {
    name: "After Effects",
    monogram: "Ae",
    color: "#aeb5ff",
    fill: "#202445",
  },
  acrobat: {
    name: "Acrobat",
    monogram: "Ac",
    color: "#ffaaa4",
    fill: "#411c22",
  },
  spectrum: {
    name: "React Spectrum",
    monogram: "Sp",
    color: "#ff9e9b",
    fill: "#46212b",
  },
};

export const adobeNodes = productKeys.flatMap((id) =>
  containers.filter((node) => node.app === id),
);
export const presentProducts = productKeys.filter((id) =>
  adobeNodes.some((node) => node.app === id),
);

// Keep the Adobe directory focused and make the comparison picker cover every host.
const adobeIds = new Set<string>(productKeys);
const orderedApps = [
  ...applications.filter((app) => adobeIds.has(app.id)),
  ...applications.filter((app) => !adobeIds.has(app.id)),
];
export const comparisonGroups = orderedApps
  .map((app) => ({
    app,
    nodes: containers.filter((node) => node.app === app.id),
  }))
  .filter((group) => group.nodes.length > 0);
export const comparisonContainerCount = comparisonGroups.reduce(
  (count, group) => count + group.nodes.length,
  0,
);

export function applicationFor(appId: string) {
  return applications.find((app) => app.id === appId);
}

export type OpenSpecimen = (id: string, state?: string) => void;
export interface Example {
  nodeId: string;
  stateId?: string;
}
export type Pair = [Example, Example];

export interface Study {
  id: string;
  title: string;
  description: string;
  left: Example;
  right: Example;
}

export const studies: Study[] = [
  {
    id: "bars",
    title: "Contextual task bars",
    description: "Which actions follow a selection onto the canvas?",
    left: { nodeId: "photoshop.contextual-task-bar", stateId: "refine" },
    right: { nodeId: "illustrator.contextual-task-bar", stateId: "path" },
  },
  {
    id: "properties",
    title: "Selection properties",
    description: "What does the inspector show for the current selection?",
    left: { nodeId: "premiere.properties", stateId: "mixed" },
    right: { nodeId: "after-effects.properties", stateId: "shape" },
  },
  {
    id: "menus",
    title: "Menus at the pointer",
    description:
      "How do users choose among overlapping targets or nested actions?",
    left: { nodeId: "photoshop.canvas-layer-menu", stateId: "menu" },
    right: { nodeId: "spectrum.submenu", stateId: "open" },
  },
  {
    id: "dialogs",
    title: "Dialog ownership",
    description:
      "Where do preview controls and nested dialogs keep their working state?",
    left: { nodeId: "photoshop.filter-gallery", stateId: "stacked" },
    right: { nodeId: "spectrum.modal", stateId: "child-open" },
  },
  {
    id: "tooltips",
    title: "Hover help",
    description: "Which target owns the tool description?",
    left: { nodeId: "illustrator.tool-flyout", stateId: "tooltip" },
    right: { nodeId: "spectrum.tooltip", stateId: "focus" },
  },
  {
    id: "selection",
    title: "Selection actions",
    description:
      "What makes an action bar appear for a text range or a collection?",
    left: { nodeId: "acrobat.selection-toolbar", stateId: "floating" },
    right: { nodeId: "spectrum.action-bar", stateId: "multiple" },
  },
  {
    id: "submenu-keyboard",
    title: "Code-OSS & Spectrum submenus",
    description:
      "Compare keyboard entry into the child menu and the route back to its owning row.",
    left: { nodeId: "codeoss.context-menu-submenu", stateId: "keyboard-focus" },
    right: { nodeId: "spectrum.submenu", stateId: "keyboard" },
  },
];

export function resolveExample(example: Example) {
  const node = findContainer(example.nodeId);
  if (!node) return undefined;
  return {
    node,
    state:
      node.states.find((item) => item.id === example.stateId) ?? node.states[0],
  };
}
export function evidenceLink(node: ContainerNode, stateId?: string) {
  if (node.details?.sourceStatus === "source-traced") {
    const event = node.details.transitions.find(
      (transition) =>
        transition.to === stateId && transition.evidence === "source",
    );
    const anchor = event?.sourceIds
      .map((id) => node.details!.sourceAnchors.find((item) => item.id === id))
      .find(Boolean);
    return {
      label: "Source code",
      url:
        anchor?.url ??
        node.details.sourceAnchors[0]?.url ??
        node.sources[0]?.url,
    };
  }
  const file = node.sources.find(isImplementationSource);
  if (file) return {label:"Implementation source",url:file.url};
  const url = node.sources[0]?.url ?? applicationFor(node.app)?.source;
  let label = "Product docs";
  if (node.evidence === "curated") label = "Catalog reference";
  else if (adobeIds.has(node.app)) label = "Adobe Help";
  else if (url && /^https:\/\/(?:www\.)?(?:github|gitlab)\.com\//.test(url))
    label = "Repository reference";
  return { label, url };
}
