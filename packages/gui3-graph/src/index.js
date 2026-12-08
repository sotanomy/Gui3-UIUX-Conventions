// @gui3/graph 1.0.0 · N00: the GUI3 package DAG. Pure functions over graph.json and each package's node.graph.json
// (no filesystem access here, so the same checks run in Node, the browser workbench and the gallery).

export const NODE_ID = /^(?:N(?:0\d|1[0-6])|C0[1-9])$/;
export const LINK_KINDS = Object.freeze(['runtime', 'peer', 'dev']);
export const GROUPS = Object.freeze(['meta', 'assets', 'ux-ui', 'engines', 'tooling', 'codeoss', 'companion']);

/** Structural problems of one node.graph.json manifest (empty array = valid). */
export function validateNode(node, where = node?.id ?? '?') {
  const problems = [];
  const add = text => problems.push(`${where}: ${text}`);
  if (!node || typeof node !== 'object') return [`${where}: manifest is not an object`];
  if (!NODE_ID.test(node.id ?? '')) add(`invalid id ${JSON.stringify(node.id)}`);
  if (typeof node.package !== 'string' || !/^(?:@gui3\/[a-z0-9-]+|vscode-gui3-icons)$/.test(node.package)) add(`invalid package ${JSON.stringify(node.package)}`);
  if (typeof node.repo !== 'string' || !node.repo) add('missing repo');
  if (!GROUPS.includes(node.group)) add(`unknown group ${JSON.stringify(node.group)}`);
  if (!Array.isArray(node.gates) || node.gates.some(g => typeof g !== 'string')) add('gates must be a string array');
  if (typeof node.deliveryIndependent !== 'boolean') add('deliveryIndependent must be boolean');
  if (!node.links || typeof node.links !== 'object') add('missing links');
  else for (const kind of LINK_KINDS) {
    const list = node.links[kind];
    if (!Array.isArray(list)) { add(`links.${kind} must be an array`); continue; }
    for (const id of list) if (!NODE_ID.test(id)) add(`links.${kind} has invalid id ${JSON.stringify(id)}`);
    if (new Set(list).size !== list.length) add(`links.${kind} repeats an id`);
    if (list.includes(node.id)) add(`links.${kind} references itself`);
  }
  if (node.registry !== null && (typeof node.registry !== 'string' || !node.registry.startsWith('./registry/'))) add('registry must be null or ./registry/<slug>.registry.json');
  return problems;
}

/** Topological order over every link kind; throws with the cycle when there is one. ID-sorted for determinism. */
export function topoOrder(nodes) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const state = new Map(), order = [];
  const visit = (id, path) => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) throw new Error('cycle: ' + [...path, id].join(' -> '));
    state.set(id, 1);
    const node = byId.get(id);
    for (const dep of LINK_KINDS.flatMap(k => node?.links?.[k] ?? []).sort()) if (byId.has(dep)) visit(dep, [...path, id]);
    state.set(id, 2);
    order.push(id);
  };
  for (const id of [...byId.keys()].sort()) visit(id, []);
  return order;
}

/**
 * Whole-graph verdict. `graph` is graph.json; `manifests` maps node id -> the package's own node.graph.json (or null when
 * the package has none). `strict` also requires every graph node to have a manifest equal to its graph entry and every
 * N00–N16 id to be present.
 */
export function validateGraph(graph, manifests = new Map(), { strict = false } = {}) {
  const problems = [];
  if (!graph || graph.schema !== 'gui3/graph/v1' || !Array.isArray(graph.nodes)) return ['graph.json: schema must be gui3/graph/v1 with a nodes array'];
  const ids = graph.nodes.map(n => n.id);
  for (const id of ids.filter((id, i) => ids.indexOf(id) !== i)) problems.push(`graph.json: duplicate id ${id}`);
  const packages = graph.nodes.map(n => n.package);
  for (const p of packages.filter((p, i) => packages.indexOf(p) !== i)) problems.push(`graph.json: duplicate package ${p}`);
  const known = new Set(ids);
  for (const node of graph.nodes) {
    problems.push(...validateNode(node, `graph.json ${node.id}`));
    for (const kind of LINK_KINDS) for (const dep of node.links?.[kind] ?? []) if (!known.has(dep)) problems.push(`graph.json ${node.id}: links.${kind} -> unknown node ${dep}`);
    if (typeof node.directory !== 'string' || !/^packages\/[a-z0-9-]+$/.test(node.directory)) problems.push(`graph.json ${node.id}: invalid directory`);
    if (node.group === 'companion' && !node.id.startsWith('C')) problems.push(`graph.json ${node.id}: companion packages use C01-C09 ids`);
  }
  try { topoOrder(graph.nodes); } catch (error) { problems.push('graph.json: ' + error.message); }
  if (strict) {
    for (let i = 0; i <= 16; i++) { const id = 'N' + String(i).padStart(2, '0'); if (!known.has(id)) problems.push(`graph.json: DAG node ${id} is missing`); }
    for (const node of graph.nodes) {
      const manifest = manifests.get(node.id);
      if (!manifest) { problems.push(`${node.directory}/node.graph.json is missing`); continue; }
      problems.push(...validateNode(manifest, `${node.directory}/node.graph.json`));
      for (const key of ['id', 'package', 'group', 'deliveryIndependent', 'registry']) {
        if (JSON.stringify(manifest[key]) !== JSON.stringify(node[key])) problems.push(`${node.directory}/node.graph.json: ${key} differs from graph.json`);
      }
      for (const kind of LINK_KINDS) {
        if (JSON.stringify([...(manifest.links?.[kind] ?? [])].sort()) !== JSON.stringify([...(node.links?.[kind] ?? [])].sort())) problems.push(`${node.directory}/node.graph.json: links.${kind} differs from graph.json`);
      }
    }
  }
  return problems;
}

/** Direct and transitive dependants of a node, for impact analysis (`gui3-link --impact N05`). */
export function dependants(graph, id) {
  const out = new Set();
  const walk = target => { for (const n of graph.nodes) if (LINK_KINDS.some(k => n.links[k].includes(target)) && !out.has(n.id)) { out.add(n.id); walk(n.id); } };
  walk(id);
  return [...out].sort();
}
