#!/usr/bin/env node
// GUI3-UIUX-Containers catalog generator and validator (v0.11.0; v0.13.0: 727 adopted UIC-* containers, 29/29 implemented N07 shells).
//
//   npm run build:uiux-containers              write catalogs/uiux-containers/ from its sources
//   npm run build:uiux-containers -- --check   exit 1 when any generated file is stale or a rule fails
//   ... --root DIR                             run against another checkout (GOV-COV-001 fault fixtures)
//
// Sources (read-only):
//   packages/gui3-containers/registry/containers.registry.json   29 N07 runtime containers (@gui3/containers@0.13.0)
//   catalogs/uiux-containers/source/containers-727.registry.json     727 adopted UIC-* containers (Carbon Track 01 registry)
//   packages/gui3-containers/src/index.ts (+ re-exported barrels) the public runtime exports
//   source-kits/gui3-atlas-container-catalog-dev-preview-2026-12-02-56faffbb/demo/container-catalog-qa/
//     catalog.json (213 entries), chip-gw-views.json (54 views), inventory.json (expected counts)
// Output is byte-deterministic: no timestamps, stable ordering, LF line endings.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DEFAULT_ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const OUT_DIR = 'catalogs/uiux-containers';
export const SOURCE_KIT = 'archive/source-kits/gui3-atlas-container-catalog-dev-preview-2026-12-02-56faffbb/demo/container-catalog-qa';
export const REGISTRY = 'packages/gui3-containers/registry/containers.registry.json';
export const ADOPTED = 'catalogs/uiux-containers/source/containers-727.registry.json';
export const PACKAGE_JSON = 'packages/gui3-containers/package.json';
export const COMPAT_DIR = 'archive/compatibility/gui3-containers-0.1.0-alpha.3';
export const COLLECTIONS = ['codeoss', 'design', 'trace', 'communication', 'engineering', 'artcraft', 'templates'];
export const COLLECTION_TITLES = {
  codeoss: 'Code-OSS workbench', design: 'Design tools', trace: 'Trace and waveform', communication: 'Communication',
  engineering: 'Engineering live labs', artcraft: 'ArtCraft live labs', templates: 'Atlas templates',
};
export const TIER_ORDER = ['1-app', '2-region', '3-surface', '4-overlay', '5-widget', '6-control', '7-token'];
export const PATTERNS = ['activity', 'canvas', 'chat', 'composer', 'dialog', 'editor', 'layers', 'menu', 'notification', 'panel',
  'quickpick', 'sidebar', 'status', 'table', 'tabs', 'terminal', 'thread', 'timeline', 'toolbar', 'tree'];
export const EXPECTED = Object.freeze({
  n07Implemented: 29, tier2PlannedV0120: 0, canonicalShells: 29, catalogTotal: 727, atlasEntries: 213, referenceContainers: 203,
  domains: 32, orphans: 0,
  tiers: {'1-app': 4, '2-region': 9, '3-surface': 204, '4-overlay': 129, '5-widget': 230, '6-control': 133, '7-token': 18},
  authoredStates: 915, liveLabs: 10, chipGwMappings: 54, patterns: 20,
  collections: {codeoss: 41, design: 90, trace: 40, communication: 29, engineering: 8, artcraft: 2, templates: 3},
});

/** Canonical structural patterns of every N07 shell. */
export const SHELL_PATTERNS = Object.freeze({
  SidebarViewFrame: ['sidebar', 'tree', 'layers'], SplitPane: ['editor', 'panel'], Toolbar: ['toolbar'], ActionBar: ['toolbar'],
  CollapsibleSection: ['tree', 'panel'], Tabs: ['tabs'], Card: ['panel', 'notification'], ScrollArea: ['table', 'chat'],
  Modal: ['dialog'], Drawer: ['dialog', 'panel'], PreviewModal: ['dialog', 'canvas'], CommandPalette: ['quickpick'],
  NestedActivityBar: ['activity'], WorkbenchShell: ['editor', 'sidebar', 'panel', 'activity', 'status'], TitleBar: ['toolbar'],
  StatusBar: ['status'], ActivityBar: ['activity'], DockPanel: ['panel', 'tabs', 'terminal'], EditorGroupContainer: ['editor', 'tabs'],
  ContextMenu: ['menu'], QuickPick: ['quickpick'],
  BreadcrumbsBar: ['toolbar'], FloatingPalette: ['toolbar', 'panel'], FindWidget: ['quickpick'], NotificationCenter: ['notification'],
  CanvasViewportFrame: ['canvas', 'layers'], TimelineViewportFrame: ['timeline'], TerminalOutputFrame: ['terminal'],
  ConversationThreadFrame: ['chat', 'composer', 'thread'],
});

