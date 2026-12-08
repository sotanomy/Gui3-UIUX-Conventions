// The single GUI3 workbench: its 23 package editors and the deep links that open them. Shared by the browser app,
// the Pages bundle builder and the tests (plain ESM, no DOM).
export const PACKAGES = Object.freeze([
  { dir: "gui3-gallery", name: "@gui3/gallery", node: "N14", title: "Welcome · Gallery", group: "Workbench", icon: "home" },
  { dir: "gui3-graph", name: "@gui3/graph", node: "N00", title: "Graph", group: "Foundation", icon: "type-hierarchy" },
  { dir: "gui3-standards", name: "@gui3/standards", node: "N01", title: "Standards", group: "Foundation", icon: "law" },
  { dir: "gui3-icons", name: "@gui3/icons", node: "N02", title: "Icons Atlas", group: "Foundation", icon: "symbol-misc" },
  { dir: "gui3-tokens", name: "@gui3/tokens", node: "N03", title: "Tokens", group: "Foundation", icon: "symbol-color" },
  { dir: "gui3-lint", name: "@gui3/lint", node: "N04", title: "Lint", group: "Foundation", icon: "checklist" },
  { dir: "gui3-ux-core", name: "@gui3/ux-core", node: "N05", title: "UX Core", group: "Components", icon: "circuit-board" },
  { dir: "gui3-primitives", name: "@gui3/primitives", node: "N06", title: "Primitives", group: "Components", icon: "symbol-class" },
  { dir: "gui3-containers", name: "@gui3/containers", node: "N07", title: "Containers", group: "Components", icon: "layout" },
  { dir: "gui3-tree", name: "@gui3/tree", node: "N08", title: "Tree", group: "Components", icon: "list-tree" },
  { dir: "gui3-forms", name: "@gui3/forms", node: "N09", title: "Forms", group: "Components", icon: "symbol-field" },
  { dir: "gui3-table", name: "@gui3/table", node: "N10", title: "Table", group: "Data engines", icon: "table" },
  { dir: "gui3-charts", name: "@gui3/charts", node: "N11", title: "Charts", group: "Data engines", icon: "graph" },
  { dir: "gui3-patterns", name: "@gui3/patterns", node: "N12", title: "Patterns", group: "Data engines", icon: "layers" },
  { dir: "gui3-qa", name: "@gui3/qa", node: "N13", title: "QA Conformance", group: "Quality", icon: "beaker" },
  { dir: "gui3-host-bridge", name: "@gui3/host-bridge", node: "N15", title: "Host Bridge", group: "Host", icon: "plug" },
  { dir: "gui3-workbench", name: "@gui3/workbench", node: "N16", title: "Workbench Host", group: "Host", icon: "vm" },
  { dir: "gui3-atlas-framework", name: "@gui3/atlas-framework", node: "C01", title: "Component Atlas", group: "Companions", icon: "inspect" },
  { dir: "gui3-echarts-offline-bridge", name: "@gui3/echarts-offline-bridge", node: "C02", title: "ECharts Bridge", group: "Companions", icon: "pie-chart" },
  { dir: "gui3-product-icons", name: "@gui3/product-icons", node: "C03", title: "Product Icons", group: "Companions", icon: "extensions" },
  { dir: "gui3-workbench-reviewer", name: "@gui3/workbench-reviewer", node: "C04", title: "Workbench Reviewer", group: "Quality", icon: "eye" },
  { dir: "gui3-conventions-coverage", name: "@gui3/conventions-coverage", node: "C05", title: "Coverage", group: "Quality", icon: "pass" },
  { dir: "gui3-design-governance", name: "@gui3/design-governance", node: "C06", title: "Governance", group: "Quality", icon: "shield" },
]);

/** Deep link (Pages sub-path) -> package editor opened and preselected in the explorer. "" is the workbench root. */
export const DEEP_LINKS = Object.freeze({
  "": "gui3-gallery", "icons-atlas/": "gui3-icons", "patterns-atlas/": "gui3-patterns", "workbench-reviewer/": "gui3-workbench-reviewer",
  "component-atlas/": "gui3-atlas-framework", "containers/": "gui3-containers", "forms-atlas/": "gui3-forms", "table-atlas/": "gui3-table",
  "charts-atlas/": "gui3-charts", "tree-atlas/": "gui3-tree", "primitives-atlas/": "gui3-primitives", "tokens-atlas/": "gui3-tokens",
  "qa-conformance/": "gui3-qa", "standards/": "gui3-standards", "master-detail/": "gui3-patterns", "graph-atlas/": "gui3-graph",
  "governance-atlas/": "gui3-design-governance", "graph/": "gui3-graph",
  "governance/": "gui3-design-governance", "coverage/": "gui3-conventions-coverage", "host-workbench/": "gui3-workbench",
  "uiux-containers/": "gui3-containers",
});

export const THEMES = Object.freeze([["light", "GitHub Light Default"], ["dark", "One Dark Pro"], ["hc-light", "High Contrast Light"], ["hc-dark", "High Contrast Dark"]]);
export const PROFILE_AXES = Object.freeze({ theme: THEMES.map(t => t[0]), density: ["compact", "comfortable"], activity: ["regular", "compact"], tabs: ["regular", "compact", "wrapped"] });
export const DEFAULT_PROFILE = Object.freeze({ theme: "light", density: "compact", activity: "regular", tabs: "regular" });

/** 48 profiles, index order theme > density > activity > tabs (matches @gui3/workbench allProfiles()). */
export function profiles() {
  const out = [];
  for (const theme of PROFILE_AXES.theme) for (const density of PROFILE_AXES.density) for (const activity of PROFILE_AXES.activity) for (const tabs of PROFILE_AXES.tabs) out.push({ theme, density, activity, tabs });
  return out;
}
export const profileIndex = p => profiles().findIndex(q => q.theme === p.theme && q.density === p.density && q.activity === p.activity && q.tabs === p.tabs);

/** `#pkg=gui3-icons&theme=dark&density=compact&activity=regular&tabs=wrapped` <-> state. Unknown values fall back. */
export function parseHash(hash) {
  const params = new URLSearchParams(String(hash).replace(/^#/, ""));
  const pick = (key, allowed, fallback) => (allowed.includes(params.get(key)) ? params.get(key) : fallback);
  const pkg = PACKAGES.some(p => p.dir === params.get("pkg")) ? params.get("pkg") : null;
  return { pkg, profile: { theme: pick("theme", PROFILE_AXES.theme, DEFAULT_PROFILE.theme), density: pick("density", PROFILE_AXES.density, DEFAULT_PROFILE.density),
    activity: pick("activity", PROFILE_AXES.activity, DEFAULT_PROFILE.activity), tabs: pick("tabs", PROFILE_AXES.tabs, DEFAULT_PROFILE.tabs) } };
}
export function formatHash(pkg, profile) {
  const params = new URLSearchParams();
  if (pkg !== null) params.set("pkg", pkg);
  for (const [k, v] of Object.entries(profile)) if (v !== DEFAULT_PROFILE[k]) params.set(k, v);
  const text = params.toString();
  return text ? `#${text}` : "";
}
