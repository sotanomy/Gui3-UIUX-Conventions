import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const production = ['app', 'features', 'shared-ui', 'core', 'tokens'];
const json = name => JSON.parse(readFileSync(name, 'utf8'));

function layerOwners(policy) {
  const owners = new Map();
  for (const layer of [...production, 'tooling']) {
    if (!policy[layer]) throw new Error('Missing architecture layer ' + layer + ' in tools/consistency/package-layers.json.');
    for (const key of [...policy[layer].nodes, ...policy[layer].identities]) {
      if (owners.has(key)) throw new Error('Multiple architecture layers for ' + key + ' in tools/consistency/package-layers.json.');
      owners.set(key, layer);
    }
  }
  return owners;
}

function dependencyName(key, version) {
  return /^npm:(@gui3\/[^@/]+)(?:@|$)/.exec(version)?.[1] ?? key;
}

export function checkBoundaries(packages, policy) {
  const owners = layerOwners(policy);
  const byName = new Map(packages.map(p => [p.name, p]));
  const graph = new Map();
  const issues = [];
  const layer = p => owners.get(p.name) ?? owners.get(p.node);
  for (const pkg of packages) {
    const fromLayer = layer(pkg);
    if (!fromLayer) {
      issues.push(`[ARCH-01] GAP: map ${pkg.name} (${pkg.directory}/package.json) to its architecture layer. Hint: Add ${pkg.node ?? pkg.name} to tools/consistency/package-layers.json.`);
    }
    const edges = new Set();
    const manifest = pkg.manifest;
    const deps = { ...manifest.dependencies, ...manifest.optionalDependencies, ...manifest.peerDependencies };
    for (const [key, version] of Object.entries(deps)) {
      const name = dependencyName(key, version);
      if (!name.startsWith('@gui3/')) continue;
      const dest = byName.get(name);
      if (!dest) {
        const optional = Object.hasOwn(manifest.optionalDependencies ?? {}, key) ||
          manifest.peerDependenciesMeta?.[key]?.optional === true;
        if (!optional) {
          issues.push(`[ARCH-01] GAP: ${pkg.directory}/package.json depends on unclassified ${name}. Hint: Register ${name} in config/package-catalog.json or mark an external peer optional.`);
        }
        continue;
      }
      edges.add(name);
      const toLayer = layer(dest);
      if (!fromLayer || !toLayer || fromLayer === 'tooling') continue;
      const isSiblingFeature = fromLayer === 'features' && toLayer === 'features';
      if (isSiblingFeature || toLayer === 'tooling' || production.indexOf(toLayer) < production.indexOf(fromLayer)) {
        issues.push(`[ARCH-01] ${pkg.directory}/package.json: ${pkg.name} (${fromLayer}) -> ${name} (${toLayer}). Hint: Direct dependencies downward across app -> features -> shared-ui -> core -> tokens and coordinate sibling features via the host.`);
      }
    }
    graph.set(pkg.name, edges);
  }
  const complete = new Set();
  const active = new Set();
  function visit(node, path) {
    if (complete.has(node)) return;
    if (active.has(node)) {
      const cycle = [...path.slice(path.indexOf(node)), node].join(' -> ');
      const culprit = byName.get(node)?.directory ? `${byName.get(node).directory}/package.json` : node;
      issues.push(`[ARCH-01] ${culprit}: Runtime dependency cycle: ${cycle}. Hint: Break the upward or mutual @gui3/* manifest dependency.`);
      return;
    }
    active.add(node);
    for (const next of graph.get(node)) visit(next, [...path, node]);
    active.delete(node);
    complete.add(node);
  }
  for (const node of graph.keys()) visit(node, []);
  return issues;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  if (args.length) {
    if (args.length === 2 && args[0] === '--root' && args[1]) {
      root = resolve(args[1]);
    } else {
      console.error('Usage: node tools/consistency/check-boundaries.mjs [--root PATH]');
      process.exitCode = 2;
      process.exit(2);
    }
  }
  try {
    const catalog = json(join(root, 'config/package-catalog.json')).packages;
    const packages = catalog.map(entry => ({ ...entry, manifest: json(join(root, entry.directory, 'package.json')) }));
    const issues = checkBoundaries(packages, json(join(root, 'tools/consistency/package-layers.json')));
    for (const issue of issues) console.error(issue);
    if (issues.length) process.exitCode = 1;
    else console.log('Checked product and peer dependency layers and cycles for ' + packages.length + ' selected package manifests.');
  } catch (error) {
    console.error('[ARCH-01] ' + error.message);
    process.exitCode = 1;
  }
}
