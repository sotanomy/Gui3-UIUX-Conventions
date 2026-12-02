import {
  applications,
  containers,
} from "@gui3/container-reference-source/src/catalog";
import { labDefinitions } from "./lab-definitions";
import chipViews from "./chip-gw-views.json";

export const referenceSite = "https://ui-container-atlas.duongtu.chatgpt.site/";
export const benchmarkFolder =
  "https://drive.google.com/drive/folders/1fxuvLhKHfBjrPRUGrq65v5nVv5nySJre";
export const iterationHistory =
  "https://drive.google.com/file/d/1jOum_XfDXpW6m3kbMSfciOSxEjQilM9d/view";
export const artSource = "https://github.com/storytold/artcraft";
export const benchmark = chipViews;
export const collectionLabels = {
  all: "All containers",
  codeoss: "Code-OSS",
  engineering: "GUI3 workbench",
  artcraft: "ArtCraft studies",
  trace: "Trace & waveform",
  design: "Canvas & design",
  communication: "Conversation",
  templates: "GUI3 templates",
} as const;
export type Collection = keyof typeof collectionLabels;
export const collectionIcons: Record<Collection, string> = {
  all: "list-flat",
  codeoss: "vscode",
  engineering: "circuit-board",
  artcraft: "layers",
  trace: "pulse",
  design: "symbol-color",
  communication: "comment-discussion",
  templates: "symbol-snippet",
};
export const authors = new Map(applications.map((app) => [app.id, app.name]));
export const referenceNodes = new Map(
  containers.map((node) => [node.id, node]),
);
export const labNodes = new Map(labDefinitions.map((lab) => [lab.id, lab]));
function family(app: string): Collection {
  if (app === "codeoss") return "codeoss";
  if (app === "atlas-templates") return "templates";
  if (["surfer", "vaporview", "foxglove", "rerun"].includes(app))
    return "trace";
  if (["slack", "chatgpt", "claude-code"].includes(app)) return "communication";
  return "design";
}
export type Entry = {
  id: string;
  title: string;
  collection: Collection;
  author: string;
  pattern: string;
  description: string;
  states: number;
  live: boolean;
};
const inherited: Entry[] = containers.map((n) => ({
  id: n.id,
  title: n.title,
  collection: family(n.app),
  author: authors.get(n.app)!,
  pattern: n.pattern,
  description: n.description,
  states: n.states.length,
  live: false,
}));
const labs: Entry[] = labDefinitions.map((n) => ({
  id: n.id,
  title: n.title,
  collection: n.id.startsWith("artcraft.") ? "artcraft" : "engineering",
  author: n.id.startsWith("artcraft.") ? "ArtCraft study" : "GUI3",
  pattern: n.pattern,
  description: n.brief,
  states: 0,
  live: true,
}));
const featured = [
  "codeoss.title-bar",
  "codeoss.status-bar",
  "codeoss.activity-bar",
  "gui3.nested-activity",
  "codeoss.command-palette",
  "gui3.topology-canvas",
  "gui3.sequence-lanes",
  "gui3.simulator-console",
  "artcraft.layer-stack",
  "artcraft.shot-framer",
];
const rank = (id: string) => {
  const index = featured.indexOf(id);
  return index < 0 ? featured.length : index;
};
export const catalog = [...inherited, ...labs].sort(
  (a, b) => rank(a.id) - rank(b.id),
);
export const byId = new Map(catalog.map((entry) => [entry.id, entry]));
export const referenceCount = inherited.length;
export const authoredStateCount = inherited.reduce(
  (sum, entry) => sum + entry.states,
  0,
);
export const counts = Object.fromEntries(
  Object.keys(collectionLabels).map((id) => [
    id,
    id === "all"
      ? catalog.length
      : catalog.filter((e) => e.collection === id).length,
  ]),
) as Record<Collection, number>;
export const directoryHref = (family: Collection = "all") =>
  family === "all" ? "#view=directory" : "#view=directory&family=" + family;
export function entryHref(id: string, state?: string, tab?: string) {
  const p = new URLSearchParams({ container: id });
  if (state) p.set("state", state);
  if (tab && tab !== "preview") p.set("tab", tab);
  return "#" + p.toString();
}
export const searchMatch = (haystack: string, query: string) =>
  query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((word) => haystack.toLocaleLowerCase().includes(word));
export function matchEntry(entry: Entry, query: string) {
  return searchMatch(
    [
      entry.title,
      entry.id,
      entry.author,
      entry.pattern,
      entry.description,
      collectionLabels[entry.collection],
    ].join(" "),
    query,
  );
}
export function assertInventory() {
  if (
    byId.size !== catalog.length ||
    new Set(benchmark.map((row) => row.id)).size !== benchmark.length
  )
    throw Error("Duplicate inventory ID");
  for (const row of benchmark)
    if (!byId.has(row.target)) throw Error("Missing mapping for " + row.id);
  for (const node of containers) {
    if (
      !node.states.length ||
      new Set(node.states.map((s) => s.id)).size !== node.states.length
    )
      throw Error("Invalid states for " + node.id);
  }
}
