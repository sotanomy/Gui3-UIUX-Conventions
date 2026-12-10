// GUI3-LAW-009 · sovereign @gui3/* namespace: no /(codeoss|vscode)/i spelling in a package name, package directory
// slug, a governed file name, a graph node or group, or site/. Upstream attribution belongs only in
// THIRD-PARTY-NOTICES.md and sbom/*.spdx.json; the deployed Pages bundle is scrubbed and audited by
// tools/pages/build-pages-bundle.mjs (scrubBundle + auditSovereignty).
// Vendored upstream atlas source kits keep their internal file names (renaming them breaks their own imports); they
// are listed in VENDORED and never deployed as-is.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

export const LEAK = /codeoss|vscode/i;
export const VENDORED = Object.freeze(["packages/gui3-containers/gui3-ui-container-atlas/", "packages/gui3-table/gui3-table-atlas/"]);
const ATTRIBUTION = /(?:^|\/)(?:THIRD-PARTY-NOTICES\.md|sbom\/[^/]+\.spdx\.json)$/;
const SKIP = new Set(["node_modules", "dist", ".git"]);

function* files(dir, root) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    const rel = relative(root, full).split(sep).join("/");
    if (VENDORED.some(v => rel.startsWith(v))) continue;
    if (statSync(full).isDirectory()) { yield rel + "/"; yield* files(full, root); } else yield rel;
  }
}

/** Every LAW-009 violation in a workspace root, as `path: reason` strings. */
export function findNamespaceLeaks(root) {
  const out = [];
  const pkgRoot = join(root, "packages");
  for (const dir of existsSync(pkgRoot) ? readdirSync(pkgRoot) : []) {
    if (LEAK.test(dir)) out.push(`packages/${dir}: package directory slug`);
    const manifest = join(pkgRoot, dir, "package.json");
    if (existsSync(manifest)) {
      const name = JSON.parse(readFileSync(manifest, "utf8")).name ?? "";
      if (LEAK.test(name)) out.push(`packages/${dir}/package.json: package name ${name}`);
    }
    const node = join(pkgRoot, dir, "node.graph.json");
    if (existsSync(node)) {
      const n = JSON.parse(readFileSync(node, "utf8"));
      for (const key of ["id", "package", "group", "directory"]) if (LEAK.test(String(n[key] ?? ""))) out.push(`packages/${dir}/node.graph.json: ${key} ${n[key]}`);
    }
  }
  for (const rel of files(pkgRoot, root)) if (LEAK.test(rel.split("/").filter(Boolean).pop()) && !ATTRIBUTION.test(rel)) out.push(`${rel}: file name`);
  const graph = join(root, "packages/gui3-graph/graph.json");
  if (existsSync(graph)) {
    const g = JSON.parse(readFileSync(graph, "utf8"));
    for (const key of Object.keys(g)) if (LEAK.test(key)) out.push(`packages/gui3-graph/graph.json: key ${key}`);
    for (const n of g.nodes ?? []) for (const key of ["id", "package", "group", "directory", "registry"]) if (LEAK.test(String(n[key] ?? ""))) out.push(`packages/gui3-graph/graph.json: ${n.id} ${key} ${n[key]}`);
  }
  for (const rel of files(join(root, "atlases/site"), root)) {
    if (LEAK.test(rel)) out.push(`${rel}: file name`);
    else if (!rel.endsWith("/") && LEAK.test(readFileSync(join(root, rel), "utf8"))) out.push(`${rel}: content`);
  }
  const catalog = join(root, "config/package-catalog.json");
  if (existsSync(catalog)) for (const p of JSON.parse(readFileSync(catalog, "utf8")).packages ?? []) {
    if (LEAK.test(p.name ?? "") || LEAK.test(p.directory ?? "")) out.push(`config/package-catalog.json: ${p.name}`);
  }
  return out;
}
