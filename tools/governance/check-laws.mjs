#!/usr/bin/env node
// GUI3 constitution checker: one static verdict per law in .agent/CONSTITUTION.md (browser layers run in
// tests/functional/unified-workbench.test.mjs). `node tools/governance/check-laws.mjs [--law N] [--json]`.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const load = rel => import(pathToFileURL(join(root, rel)).href);
const read = rel => readFileSync(join(root, rel), "utf8");
const json = rel => JSON.parse(read(rel));
const [{ verifyWorkspace, PACKAGE_CONTRACT }, { checkWorkspace }, { checkCoverage }, { DEEP_LINKS }, { audit, contributionPatch }, negative] = await Promise.all([
  load("packages/gui3-design-governance/src/verify.js"), load("packages/gui3-graph/scripts/validate-graph.mjs"), load("packages/gui3-conventions-coverage/src/index.js"),
  load("packages/gui3-gallery/workbench/routes.mjs"), load("packages/gui3-workbench/scripts/seam-audit.mjs"), load("tools/governance/verify-negative.mjs")]);
const [{ findNamespaceLeaks }, { CANONICAL_ROUTES }, { LEAVES }] = await Promise.all([load("tools/governance/sovereign-names.mjs"),
  load("tools/pages/build-pages-bundle.mjs"), load("tools/pages/legacy-content.mjs")]);
const findings = verifyWorkspace(root).findings;
const byRule = prefix => findings.filter(f => f.rule.startsWith(prefix)).map(f => `${f.rule} ${f.path}${f.line ? ":" + f.line : ""}`);
const packages = readdirSync(join(root, "packages")).filter(d => existsSync(join(root, "packages", d, "package.json"))).sort();
const REQUIRED_ROUTES = ["", "icons-atlas/", "patterns-atlas/", "workbench-reviewer/", "component-atlas/", "containers/", "forms-atlas/", "table-atlas/",
  "charts-atlas/", "tree-atlas/", "primitives-atlas/", "tokens-atlas/", "qa-conformance/", "standards/", "graph-atlas/", "governance-atlas/"];