/** The 8 Tier-2 Specialized Workspace Frames, implemented in @gui3/containers@0.13.0. */
export const TIER2 = Object.freeze([
  {name: 'BreadcrumbsBar', summary: 'Path breadcrumbs with per-segment pickers, overflow and keyboard traversal above an editor or view.'},
  {name: 'FloatingPalette', summary: 'Draggable, dockable tool or property palette that floats over a canvas and snaps to workspace edges.'},
  {name: 'FindWidget', summary: 'Inline find/replace overlay anchored to an editor or viewport with match count and option toggles.'},
  {name: 'NotificationCenter', summary: 'Toast stack plus notification center with severity, progress, actions and do-not-disturb.'},
  {name: 'CanvasViewportFrame', summary: 'Pannable, zoomable canvas viewport with rulers, selection overlay and minimap slots.'},
  {name: 'TimelineViewportFrame', summary: 'Time-axis viewport with lanes, cursors, markers, range selection and synchronized zoom.'},
  {name: 'TerminalOutputFrame', summary: 'Terminal and output channel host with scrollback, link detection slots and channel switching.'},
  {name: 'ConversationThreadFrame', summary: 'Message viewport, thread pane and composer slots for chat and agent conversations.'},
]);

/** Pattern -> canonical shell and status for atlas entries; id rules refine the default. */
const PATTERN_SHELL = Object.freeze({
  activity: ['ActivityBar'], canvas: ['CanvasViewportFrame'], chat: ['ConversationThreadFrame'], composer: ['ConversationThreadFrame'],
  dialog: ['Modal'], editor: ['EditorGroupContainer'], layers: ['SidebarViewFrame', '@gui3/tree'], menu: ['ContextMenu'],
  notification: ['NotificationCenter'], panel: ['DockPanel'], quickpick: ['QuickPick'], sidebar: ['SidebarViewFrame'],
  status: ['StatusBar'], table: ['ScrollArea', '@gui3/table'], tabs: ['Tabs'], terminal: ['TerminalOutputFrame'],
  thread: ['ConversationThreadFrame'], timeline: ['TimelineViewportFrame'], toolbar: ['Toolbar'], tree: ['SidebarViewFrame', '@gui3/tree'],
});
const ID_RULES = Object.freeze([
  [/^codeoss\.workbench$/, ['WorkbenchShell']],
  [/\.title-bar$/, ['TitleBar']],
  [/\.status-bar$/, ['StatusBar']],
  [/^gui3\.nested-activity$/, ['NestedActivityBar']],
  [/\.command-palette$/, ['CommandPalette']],
  [/\.breadcrumbs$/, ['BreadcrumbsBar']],
  [/\.find-widget$/, ['FindWidget']],
  [/(?:view|editor|message)-actions$|\.action-bar$/, ['ActionBar']],
  [/^codeoss\.view$|^slack\.section$/, ['CollapsibleSection']],
  [/^codeoss\.settings$|^gui3\.decision-inspector$/, ['SidebarViewFrame', '@gui3/forms']],
  [/^codeoss\.(?:hover-card|sticky-hover|hover-actions|context-view)$|\.popover$|tooltip$/, ['Card']],
  [/\.manual-inspector$/, ['FloatingPalette']],
  [/\.artifact-viewer$/, ['PreviewModal']],
  [/\.pane-group$|\.panel-layout$/, ['SplitPane']],
  [/\.panel-dock$|^photocraft\.dock$|^codeoss\.panel$/, ['DockPanel']],
  [/^codeoss\.editor-tabs$/, ['EditorGroupContainer']],
  [/\.(?:properties|appearance|selection-inspector|layout-inspector|spacing-inspector|inspect-panel|auto-layout|stack-grid)$/, ['SidebarViewFrame']],
  [/^gui3\.(?:simulator-console|problems-panel)$/, ['DockPanel']],
  [/^gui3\.routing-matrix$/, ['ScrollArea', '@gui3/table']],
  [/^gui3\.source-browser$/, ['SplitPane', '@gui3/tree']],
]);

