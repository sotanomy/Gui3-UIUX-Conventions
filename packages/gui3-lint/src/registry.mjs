import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const baseline = fileURLToPath(new URL('../data/', import.meta.url));
const cache = new Map();

function source(cwd, configured, candidates, fallback) {
  if (configured) return resolve(cwd, configured);
  const requireFromProject = createRequire(join(cwd, 'package.json'));
  for (const candidate of candidates) {
    try { return requireFromProject.resolve(candidate); }
    catch (error) {
      if (!['MODULE_NOT_FOUND', 'ERR_PACKAGE_PATH_NOT_EXPORTED'].includes(error.code)) throw error;
    }
  }
  return join(baseline, fallback);
}

function read(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (error) { throw new Error(`Cannot load GUI3 registry ${path}: ${error.message}`); }
}

function entries(rows, key, kind, path) {
  if (!Array.isArray(rows) || !rows.length) throw new Error(`No ${kind} entries in ${path}`);
  const map = new Map();
  for (const row of rows) {
    const name = typeof row === 'string' ? row : key(row);
    if (typeof name !== 'string' || !name || map.has(name))
      throw new Error(`Invalid or duplicate ${kind} identifier "${name}" in ${path}`);
    const deprecated = row.deprecated || row.status === 'deprecated';
    const replacement = row.replacement || row.replacedBy || deprecated?.replacement;
    map.set(name, { deprecated: Boolean(deprecated), replacement });
  }
  return map;
}

export function loadRegistries(cwd = process.cwd(), options = {}) {
  cwd = resolve(cwd);
  const paths = {
    tokens: source(cwd, options.tokens, ['@gui3/tokens/registry', '@gui3/tokens/registry/tokens.registry.json'], 'tokens.json'),
    icons: source(cwd, options.icons, ['@gui3/icons-meta/registry', '@gui3/icons-meta/registry/icons.registry.json', '@gui3/icons-meta/icons.registry.json'], 'icons.json'),
    standards: source(cwd, options.standards, ['@gui3/standards/workbench.json'], 'standards.json')
  };
  const key = Object.values(paths).map(path => `${path}:${statSync(path).mtimeMs}`).join('|');
  if (cache.has(key)) return cache.get(key);
  const tokens = read(paths.tokens), icons = read(paths.icons), standards = read(paths.standards);
  const result = {
    paths, tokens: entries(tokens.tokens, row => row.css, 'token', paths.tokens),
    icons: entries(icons.icons ?? icons.glyphs ?? icons, row => row.slug ?? row.n ?? row.name, 'icon', paths.icons)
  };
  // Explicit registries may describe a dedicated test or migration catalog.
  if (!options.tokens && !options.icons) {
    const expected = standards.requiredIcons ?? [
      ...Object.values(standards.tableToolbar.glyphs),
      ...Object.values(standards.iconAtlas.placements).map(item => item.slug)
    ];
    for (const name of expected)
      if (!result.icons.has(name)) throw new Error(`Missing N01 contractual icon "${name}" in ${paths.icons}`);
  }
  cache.clear();
  cache.set(key, result);
  return result;
}

const owners = new Map();
export function packageOwner(filename) {
  let directory = dirname(resolve(filename));
  const visited = [];
  let owner;
  for (;;) {
    if (owners.has(directory)) { owner = owners.get(directory); break; }
    visited.push(directory);
    const manifest = join(directory, 'package.json');
    if (existsSync(manifest)) {
      const graph = join(directory, 'node.graph.json');
      const name = read(manifest).name;
      const node = existsSync(graph) ? read(graph) : {};
      owner = { root: directory, id: node.package === name ? node.id : null };
      break;
    }
    const parent = dirname(directory);
    if (parent === directory) { owner = { root: directory, id: null }; break; }
    directory = parent;
  }
  for (const path of visited) owners.set(path, owner);
  return owner;
}
