// @gui3/gallery 0.13.0 · N14 federated registry, copy-code `gui3 add`, llms-full.txt and the Figma DTCG exporter.
// Node-only (reads the workspace); the workbench host app lives in ../workbench and receives this data at build time.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const posixRel = (from, to) => relative(from, to).split(sep).join('/');
export const GALLERY_VERSION = '0.13.0';
const SOURCE_EXT = ['.tsx', '.ts', '.js', '.mjs'];

/** Every workspace package under packages/ with its manifest, DAG node and registry file. */
export function workspacePackages(root) {
  const dir = join(root, 'packages');
  return readdirSync(dir).sort().filter(name => existsSync(join(dir, name, 'package.json'))).map(name => {
    const base = join(dir, name);
    const pkg = readJson(join(base, 'package.json'));
    const node = existsSync(join(base, 'node.graph.json')) ? readJson(join(base, 'node.graph.json')) : null;
    const registryRel = node?.registry ?? (existsSync(join(base, 'registry')) ? readdirSync(join(base, 'registry')).filter(f => f.endsWith('.registry.json')).map(f => `./registry/${f}`)[0] : null);
    const registryFile = registryRel && existsSync(join(base, registryRel)) ? join(base, registryRel) : null;
    return { name: pkg.name, version: pkg.version, directory: `packages/${name}`, description: pkg.description ?? '', node: node?.id ?? null,
      group: node?.group ?? null, registry: registryFile ? posixRel(root, registryFile) : null, registryData: registryFile ? readJson(registryFile) : null,
      exports: Object.keys(pkg.exports ?? {}), base };
  });
}

function findSource(base, name) {
  const hits = [];
  const walk = dir => { for (const entry of readdirSync(dir)) { const full = join(dir, entry); if (statSync(full).isDirectory()) walk(full); else if (SOURCE_EXT.some(ext => entry === name + ext)) hits.push(full); } };
  if (existsSync(join(base, 'src'))) walk(join(base, 'src'));
  return hits.sort((a, b) => a.length - b.length)[0] ?? null;
}

/** Items of one registry: `entries[]` (components, mechanics, CLIs) or `tokens[]` for @gui3/tokens. */
function registryItems(pkg, root) {
  const data = pkg.registryData;
  if (!data) return [];
  const entries = Array.isArray(data.entries) ? data.entries : Array.isArray(data.tokens) ? data.tokens.map(t => ({ name: t.name, kind: 'token', css: t.css })) : [];
  return entries.filter(e => typeof e.name === 'string').map(e => {
    const source = e.kind === 'token' ? null : findSource(pkg.base, e.name.replace(/[^\w-].*$/, ''));
    return { id: `${pkg.name}/${e.name}`, name: e.name, package: pkg.name, version: pkg.version, kind: e.kind ?? 'entry',
      import: e.kind === 'token' ? e.css : `import { ${/^[A-Za-z_$][\w$]*$/.test(e.name) ? e.name : '…'} } from "${pkg.name}${e.subpath ? e.subpath.slice(1) : (e.entry && e.entry !== '.' && !e.entry.includes('/bin') && !e.entry.startsWith('bin') ? e.entry.slice(1) : '')}";`,
      source: source ? posixRel(root, source) : null };
  });
}

/** N14 federated index: one record per package plus every registry item. Deterministic (no timestamps). */
export function federateRegistries(root) {
  const packages = workspacePackages(root);
  const items = packages.flatMap(p => registryItems(p, root));
  return {
    schema: 'gui3/gallery-index/v1', package: '@gui3/gallery', version: GALLERY_VERSION, gallery: GALLERY_VERSION,
    packages: packages.map(({ name, version, directory, description, node, group, registry, exports }) => ({ name, version, directory, node, group, registry, exports: exports.length, description })),
    items, counts: { packages: packages.length, items: items.length },
  };
}

/** Plan for `gui3 add <item>`: files copied into `<target>/<name>/` and packages to install. Never writes. */
export function planAdd(index, query, { target = 'src/gui3' } = {}) {
  const q = query.toLowerCase();
  const item = index.items.find(i => i.id.toLowerCase() === q) ?? index.items.find(i => i.name.toLowerCase() === q);
  if (!item) {
    const near = index.items.filter(i => i.name.toLowerCase().includes(q)).slice(0, 5).map(i => i.id);
    return { ok: false, query, message: `no registry item named "${query}"`, suggestions: near };
  }
  const files = item.source ? [{ from: item.source, to: `${target}/${item.name}/${item.source.split('/').pop()}` }] : [];
  return { ok: true, item: item.id, kind: item.kind, install: [`${item.package}@${item.version}`], files, import: item.import };
}

/** llms-full.txt: one plain-text corpus of every package README, AGENTS.md and registry item for LLM context. */
export function buildLlmsFull(root, index = federateRegistries(root)) {
  const parts = [`# GUI3 UI/UX Conventions · llms-full.txt (gallery ${GALLERY_VERSION})`, '', `${index.counts.packages} packages, ${index.counts.items} registry items.`, ''];
  for (const p of index.packages) {
    parts.push(`## ${p.name} ${p.version}${p.node ? ` (${p.node})` : ''}`, '', p.description, '');
    for (const doc of ['README.md', 'AGENTS.md']) {
      const file = join(root, p.directory, doc);
      if (existsSync(file)) parts.push(`### ${doc}`, '', readFileSync(file, 'utf8').trim().slice(0, 6000), '');
    }
    const items = index.items.filter(i => i.package === p.name);
    if (items.length) parts.push('### Registry items', '', ...items.map(i => `- ${i.name} (${i.kind}): ${i.import}`), '');
  }
  return parts.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

/** Figma / Tokens Studio DTCG export of the N03 token registry: `gui3.<group>.<name>` with per-mode $extensions. */
export function exportDtcg(tokensRegistry) {
  const out = { $schema: 'https://design-tokens.github.io/community-group/format/', gui3: {} };
  for (const t of tokensRegistry.tokens ?? []) {
    const group = (out.gui3[t.group ?? 'misc'] ??= {});
    const type = t.type === 'dimension' ? 'dimension' : t.type === 'color' ? 'color' : t.type ?? 'string';
    group[t.name] = { $type: type, $value: t.fallback ?? null, ...(t.description ? { $description: t.description } : {}),
      $extensions: { 'gui3.css': t.css, ...(t.modes ? { 'gui3.modes': t.modes } : {}), ...(t.host?.length ? { 'gui3.host': t.host } : {}) } };
  }
  return out;
}