const kebab = name => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
export const shellId = name => 'n07.' + kebab(name);
const sha256 = text => createHash('sha256').update(text).digest('hex');
const readText = (root, path) => readFileSync(join(root, path), 'utf8');

/** Names exported by a TS barrel, following `export * from './x.js'`. */
export function readExports(root, file = 'packages/gui3-containers/src/index.ts', seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  const text = readText(root, file);
  const names = [];
  for (const match of text.matchAll(/export\s*\{([^}]*)\}\s*from/g)) {
    for (const part of match[1].split(',')) {
      const item = part.trim();
      if (!item || item.startsWith('type ')) continue;
      names.push(item.split(/\s+as\s+/).at(-1).trim());
    }
  }
  for (const match of text.matchAll(/export\s+\*\s+from\s+'\.\/([^']+)\.js'/g)) {
    const base = join(dirname(file), match[1]);
    const next = ['.ts', '.tsx'].map(ext => base + ext).find(path => existsSync(join(root, path)));
    if (next) names.push(...readExports(root, next, seen));
  }
  return names;
}

export function loadInputs(root = DEFAULT_ROOT) {
  const json = path => JSON.parse(readText(root, path));
  return {
    registryText: readText(root, REGISTRY),
    registry: json(REGISTRY),
    adopted: json(ADOPTED),
    packageJson: json(PACKAGE_JSON),
    exports: readExports(root),
    catalogText: readText(root, SOURCE_KIT + '/catalog.json'),
    catalog: json(SOURCE_KIT + '/catalog.json'),
    chipGw: json(SOURCE_KIT + '/chip-gw-views.json'),
    inventory: json(SOURCE_KIT + '/inventory.json'),
    compatibility: existsSync(join(root, COMPAT_DIR, 'package.json')) ? json(COMPAT_DIR + '/package.json') : null,
  };
}

function resolveShell(entry) {
  for (const [rule, target] of ID_RULES) if (rule.test(entry.id)) return target;
  return PATTERN_SHELL[entry.pattern];
}