export const LAWS = {
  1: () => [
    ...(/class="gui3-root g3af-frame"/.test(read("atlases/site/index.html")) ? [] : ["atlases/site/index.html does not mount .gui3-root.g3af-frame"]),
    ...readdirSync(join(root, "atlases/site")).filter(f => f !== "index.html").map(f => `atlases/site/${f}: only the workbench template may live in atlases/site/`),
    ...REQUIRED_ROUTES.filter(r => !(r in DEEP_LINKS)).map(r => `deep link /${r} is not routed into the workbench`),
    ...byRule("GUI3-LAW-001"),
  ],
  2: () => {
    const catalog = json("config/package-catalog.json");
    return [
      ...(packages.length === 23 ? [] : [`expected 23 packages, found ${packages.length}`]),
      ...checkWorkspace(root, { strict: true }).problems,
      ...byRule("GUI3-LAW-002"),
      ...(catalog.packages.length === packages.length ? [] : [`catalog lists ${catalog.packages.length} of ${packages.length} packages`]),
      ...catalog.packages.filter(p => !/^[0-9a-f]{64}$/.test(p.packageSha256 ?? "") || !/^[0-9a-f]{64}$/.test(p.packedSha256 ?? "")).map(p => `${p.name}: packageSha256/packedSha256 missing (python3 -m tools.build.packages --write-catalog)`),
      ...packages.flatMap(d => PACKAGE_CONTRACT.filter(f => !existsSync(join(root, "packages", d, f))).map(f => `packages/${d}: missing ${f}`)),
    ];
  },
  3: () => {
    const fonts = [];
    const walk = (dir, rel) => { for (const n of readdirSync(dir)) { if (n === "node_modules" || n === "dist") continue; const p = join(dir, n); if (statSync(p).isDirectory()) walk(p, `${rel}/${n}`); else if (/\.(woff2?|ttf|otf)$/.test(n)) fonts.push(`${rel}/${n}`); } };
    walk(join(root, "packages"), "packages");
    return [
      ...fonts.filter(f => !f.startsWith("packages/gui3-icons/fonts/")).map(f => `${f}: icon/font binary outside @gui3/icons`),
      ...(/from '@gui3\/icons\/svg'/.test(read("packages/gui3-ux-core/src/icon-data/commercial-paths.js")) ? [] : ["@gui3/ux-core commercial paths are not derived from @gui3/icons"]),
      ...byRule("GUI3-LAW-003"),
    ];
  },
  4: () => byRule("GUI3-LAW-004"),
  5: () => [...byRule("GUI3-LAW-005"), ...(/Escape/.test(read("tests/functional/unified-workbench.test.mjs")) ? [] : ["no Escape focus-return journey"])],
  6: () => {
    const scripts = json("package.json").scripts;
    const readme = read("README.md");
    return [
      ...(scripts["verify:workbench"]?.includes("unified-workbench.test.mjs") ? [] : ["npm run verify:workbench is not wired"]),
      ...(scripts["verify:all"]?.includes("verify:workbench") ? [] : ["verify:all does not run verify:workbench"]),
      ...["workbench-light", "workbench-dark", "icons-atlas", "table-charts", "workbench-reviewer"].filter(s => !readme.includes(s)).map(s => `README has no ${s} screenshot`),
    ];
  },
  7: () => [...checkCoverage(), ...Object.keys(negative.FAULTS).map(negative.runFault).filter(r => !r.caught || !r.baselineClean).map(r => `verify:negative missed ${r.fault}`)],
  8: () => {
    const seams = json("packages/gui3-workbench/fork/core-seams.json");
    const result = audit([...contributionPatch(join(root, "packages/gui3-workbench")), ...seams.corePatch], seams);
    const sync = json(".github/gdrive-sync.json");
    return [...result.problems, ...(sync.post_files_calls_allowed === 0 ? [] : ["Drive sync allows POST /files"]),
      ...["zip", "info", "catalog", "sums", "action_pack"].filter(s => !sync.latest?.slots?.[s]?.url).map(s => `releases/latest slot ${s} has no pre-allocated file`)];
  },
  9: () => findNamespaceLeaks(root),
  10: () => {
    const scripts = json("package.json").scripts;
    const shell = ["boot.mjs", "main.mjs"].map(f => `packages/gui3-atlas-framework/component-atlas/shell/${f}`);
    return [
      ...(CANONICAL_ROUTES.length === 38 ? [] : [`expected 38 canonical Pages routes, found ${CANONICAL_ROUTES.length}`]),
      ...(LEAVES.length === 22 ? [] : [`expected 22 legacy .html leaves, found ${LEAVES.length}`]),
      ...(scripts["verify:pages-full-tree"]?.includes("pages-full-tree-crawler.test.mjs") ? [] : ["npm run verify:pages-full-tree is not wired"]),
      ...(scripts["verify:all"]?.includes("verify:pages-full-tree") ? [] : ["verify:all does not run verify:pages-full-tree"]),
      ...shell.filter(f => existsSync(join(root, f)) && /["'`]\/(?:tokens\.css|pkg-src\/)/.test(read(f))).map(f => `${f}: root-absolute asset URL breaks the /<repo>/ sub-path`),
    ];
  },
};

const isMain = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (isMain) {
  const argv = process.argv.slice(2);
  const at = argv.indexOf("--law");
  const ids = at >= 0 ? [Number(argv[at + 1])] : Object.keys(LAWS).map(Number);
  const results = ids.map(id => ({ law: `GUI3-LAW-${String(id).padStart(3, "0")}`, problems: LAWS[id]() }));
  if (argv.includes("--json")) console.log(JSON.stringify({ ok: results.every(r => !r.problems.length), results }, null, 2));
  else for (const r of results) console.log(`${r.problems.length ? "FAIL" : "ok  "} ${r.law}${r.problems.length ? "\n  " + r.problems.slice(0, 20).join("\n  ") : ""}`);
  process.exit(results.every(r => !r.problems.length) ? 0 : 1);
}
