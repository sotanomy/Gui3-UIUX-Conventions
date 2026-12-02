import assert from 'node:assert/strict';
import {checkAtlasPin} from './check-atlas.mjs';

// These roles and axes shipped in 0.1. New roles may extend the contract.
const retainedRoles = {
  activityBar: ['activity-bar-width', 'activity-item-size', 'activity-icon-size'],
  editorTabs: ['tab-height'],
  contentDensity: ['row-height', 'table-row-height', 'table-header-height', 'control-height', 'action-target-size', 'toolbar-height'],
  fixed: ['sidebar-min-width', 'sidebar-width', 'view-title-height', 'pane-header-height', 'status-bar-height', 'icon-size', 'icon-compact-size', 'icon-status-size', 'data-line-height', 'popover-header-shift'],
};

const modesForAxis = {
  activityBar: ['chromeCompact'],
  editorTabs: ['tabsCompact'],
  contentDensity: ['comfortable', 'touch'],
  fixed: [],
};

const requiredGlyphs = {
  Search: 'search', Filter: 'filter', Sort: 'sort-precedence', Group: 'list-tree',
  Display: 'settings', More: 'ellipsis', 'Inspect row': 'inspect', 'Copy row': 'copy',
};

export function checkStandards(contract, node, pkg) {
  assert.equal(pkg.name, '@gui3/standards');
  assert.equal(node.id, 'N01');
  assert.equal(node.package, pkg.name);
  assert.equal(node.group, 'assets');
  assert.equal(node.repo, 'gui3-standards');
  assert.equal(node.deliveryIndependent, true);
  assert.deepEqual(node.gates, ['M0']);
  assert.deepEqual(node.links, { runtime: [], peer: [], dev: [] });
  for (const section of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies', 'bundledDependencies', 'bundleDependencies']) {
    const entries = pkg[section] ?? {};
    assert.ok(typeof entries === 'object' && !Object.keys(entries).length, 'N01 dependency section must be empty: ' + section);
  }
  assert.equal(pkg.exports['./workbench.json'], './contracts/workbench.json');
  assert.equal(pkg.exports['./node.graph.json'], './node.graph.json');
  assert.equal(contract.version, pkg.version);
  assert.equal(contract.node, node.id);
  checkAtlasPin(contract);

  const { metrics, metricUsage, sources, consumers, tableToolbar } = contract;
  assert.deepEqual(Object.keys(metrics).sort(), Object.keys(metricUsage).sort(), 'Each metric must declare its axis and consumers');
  for (const [axis, names] of Object.entries(retainedRoles)) {
    for (const name of names) assert.equal(metricUsage[name]?.axis, axis, name + ' retained axis');
  }
  for (const [id, repo] of Object.entries(consumers)) {
    assert.match(id, /^N(0[2-9]|1[0-6])$/);
    assert.match(repo, /^(gui3-[a-z][a-z0-9-]*|codeoss-gui3)$/);
  }
  for (const [source, reference] of Object.entries(sources)) {
    assert.ok(typeof reference === 'string' && /^(https:\/\/|\.\.\/docs\/)/.test(reference), source + ' reference');
  }
  for (const [name, metric] of Object.entries(metrics)) {
    assert.match(name, /^[a-z][a-z0-9-]*$/);
    const { axis, consumers: uses, modeSources = {} } = metricUsage[name];
    assert.ok(Object.hasOwn(modesForAxis, axis), name + ' geometry axis');
    const modes = modesForAxis[axis];
    assert.deepEqual(Object.keys(metric).sort(), ['default', 'source', ...modes].sort(), name + ' allowed modes');
    assert.deepEqual(Object.keys(modeSources).sort(), [...modes].sort(), name + ' mode provenance');
    for (const source of [metric.source, ...Object.values(modeSources)]) {
      assert.ok(Object.hasOwn(sources, source), name + ' unregistered source: ' + source);
    }
    assert.ok(Array.isArray(uses) && uses.length > 0 && new Set(uses).size === uses.length, name + ' downstream consumers');
    for (const id of uses) assert.ok(Object.hasOwn(consumers, id), name + ' unknown consumer ' + id);
    for (const mode of ['default', ...modes]) {
      const value = metric[mode];
      assert.ok(typeof value === 'number' && Number.isFinite(value) && value >= 0, name + ' invalid ' + mode);
    }
    if (axis === 'contentDensity') {
      assert.ok(metric.default <= metric.comfortable && metric.comfortable <= metric.touch, name + ' order must be default <= comfortable <= touch');
    }
    if (axis === 'activityBar' || axis === 'editorTabs') {
      assert.ok(metric[modes[0]] <= metric.default, name + ' compact shell exceeds normal size');
    }
  }
  assert.equal(metrics['popover-header-shift'].default, 0);
  assert.deepEqual(tableToolbar.paneWidths, { shortenIdentityAt: 735, glyphLabelsAt: 530, minimumFixture: 320 });
  for (const [action, slug] of Object.entries(requiredGlyphs)) assert.equal(tableToolbar.glyphs[action], slug, action + ' atlas mapping');
  for (const slug of Object.values(tableToolbar.glyphs)) assert.match(slug, /^[a-z][a-z0-9-]*$/);
}

export function checkGeometry(contract, groups) {
  const matched = new Set();
  for (const group of Object.values(groups)) {
    if (!group || typeof group !== 'object') continue;
    for (const [name, token] of Object.entries(group)) {
      if (!Object.hasOwn(contract.metrics, name)) continue;
      assert.ok(!matched.has(name), 'Duplicate N03 token ' + name);
      matched.add(name);
      assert.equal(token.$type, 'dimension', name + ' type');
      const modes = token.$extensions?.['org.gui3']?.modes ?? {};
      assert.ok(!Object.hasOwn(modes, 'default'), name + ' default must be declared in $value');
      const variants = { default: token.$value, ...modes };
      const { source, ...measurements } = contract.metrics[name];
      assert.deepEqual(Object.keys(variants).sort(), Object.keys(measurements).sort(), name + ' N03 geometry axes');
      for (const [mode, value] of Object.entries(measurements)) {
        assert.deepEqual(variants[mode], { value, unit: 'px' }, name + ' ' + mode);
      }
    }
  }
  assert.deepEqual([...matched].sort(), Object.keys(contract.metrics).sort(), 'N03 roles');
}