export function buildModel(inputs) {
  const implemented = inputs.registry.entries.map(entry => ({
    id: shellId(entry.name),
    name: entry.name,
    status: 'implemented',
    tier: entry.tier ?? 'N07-base',
    kind: entry.kind,
    ...(entry.of ? {aliasOf: entry.of} : {}),
    ...(entry.members?.length ? {members: [...entry.members]} : {}),
    since: entry.since ?? '0.1.0',
    package: inputs.registry.package + '@' + inputs.registry.version,
    patterns: SHELL_PATTERNS[entry.name] ?? [],
    route: '#container=' + shellId(entry.name),
    ...(TIER2.find(frame => frame.name === entry.name) ? {summary: TIER2.find(frame => frame.name === entry.name).summary} : {}),
  }));
  const shells = implemented;
  const byName = new Map(shells.map(shell => [shell.name, shell]));
  const entries = inputs.catalog.map(entry => {
    const [shellName, delegate] = resolveShell(entry) ?? [];
    const shell = byName.get(shellName);
    const status = !shell ? 'unmapped' : delegate ? 'delegated-feature-pkg' : 'implemented';
    return {
      id: entry.id, title: entry.title, collection: entry.collection, author: entry.author, pattern: entry.pattern,
      kind: entry.live ? 'live-lab' : 'reference', states: entry.states, authoredStateIds: [...(entry.authoredStateIds ?? [])],
      shell: shell?.id ?? null, shellName: shellName ?? null, status, ...(delegate ? {delegate} : {}),
      description: entry.description, route: '#container=' + entry.id,
    };
  });
  for (const shell of shells) shell.catalogEntries = entries.filter(entry => entry.shell === shell.id).length;
  const collections = Object.fromEntries(COLLECTIONS.map(name => {
    const items = entries.filter(entry => entry.collection === name);
    return [name, {count: items.length, states: items.reduce((sum, entry) => sum + entry.states, 0),
      liveLabs: items.filter(entry => entry.kind === 'live-lab').length}];
  }));
  const containers = inputs.adopted.containers.map(c => ({
    id: c.id, num: c.num, name: c.name, tier: c.tier, domain: c.domain, kind: c.kind, inside: c.inside, parentId: c.parentId ?? null,
    cardinality: c.cardinality, refs: c.refs, status: 'adopted', route: '#container=' + c.id,
  }));
  const byUic = new Map(containers.map(c => [c.id, c]));
  const chipGw = inputs.chipGw.map(view => ({id: view.id, badge: view.badge, group: view.group, title: view.title, target: view.target}));
  const summary = {
    package: inputs.packageJson.name + '@' + inputs.packageJson.version,
    compatibility: inputs.compatibility ? inputs.compatibility.name + '@' + inputs.compatibility.version : null,
    n07Implemented: implemented.length,
    tier2PlannedV0120: 0,
    canonicalShells: shells.length,
    patterns: PATTERNS.length,
    patternsCovered: PATTERNS.filter(pattern => shells.some(shell => shell.patterns.includes(pattern))).length,
    catalogTotal: containers.length,
    atlasEntries: entries.length,
    domains: new Set(containers.map(c => c.domain)).size,
    orphans: containers.filter(c => (c.parentId === null ? c.inside !== '—' : !byUic.has(c.parentId) && !inputs.adopted.virtualRoots.includes(c.parentId.replace(/^VIRTUAL:/, '')))).length,
    tiers: Object.fromEntries(TIER_ORDER.map(tier => [tier, containers.filter(c => c.tier === tier).length])),
    virtualRoots: [...inputs.adopted.virtualRoots],
    referenceContainers: entries.filter(entry => entry.kind === 'reference').length,
    authoredStates: entries.reduce((sum, entry) => sum + entry.states, 0),
    liveLabs: entries.filter(entry => entry.kind === 'live-lab').length,
    chipGwMappings: chipGw.length,
    byStatus: Object.fromEntries(['implemented', 'delegated-feature-pkg'].map(status =>
      [status, entries.filter(entry => entry.status === status).length])),
    collections,
  };
  return {
    schemaVersion: 1,
    generator: 'tools/containers/build-uiux-containers-catalog.mjs',
    sources: {
      registry: {path: REGISTRY, sha256: sha256(inputs.registryText)},
      adopted: {path: ADOPTED, sha256: sha256(JSON.stringify(inputs.adopted)), version: inputs.adopted.version},
      catalog: {path: SOURCE_KIT + '/catalog.json', sha256: sha256(inputs.catalogText),
        referenceRevision: inputs.inventory.referenceRevision, referenceHtmlSha256: inputs.inventory.referenceHtmlSha256},
    },
    summary, shells, entries, containers, chipGw,
  };
}

