#!/usr/bin/env node
// GUI3-LAW-002 · validate graph.json and every packages/*/node.graph.json.
//   node packages/gui3-graph/scripts/validate-graph.mjs [--strict] [--root DIR] [--json]
// --strict: N00–N16 all present, every package directory under packages/ is a graph node with a node.graph.json equal to
// its graph entry, package.json names agree, registries exist, and the DAG is acyclic. Exit 1 on any problem.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { topoOrder, validateGraph } from '../src/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const strict = argv.includes('--strict');
const at = argv.indexOf('--root');

/** The workspace root: the nearest ancestor with packages/gui3-graph (works in the repository and in a staged copy). */
export function findRoot(start = here) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, 'packages', 'gui3-graph', 'graph.json'))) return dir;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export function checkWorkspace(root, { strict: isStrict = false } = {}) {
  const read = path => JSON.parse(readFileSync(path, 'utf8'));
  const graph = read(join(root, 'packages', 'gui3-graph', 'graph.json'));
  const manifests = new Map();
  const problems = [];
  for (const node of graph.nodes ?? []) {
    const dir = join(root, node.directory);
    const file = join(dir, 'node.graph.json');
    manifests.set(node.id, existsSync(file) ? read(file) : null);
    if (!isStrict) continue;
    if (!existsSync(join(dir, 'package.json'))) { problems.push(`${node.directory}: package.json is missing`); continue; }
    const pkg = read(join(dir, 'package.json'));
    if (pkg.name !== node.package) problems.push(`${node.directory}/package.json: name ${pkg.name} differs from graph package ${node.package}`);
    // A registry the package build generates (e.g. @gui3/tokens) may be absent from a fresh checkout.
    if (node.registry && !existsSync(join(dir, node.registry)) && !pkg.scripts?.build) problems.push(`${node.directory}: registry ${node.registry} is missing`);
  }
  problems.unshift(...validateGraph(graph, manifests, { strict: isStrict }));
  if (isStrict) {
    const listed = new Set((graph.nodes ?? []).map(n => n.directory));
    for (const name of readdirSync(join(root, 'packages')).sort()) {
      const dir = join(root, 'packages', name);
      if (!statSync(dir).isDirectory() || !existsSync(join(dir, 'package.json'))) continue;
      if (!listed.has('packages/' + name)) problems.push(`packages/${name}: not a node in graph.json`);
      if (!existsSync(join(dir, 'node.graph.json'))) problems.push(`packages/${name}/node.graph.json is missing`);
    }
  }
  return { graph, problems, order: problems.length ? [] : topoOrder(graph.nodes) };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const root = at >= 0 ? resolve(argv[at + 1]) : findRoot(process.cwd()) ?? findRoot();
  if (!root) { console.error('validate-graph: no packages/gui3-graph/graph.json above ' + process.cwd()); process.exit(2); }
  const { graph, problems, order } = checkWorkspace(root, { strict });
  if (argv.includes('--json')) console.log(JSON.stringify({ ok: problems.length === 0, strict, nodes: graph.nodes.length, order, problems }, null, 2));
  else if (problems.length) console.error(`validate-graph${strict ? ' --strict' : ''}: ${problems.length} problem(s)\n  ` + problems.join('\n  '));
  else console.log(`validate-graph${strict ? ' --strict' : ''}: ${graph.nodes.length} nodes OK · order ${order.join(' ')}`);
  process.exit(problems.length ? 1 : 0);
}
