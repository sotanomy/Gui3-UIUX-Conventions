#!/usr/bin/env node
// GUI3-LAW-007 · `npm run verify:negative`: plant each deliberate fault in a scratch workspace and prove the real gate
// catches it, and prove the real repository is clean for the same rules. Exit 1 when a fault slips through.
//   node tools/governance/verify-negative.mjs [--fault raw-hex|raw-button|id-zero-drop|missing-node-graph|breakout-page|
//     leaked-namespace|private-link|root-absolute-asset] [--json]
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const load = rel => import(pathToFileURL(join(root, rel)).href);
const { verifyWorkspace } = await load("packages/gui3-design-governance/src/verify.js");
const { checkWorkspace } = await load("packages/gui3-graph/scripts/validate-graph.mjs");
const { findBreakoutPages, auditSovereignty } = await load("tools/pages/build-pages-bundle.mjs");
const { findNamespaceLeaks } = await load("tools/governance/sovereign-names.mjs");

const lt = "<";
const PANE = "packages/gui3-fault/atlas/pane.tsx";
const write = (dir, rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); };
const governRules = dir => verifyWorkspace(dir).findings.map(f => `${f.rule} ${f.path}`);

/** A scratch copy of the graph inputs: graph.json and each node's package.json, node.graph.json and registry. */
function graphWorkspace() {
  const dir = mkdtempSync(join(tmpdir(), "gui3-negative-graph-"));
  const graph = JSON.parse(readFileSync(join(root, "packages/gui3-graph/graph.json"), "utf8"));
  write(dir, "packages/gui3-graph/graph.json", JSON.stringify(graph));
  for (const node of graph.nodes) for (const rel of ["package.json", "node.graph.json", node.registry?.replace(/^\.\//, "")].filter(Boolean)) {
    const from = join(root, node.directory, rel);
    if (existsSync(from)) { mkdirSync(dirname(join(dir, node.directory, rel)), { recursive: true }); cpSync(from, join(dir, node.directory, rel)); }
  }
  return dir;
}

export const FAULTS = {
  "raw-hex": { law: "GUI3-LAW-004", rule: "GUI3-LAW-004/raw-color",
    plant: dir => write(dir, PANE, "export default () => " + lt + "div style={{ color: \"#" + "ff0000\" }} />;\n"),
    caught: dir => governRules(dir).some(r => r === `GUI3-LAW-004/raw-color ${PANE}`), clean: () => !governRules(root).some(r => r.startsWith("GUI3-LAW-004/raw-color")) },
  "raw-button": { law: "GUI3-LAW-004", rule: "GUI3-LAW-004/raw-control",
    plant: dir => write(dir, PANE, "export default () => " + lt + "button>Run" + lt + "/button>;\n"),
    caught: dir => governRules(dir).some(r => r === `GUI3-LAW-004/raw-control ${PANE}`), clean: () => !governRules(root).some(r => r.startsWith("GUI3-LAW-004/raw-control")) },
  "id-zero-drop": { law: "GUI3-LAW-005", rule: "GUI3-LAW-005/id-zero",
    plant: dir => write(dir, PANE, "export function pick(selectedId: number | null) { if (!" + "selectedId) return null; return selectedId; }\n"),
    caught: dir => governRules(dir).some(r => r === `GUI3-LAW-005/id-zero ${PANE}`), clean: () => !governRules(root).some(r => r.startsWith("GUI3-LAW-005/id-zero")) },
  "missing-node-graph": { law: "GUI3-LAW-002", rule: "validate-graph --strict",
    workspace: graphWorkspace,
    plant: dir => unlinkSync(join(dir, "packages/gui3-tree/node.graph.json")),
    caught: dir => checkWorkspace(dir, { strict: true }).problems.some(p => p.includes("gui3-tree") && p.includes("node.graph.json")),
    clean: () => checkWorkspace(root, { strict: true }).problems.length === 0 },
  "breakout-page": { law: "GUI3-LAW-001", rule: "GUI3-LAW-001/breakout",
    plant: dir => write(dir, "atlases/site/forms-atlas/index.html", "<!doctype html><title>Forms Atlas</title><style>main{max-width:960px}</style><main><ul class=\"cards\"><li><a href=\"x.html\">Forms</a></li></ul></main>\n"),
    caught: dir => findBreakoutPages(join(dir, "atlases/site")).some(p => p.startsWith("forms-atlas/index.html")) && governRules(dir).some(r => r.startsWith("GUI3-LAW-001/breakout atlases/site/forms-atlas")),
    clean: () => findBreakoutPages(join(root, "atlases/site")).length === 0 },
  "leaked-namespace": { law: "GUI3-LAW-009", rule: "sovereign @gui3/* namespace",
    plant: dir => write(dir, "packages/gui3-fault-bridge/package.json", JSON.stringify({ name: "@gui3/codeoss-fault-bridge", version: "0.0.0" })),
    caught: dir => findNamespaceLeaks(dir).some(p => p.includes("codeoss-fault-bridge")),
    clean: () => findNamespaceLeaks(root).length === 0 },
  "private-link": { law: "GUI3-LAW-010", rule: "no private github.com blob|tree link on Pages",
    plant: dir => write(dir, "atlases/site/standards/index.html", '<div class="gui3-root g3af-frame"><a href="https://github.com/duongtu-codex/Gui3-UIUX-Conventions/blob/main/README.md">README</a></div>'),
    caught: dir => auditSovereignty(join(dir, "atlases/site")).privateLinks.length === 1,
    clean: () => auditSovereignty(join(root, "atlases/site")).privateLinks.length === 0 },
  "root-absolute-asset": { law: "GUI3-LAW-010", rule: "base-path-safe asset URLs",
    plant: dir => write(dir, "boot.mjs", 'export const sheet = { href: "/tokens.css" };\n'),
    caught: dir => /["'`]\/(?:tokens\.css|pkg-src\/)/.test(readFileSync(join(dir, "boot.mjs"), "utf8")),
    clean: () => !/["'`]\/(?:tokens\.css|pkg-src\/)/.test(readFileSync(join(root, "packages/gui3-atlas-framework/component-atlas/shell/boot.mjs"), "utf8")) },
};

export function runFault(name) {
  const fault = FAULTS[name];
  const dir = fault.workspace ? fault.workspace() : mkdtempSync(join(tmpdir(), "gui3-negative-"));
  try {
    fault.plant(dir);
    return { fault: name, law: fault.law, rule: fault.rule, caught: fault.caught(dir), baselineClean: fault.clean() };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const argv = process.argv.slice(2);
  const at = argv.indexOf("--fault");
  const names = at >= 0 ? [argv[at + 1]] : Object.keys(FAULTS);
  const unknown = names.filter(n => !FAULTS[n]);
  if (unknown.length) { console.error(`unknown fault ${unknown.join(", ")}; choose ${Object.keys(FAULTS).join(", ")}`); process.exit(2); }
  const results = names.map(runFault);
  const failed = results.filter(r => !r.caught || !r.baselineClean);
  if (argv.includes("--json")) console.log(JSON.stringify({ ok: failed.length === 0, results }, null, 2));
  else for (const r of results) console.log(`${r.caught && r.baselineClean ? "caught" : "MISSED"}  ${r.fault.padEnd(19)} ${r.law} ${r.rule}${r.baselineClean ? "" : " (repository baseline is not clean)"}`);
  process.exit(failed.length ? 1 : 0);
}