/** Every GOV-COV-001 catalog rule. Returns readable problems; [] means the catalog is complete. */
export function validateModel(model, inputs) {
  const problems = [];
  const s = model.summary;
  const expect = (label, actual, wanted) => { if (actual !== wanted) problems.push(`${label}: expected ${wanted}, found ${actual}`); };
  expect('N07 implemented containers', s.n07Implemented, EXPECTED.n07Implemented);
  expect('Tier-2 planned frames', s.tier2PlannedV0120, EXPECTED.tier2PlannedV0120);
  expect('canonical shells', s.canonicalShells, EXPECTED.canonicalShells);
  expect('adopted UIC-* containers', s.catalogTotal, EXPECTED.catalogTotal);
  expect('UI Container Atlas entries', s.atlasEntries, EXPECTED.atlasEntries);
  expect('container domains', s.domains, EXPECTED.domains);
  expect('orphan containers', s.orphans, EXPECTED.orphans);
  for (const [tier, count] of Object.entries(EXPECTED.tiers)) expect(`tier ${tier}`, s.tiers[tier], count);
  const uicIds = model.containers.map(c => c.id);
  if (new Set(uicIds).size !== uicIds.length) problems.push('duplicate UIC-* container ID');
  for (const c of model.containers) if (!/^UIC-[A-Z0-9]{3}-\d{3}$/.test(c.id)) problems.push(`malformed container ID ${c.id}`);
  expect('reference containers', s.referenceContainers, EXPECTED.referenceContainers);
  expect('authored states', s.authoredStates, EXPECTED.authoredStates);
  expect('live labs', s.liveLabs, EXPECTED.liveLabs);
  expect('Chip-GW mappings', s.chipGwMappings, EXPECTED.chipGwMappings);
  expect('structural patterns covered', s.patternsCovered, EXPECTED.patterns);
  for (const [name, count] of Object.entries(EXPECTED.collections)) expect(`collection ${name}`, s.collections[name]?.count, count);
  expect('package version', s.package, '@gui3/containers@0.13.0');
  expect('registry version', inputs.registry.version, '0.13.0');
  if (s.compatibility !== '@gui3/containers@0.1.0-alpha.3') problems.push('compatibility/gui3-containers-0.1.0-alpha.3 is missing or changed: ' + s.compatibility);

  const seen = new Map();
  for (const id of [...model.shells.map(shell => shell.id), ...model.entries.map(entry => entry.id)]) seen.set(id, (seen.get(id) ?? 0) + 1);
  for (const [id, count] of seen) if (count > 1) problems.push(`duplicate container ID ${id} (${count}x)`);
  const names = new Map();
  for (const shell of model.shells) names.set(shell.name, (names.get(shell.name) ?? 0) + 1);
  for (const [name, count] of names) if (count > 1) problems.push(`duplicate shell name ${name}`);
  for (const entry of model.entries) {
    if (!entry.id) problems.push('catalog entry without an ID: ' + JSON.stringify(entry.title));
    if (!PATTERNS.includes(entry.pattern)) problems.push(`${entry.id}: unknown pattern ${entry.pattern}`);
    if (entry.status === 'unmapped' || !entry.shell) problems.push(`${entry.id}: pattern ${entry.pattern} is not mapped to a canonical shell`);
    if (entry.kind === 'reference' && entry.authoredStateIds.length !== entry.states) problems.push(`${entry.id}: ${entry.states} states but ${entry.authoredStateIds.length} state IDs`);
  }
  for (const shell of model.shells) {
    if (!shell.patterns.length) problems.push(`${shell.name}: no canonical structural pattern`);
    for (const pattern of shell.patterns) if (!PATTERNS.includes(pattern)) problems.push(`${shell.name}: unknown pattern ${pattern}`);
  }
  // Registry <-> runtime exports (aliases and members included).
  const exported = new Set(inputs.exports);
  const registered = inputs.registry.entries.flatMap(entry => [entry.name, ...(entry.members ?? [])]);
  for (const name of registered) if (!exported.has(name)) problems.push(`registry entry ${name} is not exported by @gui3/containers`);
  for (const name of exported) if (!registered.includes(name)) problems.push(`export ${name} is missing from containers.registry.json`);
  const ids = new Set(model.entries.map(entry => entry.id));
  for (const view of model.chipGw) if (!ids.has(view.target)) problems.push(`Chip-GW view ${view.id} targets unknown container ${view.target}`);
  return problems;
}

// ---------------------------------------------------------------- rendering

