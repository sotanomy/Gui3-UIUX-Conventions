#!/usr/bin/env node
/**
 * GUI3 Graph Validator & Topology Engine
 *
 * Checks:
 *  1. Unique Node IDs (N00..N99), repo names, and package names.
 *  2. All referenced link IDs exist and no self-links occur.
 *  3. Strict Acyclicity (DAG):
 *     - Runtime + Peer graph MUST be 100% acyclic (hard error).
 *     - Full graph (Runtime + Peer + Dev) checked for cycles (hard error under --strict).
 *  4. Delivery-independence guardrails:
 *     - N02 (gui3-icons) cannot depend on React/UI/CodeOSS nodes.
 *     - N10 (gui3-table) and N11 (gui3-charts) cannot depend on each other or CodeOSS (N15/N16).
 *  5. Computes topological build order and dependency depth levels.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_GRAPH_PATH = path.resolve(__dirname, "../graph.json");

export function loadGraph(graphPath = DEFAULT_GRAPH_PATH) {
  const raw = fs.readFileSync(graphPath, "utf8");
  return JSON.parse(raw);
}

export function buildIndex(graph) {
  const byId = new Map();
  const byRepo = new Map();
  for (const node of graph.nodes) {
    byId.set(node.id, node);
    byRepo.set(node.repo, node);
  }
  return { byId, byRepo };
}

export function resolveNode(graph, query) {
  const { byId, byRepo } = buildIndex(graph);
  if (byId.has(query)) return byId.get(query);
  if (byRepo.has(query)) return byRepo.get(query);
  const normalized = query.replace(/^@gui3\//, "gui3-");
  if (byRepo.has(normalized)) return byRepo.get(normalized);
  return null;
}

/**
 * Kahn's algorithm topological sort + cycle extraction.
 * Edge direction: upstream -> downstream (downstream depends on upstream).
 */
export function topoSort(graph, edgeTypes = ["runtime", "peer"]) {
  const inDegree = new Map();
  const adj = new Map();

  for (const node of graph.nodes) {
    inDegree.set(node.id, 0);
    adj.set(node.id, new Set());
  }

  for (const node of graph.nodes) {
    const deps = new Set();
    for (const kind of edgeTypes) {
      for (const depId of node.links?.[kind] ?? []) {
        deps.add(depId);
      }
    }
    for (const depId of deps) {
      if (!adj.has(depId)) continue;
      adj.get(depId).add(node.id);
      inDegree.set(node.id, inDegree.get(node.id) + 1);
    }
  }

  const queue = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }
  queue.sort();

  const order = [];
  const depth = new Map();
  for (const id of queue) depth.set(id, 0);

  while (queue.length > 0) {
    const current = queue.shift();
    order.push(current);
    const currentDepth = depth.get(current) ?? 0;

    for (const next of [...adj.get(current)].sort()) {
      const nextDeg = inDegree.get(next) - 1;
      inDegree.set(next, nextDeg);
      depth.set(next, Math.max(depth.get(next) ?? 0, currentDepth + 1));
      if (nextDeg === 0) {
        queue.push(next);
        queue.sort();
      }
    }
  }

  const cyclicNodes = graph.nodes
    .map((n) => n.id)
    .filter((id) => !order.includes(id));

  return {
    ok: cyclicNodes.length === 0,
    order,
    depth,
    cyclicNodes,
  };
}

/**
 * Compute direct and transitive downstream blast radius for a given node ID.
 */
export function getBlastRadius(graph, startId, edgeTypes = ["runtime", "peer", "dev"]) {
  const revAdj = new Map();
  for (const n of graph.nodes) revAdj.set(n.id, new Set());

  for (const node of graph.nodes) {
    for (const kind of edgeTypes) {
      for (const depId of node.links?.[kind] ?? []) {
        if (revAdj.has(depId)) revAdj.get(depId).add(node.id);
      }
    }
  }

  const direct = [...(revAdj.get(startId) ?? [])].sort();
  const visited = new Set([startId]);
  const stack = [...direct];
  const transitive = new Set();

  while (stack.length > 0) {
    const cur = stack.pop();
    if (visited.has(cur)) continue;
    visited.add(cur);
    transitive.add(cur);
    for (const nxt of revAdj.get(cur) ?? []) {
      if (!visited.has(nxt)) stack.push(nxt);
    }
  }

  return {
    direct,
    transitive: [...transitive].sort(),
  };
}

/**
 * Compute transitive upstream dependencies for a given node ID.
 */
export function getUpstreamClosure(graph, startId, edgeTypes = ["runtime", "peer"]) {
  const { byId } = buildIndex(graph);
  const visited = new Set([startId]);
  const result = new Set();
  const queue = [startId];

  while (queue.length > 0) {
    const curId = queue.shift();
    const node = byId.get(curId);
    if (!node) continue;
    for (const kind of edgeTypes) {
      for (const depId of node.links?.[kind] ?? []) {
        if (!visited.has(depId)) {
          visited.add(depId);
          result.add(depId);
          queue.push(depId);
        }
      }
    }
  }

  return [...result].sort();
}

