import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {checkAtlas} from './check-atlas.mjs';
import { checkGeometry, checkStandards } from './contract-checks.mjs';

const load = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const baseline = await load('../contracts/workbench.json');
const node = await load('../node.graph.json');
const pkg = await load('../package.json');

test('touch values must also be at least the comfortable size', () => {
  const sample = structuredClone(baseline);
  sample.metrics['row-height'].touch = 30;
  assert.throws(() => checkStandards(sample, node, pkg), /default <= comfortable <= touch/);
});

test('a feature-density override cannot change a shell dimension', () => {
  const sample = structuredClone(baseline);
  sample.metrics['activity-bar-width'].touch = 64;
  assert.throws(() => checkStandards(sample, node, pkg), /activity-bar-width allowed modes/);
  Object.assign(sample.metricUsage['status-bar-height'], { axis: 'contentDensity' });
  assert.throws(() => checkStandards(sample, node, pkg), /status-bar-height retained axis/);
});

test('runtime, development, peer, optional and bundled dependencies stay empty', () => {
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies', 'bundledDependencies', 'bundleDependencies']) {
    assert.throws(() => checkStandards(baseline, node, { ...pkg, [field]: { react: '1' } }), /dependency section must be empty/);
  }
});

test('unknown per-variant source and unnamed consumers fail', () => {
  const sample = structuredClone(baseline);
  sample.metricUsage['row-height'].modeSources.touch = 'unregistered';
  assert.throws(() => checkStandards(sample, node, pkg), /unregistered source/);
  sample.metricUsage['row-height'].modeSources.touch = 'gui3';
  sample.metricUsage['row-height'].consumers = [];
  assert.throws(() => checkStandards(sample, node, pkg), /downstream consumers/);
});

test('joint comparison rejects an extra N03 mode even if all N01 dimensions match', () => {
  const contract = { metrics: { 'status-bar-height': baseline.metrics['status-bar-height'] } };
  const token = { $type: 'dimension', $value: { value: 22, unit: 'px' } };
  checkGeometry(contract, { shell: { 'status-bar-height': token } });
  token.$extensions = { 'org.gui3': { modes: { touch: { value: 44, unit: 'px' } } } };
  assert.throws(() => checkGeometry(contract, { shell: { 'status-bar-height': token } }), /N03 geometry axes/);
});

test('chip workspace uses the N02 register glyph in the Activity Bar slot', () => {
  const sample = structuredClone(baseline);
  sample.iconAtlas.placements.chipWorkspace.metric = 'icon-size';
  assert.throws(() => checkStandards(sample,node,pkg),/chipWorkspace metric/);
  sample.iconAtlas.placements.chipWorkspace.metric = 'activity-icon-size';
  sample.iconAtlas.placements.chipWorkspace.slug = 'database';
  assert.throws(() => checkStandards(sample,node,pkg),/chipWorkspace slug/);
});

test('N02 release and vector export must match the N01 provenance pin', () => {
  assert.throws(() => checkAtlas(baseline,{version:'6.4.0'}),/N02 source version/);
  assert.throws(() => checkAtlas(baseline,{version:baseline.iconAtlas.version,vector:{info:{version:'6.4.0'}}}),/N02 Iconify version/);
});