const SCHEMA = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://duongtu-codex.github.io/Gui3-UIUX-Conventions/catalogs/uiux-containers/schemas/uiux-containers.schema.json',
  title: 'GUI3 UI-UX Containers index',
  type: 'object',
  required: ['schemaVersion', 'generator', 'sources', 'summary', 'shells', 'entries', 'containers', 'chipGw'],
  additionalProperties: false,
  properties: {
    schemaVersion: {const: 1},
    generator: {type: 'string'},
    sources: {type: 'object'},
    summary: {
      type: 'object',
      required: ['package', 'n07Implemented', 'tier2PlannedV0120', 'canonicalShells', 'catalogTotal', 'atlasEntries', 'referenceContainers',
        'authoredStates', 'liveLabs', 'chipGwMappings', 'collections'],
      properties: {
        n07Implemented: {const: EXPECTED.n07Implemented}, tier2PlannedV0120: {const: EXPECTED.tier2PlannedV0120},
        canonicalShells: {const: EXPECTED.canonicalShells}, catalogTotal: {const: EXPECTED.catalogTotal}, atlasEntries: {const: EXPECTED.atlasEntries},
        domains: {const: EXPECTED.domains}, orphans: {const: EXPECTED.orphans},
        referenceContainers: {const: EXPECTED.referenceContainers}, authoredStates: {const: EXPECTED.authoredStates},
        liveLabs: {const: EXPECTED.liveLabs}, chipGwMappings: {const: EXPECTED.chipGwMappings},
      },
    },
    shells: {
      type: 'array', minItems: EXPECTED.canonicalShells, maxItems: EXPECTED.canonicalShells,
      items: {
        type: 'object', required: ['id', 'name', 'status', 'tier', 'patterns', 'route'],
        properties: {
          id: {type: 'string', pattern: '^n07\\.[a-z0-9-]+$'},
          name: {type: 'string', pattern: '^[A-Z][A-Za-z0-9]+$'},
          status: {const: 'implemented'},
          patterns: {type: 'array', minItems: 1, items: {enum: PATTERNS}},
          route: {type: 'string', pattern: '^#container='},
        },
      },
    },
    entries: {
      type: 'array', minItems: EXPECTED.atlasEntries, maxItems: EXPECTED.atlasEntries,
      items: {
        type: 'object', required: ['id', 'title', 'collection', 'pattern', 'kind', 'states', 'shell', 'status', 'route'],
        properties: {
          id: {type: 'string', pattern: '^[a-z0-9-]+\\.[a-z0-9-]+$'},
          collection: {enum: COLLECTIONS},
          pattern: {enum: PATTERNS},
          kind: {enum: ['reference', 'live-lab']},
          states: {type: 'integer', minimum: 0},
          shell: {type: 'string', pattern: '^n07\\.[a-z0-9-]+$'},
          status: {enum: ['implemented', 'delegated-feature-pkg']},
          delegate: {enum: ['@gui3/tree', '@gui3/table', '@gui3/forms', '@gui3/charts']},
          route: {type: 'string', pattern: '^#container='},
        },
      },
    },
    containers: {
      type: 'array', minItems: EXPECTED.catalogTotal, maxItems: EXPECTED.catalogTotal,
      items: {
        type: 'object', required: ['id', 'name', 'tier', 'domain', 'kind', 'status', 'route'],
        properties: {
          id: {type: 'string', pattern: '^UIC-[A-Z0-9]{3}-\\d{3}$'},
          tier: {enum: TIER_ORDER},
          status: {const: 'adopted'},
          route: {type: 'string', pattern: '^#container=UIC-'},
        },
      },
    },
    chipGw: {
      type: 'array', minItems: EXPECTED.chipGwMappings, maxItems: EXPECTED.chipGwMappings,
      items: {type: 'object', required: ['id', 'group', 'title', 'target'], properties: {target: {type: 'string'}}},
    },
  },
};