export function validateGraph(graph, { strict = false } = {}) {
  const errors = [];
  const warnings = [];
  const seenIds = new Set();
  const seenRepos = new Set();
  const seenPkgs = new Set();

  for (const node of graph.nodes) {
    if (!/^N\d{2}$/.test(node.id)) {
      errors.push(`Invalid node ID format: "${node.id}" (expected N00..N99).`);
    }
    if (seenIds.has(node.id)) errors.push(`Duplicate node ID: ${node.id}`);
    if (seenRepos.has(node.repo)) errors.push(`Duplicate repo name: ${node.repo}`);
    if (seenPkgs.has(node.package)) errors.push(`Duplicate package name: ${node.package}`);
    seenIds.add(node.id);
    seenRepos.add(node.repo);
    seenPkgs.add(node.package);
  }

  const { byId } = buildIndex(graph);

  // Referential integrity & self-link check
  for (const node of graph.nodes) {
    for (const kind of ["runtime", "peer", "dev"]) {
      for (const depId of node.links?.[kind] ?? []) {
        if (!byId.has(depId)) {
          errors.push(`${node.id} (${node.repo}) links to unknown ${kind} node "${depId}".`);
        }
        if (depId === node.id) {
          errors.push(`${node.id} (${node.repo}) has a self-dependency (${kind}).`);
        }
      }
    }
  }

  // Architectural boundary checks
  const iconsUpstream = getUpstreamClosure(graph, "N02", ["runtime", "peer", "dev"]);
  const forbiddenForIcons = iconsUpstream.filter((id) => id !== "N01");
  if (forbiddenForIcons.length > 0) {
    errors.push(
      `Domain isolation violation: N02 (gui3-icons) must remain framework-agnostic, but depends on ${forbiddenForIcons.join(", ")}.`
    );
  }

  const tableUpstream = getUpstreamClosure(graph, "N10", ["runtime", "peer"]);
  if (tableUpstream.includes("N11") || tableUpstream.includes("N15") || tableUpstream.includes("N16")) {
    errors.push(
      `Delivery-independence violation: N10 (gui3-table) cannot depend on N11 (charts) or CodeOSS (N15/N16).`
    );
  }

  const chartsUpstream = getUpstreamClosure(graph, "N11", ["runtime", "peer"]);
  if (chartsUpstream.includes("N10") || chartsUpstream.includes("N15") || chartsUpstream.includes("N16")) {
    errors.push(
      `Delivery-independence violation: N11 (gui3-charts) cannot depend on N10 (table) or CodeOSS (N15/N16).`
    );
  }

  // Acyclicity checks
  const runtimePeerSort = topoSort(graph, ["runtime", "peer"]);
  if (!runtimePeerSort.ok) {
    errors.push(
      `CYCLE DETECTED in runtime/peer dependency graph involving: ${runtimePeerSort.cyclicNodes.join(", ")}`
    );
  }

  const fullSort = topoSort(graph, ["runtime", "peer", "dev"]);
  if (!fullSort.ok) {
    const msg = `CYCLE DETECTED in full (runtime+peer+dev) graph involving: ${fullSort.cyclicNodes.join(", ")}`;
    if (strict) errors.push(msg);
    else warnings.push(msg);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    runtimePeerSort,
    fullSort,
  };
}

// CLI entry when executed directly
const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  const strict = process.argv.includes("--strict");
  const graph = loadGraph();
  const result = validateGraph(graph, { strict });

  console.log(`\nGUI3 Graph Validation (${graph.nodes.length} flat nodes)`);
  console.log("=".repeat(52));

  if (result.warnings.length > 0) {
    console.log("\nWarnings:");
    for (const w of result.warnings) console.log(`  [WARN] ${w}`);
  }

  if (!result.ok) {
    console.error("\nValidation FAILED:");
    for (const e of result.errors) console.error(`  [ERROR] ${e}`);
    process.exit(1);
  }

  console.log("  [OK] Unique IDs, repos, and packages verified.");
  console.log("  [OK] Zero broken links or self-dependencies.");
  console.log("  [OK] Domain isolation verified (N02 icons, N10 table, N11 charts).");
  console.log("  [OK] Runtime + Peer graph is strictly acyclic (DAG).");
  if (result.fullSort.ok) {
    console.log("  [OK] Full graph (Runtime + Peer + Dev) is strictly acyclic (DAG).");
  }

  const { byId } = buildIndex(graph);
  console.log("\nTopological Build Order (Runtime + Peer):");
  for (const id of result.runtimePeerSort.order) {
    const n = byId.get(id);
    const lvl = result.runtimePeerSort.depth.get(id);
    console.log(`  L${lvl}  ${id}  ${n.repo.padEnd(22)}  (${n.package})`);
  }
  console.log("");
}
