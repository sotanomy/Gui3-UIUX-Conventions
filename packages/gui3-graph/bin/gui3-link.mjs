#!/usr/bin/env node
// gui3-link · read the GUI3 DAG: build order, impact of a change, and peer-dependency drift against graph links.
//   gui3-link order | gui3-link impact <N05|@gui3/ux-core> | gui3-link check [--root DIR]
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dependants, topoOrder } from '../src/index.js';
import { findRoot } from '../scripts/validate-graph.mjs';

const [command = 'order', arg] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const at = process.argv.indexOf('--root');
const root = at >= 0 ? process.argv[at + 1] : findRoot(process.cwd()) ?? findRoot();
const graph = JSON.parse(readFileSync(join(root, 'packages/gui3-graph/graph.json'), 'utf8'));
const byId = new Map(graph.nodes.map(n => [n.id, n]));
const resolveId = key => graph.nodes.find(n => n.id === key || n.package === key || n.repo === key)?.id;

if (command === 'order') {
  for (const id of topoOrder(graph.nodes)) console.log(`${id}  ${byId.get(id).package}`);
} else if (command === 'impact') {
  const id = resolveId(arg);
  if (!id) { console.error('unknown node ' + arg); process.exit(2); }
  console.log(JSON.stringify({ node: id, package: byId.get(id).package, dependants: dependants(graph, id).map(d => byId.get(d).package) }, null, 2));
} else if (command === 'check') {
  // A package.json peer/dependency on another GUI3 package must be reachable through the node's graph links.
  const drift = [];
  for (const node of graph.nodes) {
    const file = join(root, node.directory, 'package.json');
    if (!existsSync(file)) continue;
    const pkg = JSON.parse(readFileSync(file, 'utf8'));
    // Declared = the node's links plus everything reachable through them (graph links are architectural, so a direct
    // peer on a transitive foundation such as @gui3/tokens is in scope).
    const reach = new Set(), walk = id => { for (const k of ['runtime', 'peer', 'dev']) for (const d of byId.get(id)?.links[k] ?? []) if (!reach.has(d)) { reach.add(d); walk(d); } };
    walk(node.id);
    const declared = new Set([...reach].map(id => byId.get(id)?.package));
    for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies })) {
      const target = graph.nodes.find(n => n.package === dep);
      if (target && !declared.has(dep)) drift.push(`${node.package} depends on ${dep} (${target.id}) without a graph link`);
    }
  }
  if (drift.length) { console.error(drift.join('\n')); process.exit(1); }
  console.log(`gui3-link check: ${graph.nodes.length} packages, package.json GUI3 dependencies all declared in the graph`);
} else {
  console.error('usage: gui3-link order | impact <node> | check');
  process.exit(2);
}