/** Minimal JSON Schema (2020-12 subset) validator for the keywords the catalog schema uses. */
export function validateSchema(value, schema = SCHEMA, path = '$') {
  const problems = [];
  const type = v => Array.isArray(v) ? 'array' : v === null ? 'null' : Number.isInteger(v) ? 'integer' : typeof v;
  if (schema.const !== undefined && value !== schema.const) problems.push(`${path}: expected ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) problems.push(`${path}: ${JSON.stringify(value)} is not one of ${schema.enum.join(', ')}`);
  if (schema.type) {
    const actual = type(value);
    if (!(actual === schema.type || (schema.type === 'number' && actual === 'integer'))) { problems.push(`${path}: expected ${schema.type}`); return problems; }
  }
  if (typeof value === 'string' && schema.pattern && !new RegExp(schema.pattern).test(value)) problems.push(`${path}: does not match ${schema.pattern}`);
  if (typeof value === 'number' && schema.minimum !== undefined && value < schema.minimum) problems.push(`${path}: below ${schema.minimum}`);
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) problems.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) problems.push(`${path}: more than ${schema.maxItems} items`);
    if (schema.items) value.forEach((item, index) => problems.push(...validateSchema(item, schema.items, `${path}[${index}]`)));
  } else if (value && typeof value === 'object') {
    for (const key of schema.required ?? []) if (!(key in value)) problems.push(`${path}: missing ${key}`);
    for (const [key, child] of Object.entries(value)) {
      if (schema.properties?.[key]) problems.push(...validateSchema(child, schema.properties[key], `${path}.${key}`));
      else if (schema.additionalProperties === false) problems.push(`${path}: unexpected property ${key}`);
    }
  }
  return problems;
}

const stringify = value => JSON.stringify(value, null, 2) + '\n';
const cell = text => String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

function renderReadme(model) {
  const s = model.summary;
  const shellName = new Map(model.shells.map(shell => [shell.id, shell.name]));
  const lines = [
    '<!-- Generated by tools/containers/build-uiux-containers-catalog.mjs. Edit the sources and run `npm run build:uiux-containers`. -->',
    '# GUI3 UI-UX Containers',
    '',
    `The single authoritative directory of every GUI3 UI-UX container: the ${s.n07Implemented} runtime containers implemented in \`${s.package}\`, the 8 Tier-2 Specialized Workspace Frames promoted in v0.13.0 (${s.n07Implemented}/${s.canonicalShells} canonical shells implemented), all ${s.catalogTotal} adopted \`UIC-*\` containers across ${s.domains} domains with ${s.orphans} orphans, and the ${s.atlasEntries} UI Container Atlas entries mapped to the canonical shells.`,
    '',
    `Browse and filter it interactively at [/uiux-containers/](https://duongtu-codex.github.io/Gui3-UIUX-Conventions/uiux-containers/). Machine-readable data: [containers-index.json](containers-index.json) (validated by [schemas/uiux-containers.schema.json](schemas/uiux-containers.schema.json)), [n07-runtime-containers.json](n07-runtime-containers.json), [tier2-shells.json](tier2-shells.json) and one file per collection under [collections/](collections/).`,
    '',
    '## Summary',
    '',
    '| Measure | Count |',
    '|---|---:|',
    `| N07 runtime containers implemented (\`${s.package}\`) | ${s.n07Implemented} |`,
    `| Tier-2 frames still planned (\`tier2PlannedV0120\`) | ${s.tier2PlannedV0120} |`,
    `| Adopted \`UIC-*\` containers (${s.domains} domains, ${s.orphans} orphans) | ${s.catalogTotal} |`,
    `| Canonical container shells | ${s.canonicalShells} |`,
    `| Structural patterns covered | ${s.patternsCovered} / ${s.patterns} |`,
    `| UI Container Atlas entries | ${s.atlasEntries} |`,
    `| Reference containers / authored states | ${s.referenceContainers} / ${s.authoredStates} |`,
    `| Live labs | ${s.liveLabs} |`,
    `| Chip-GW view mappings | ${s.chipGwMappings} |`,
    `| Atlas entries on an implemented shell / delegated to a feature package | ${s.byStatus.implemented} / ${s.byStatus['delegated-feature-pkg']} |`,
    '',
    `Shared Charts, Tree, Table and Forms hosts keep \`${s.compatibility}\` from \`${COMPAT_DIR}/\`; standalone consumers use \`${s.package}\`.`,
    '',
    '| Collection | Entries | Authored states | Live labs |',
    '|---|---:|---:|---:|',
    ...COLLECTIONS.map(name => `| [${COLLECTION_TITLES[name]}](collections/${name}.json) (\`${name}\`) | ${s.collections[name].count} | ${s.collections[name].states} | ${s.collections[name].liveLabs} |`),
    '',
    '## N07 runtime containers and canonical shells',
    '',
    '| # | Shell | ID | Status | Tier | Patterns | Atlas entries | Route |',
    '|---:|---|---|---|---|---|---:|---|',
    ...model.shells.map((shell, index) => `| ${index + 1} | \`${shell.name}\`${shell.aliasOf ? ` (alias of \`${shell.aliasOf}\`)` : ''}${shell.members ? ` + \`${shell.members.join('`, `')}\`` : ''} | \`${shell.id}\` | ${shell.status} | ${shell.tier} | ${shell.patterns.join(', ')} | ${shell.catalogEntries} | \`${shell.route}\` |`),
    '',
    '### Tier-2 Specialized Workspace Frames (promoted in v0.13.0)',
    '',
    ...model.shells.filter(shell => shell.summary).map(shell => `- **${shell.name}**: ${shell.summary}`),
    '',
    '## 727 adopted `UIC-*` containers',
    '',
    'Every adopted container is listed in [containers-index.json](containers-index.json) under `containers` (`UIC-<domain>-<nnn>`, tier, kind, parent) from [source/containers-727.registry.json](source/containers-727.registry.json).',
    '',
    '| Tier | Adopted containers |',
    '|---|---:|',
    ...Object.entries(s.tiers).map(([tier, count]) => `| \`${tier}\` | ${count} |`),
    '',
    `Virtual roots resolved: ${s.virtualRoots.join(', ')}.`,
    '',
    '## Catalog collections',
    '',
    'Every atlas entry maps to one canonical shell. `delegated-feature-pkg` entries use the shell for chrome and slots while the named domain package renders the feature content.',
  ];
  for (const name of COLLECTIONS) {
    const items = model.entries.filter(entry => entry.collection === name);
    const meta = s.collections[name];
    lines.push('', `### ${COLLECTION_TITLES[name]} (\`${name}\`): ${meta.count} entries, ${meta.states} states${meta.liveLabs ? `, ${meta.liveLabs} live labs` : ''}`, '',
      '| ID | Title | Pattern | States | Shell | Status | Route |', '|---|---|---|---:|---|---|---|',
      ...items.map(entry => `| \`${entry.id}\` | ${cell(entry.title)}${entry.kind === 'live-lab' ? ' (live lab)' : ''} | ${entry.pattern} | ${entry.states} | \`${shellName.get(entry.shell)}\` | ${entry.status}${entry.delegate ? ` (\`${entry.delegate}\`)` : ''} | \`${entry.route}\` |`));
  }
  lines.push('', '## Chip-GW view mappings', '', '| View | Group | Title | Container |', '|---|---|---|---|',
    ...model.chipGw.map(view => `| \`${view.id}\` | ${cell(view.group)} | ${cell(view.title)} | \`${view.target}\` |`),
    '', '## Sources and verification', '',
    `- N07 registry: \`${model.sources.registry.path}\` (sha256 \`${model.sources.registry.sha256}\`)`,
    `- Atlas catalog: \`${model.sources.catalog.path}\` (sha256 \`${model.sources.catalog.sha256}\`, reference revision \`${model.sources.catalog.referenceRevision}\`)`,
    '- `npm run build:uiux-containers -- --check` fails on stale output, count drift, duplicate or missing IDs, unmapped patterns or a registry/export mismatch.',
    '- GOV-COV-001: `node tools/gui3-conventions-coverage/uiux-containers/gov-cov-001-uiux-containers.mjs` plus its deliberate faults run in `npm run verify:functional`.',
    '');
  return lines.join('\n');
}

export function renderFiles(model) {
  const files = {
    'containers-index.json': stringify(model),
    'n07-runtime-containers.json': stringify({package: model.summary.package, compatibility: model.summary.compatibility,
      containers: model.shells.filter(shell => shell.status === 'implemented')}),
    'tier2-shells.json': stringify({milestone: 'v0.13.0', frames: model.shells.filter(shell => shell.summary)}),
    'schemas/uiux-containers.schema.json': stringify(SCHEMA),
    'README.md': renderReadme(model),
  };
  for (const name of COLLECTIONS) {
    files[`collections/${name}.json`] = stringify({collection: name, title: COLLECTION_TITLES[name], ...model.summary.collections[name],
      entries: model.entries.filter(entry => entry.collection === name)});
  }
  return files;
}

/** Build, validate and compare. `current` overrides on-disk output by relative path. Returns {problems, stale, files}. */
export function run({root = DEFAULT_ROOT, inputs = loadInputs(root), check = false, write = !check, current = {}} = {}) {
  const model = buildModel(inputs);
  const problems = [...validateModel(model, inputs), ...validateSchema(model).map(p => 'schema ' + p)];
  const files = renderFiles(model);
  const stale = [];
  for (const [path, content] of Object.entries(files)) {
    const target = join(root, OUT_DIR, path);
    const existing = path in current ? current[path] : existsSync(target) ? readFileSync(target, 'utf8') : null;
    if (existing !== content) {
      stale.push(OUT_DIR + '/' + path);
      if (write && !problems.length) { mkdirSync(dirname(target), {recursive: true}); writeFileSync(target, content); }
    }
  }
  return {model, problems, stale: write && !problems.length ? [] : stale, files};
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const argv = process.argv.slice(2);
  const at = argv.indexOf('--root');
  const root = at >= 0 ? resolve(argv[at + 1]) : DEFAULT_ROOT;
  const check = argv.includes('--check');
  const result = run({root, check});
  for (const problem of result.problems) console.error('✗ ' + problem);
  for (const path of result.stale) console.error('✗ stale: ' + path + ' (run npm run build:uiux-containers)');
  const s = result.model.summary;
  if (result.problems.length || result.stale.length) process.exit(1);
  console.log(`GUI3-UIUX-Containers ${check ? 'fresh' : 'written'}: ${s.n07Implemented}/${s.canonicalShells} shells implemented, ${s.catalogTotal} adopted UIC-* (${s.orphans} orphans), ` +
    `${s.atlasEntries} atlas entries (${s.referenceContainers} reference / ${s.authoredStates} states, ${s.liveLabs} live labs), ${s.chipGwMappings} Chip-GW mappings, ${s.patternsCovered}/${s.patterns} patterns`);
}
