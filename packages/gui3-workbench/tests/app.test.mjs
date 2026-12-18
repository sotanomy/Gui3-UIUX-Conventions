// @gui3/workbench 0.1.0 · N16 contribution registration and the GUI3-LAW-008 95/5 seam audit (positive + deliberate faults).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { audit, contributionPatch, parseUnifiedDiff } from '../scripts/seam-audit.mjs';
import * as app from '../dist/index.js';

const seams = JSON.parse(readFileSync(new URL('../fork/core-seams.json', import.meta.url), 'utf8'));
const Pane = () => null;

test('registerGui3Contribution registers one view container, explorer view, editor pane and three commands; dispose removes them', () => {
  const { registrar, entries } = app.createMemoryRegistrar();
  const handle = app.registerGui3Contribution(registrar, { explorer: Pane, editor: Pane });
  assert.deepEqual(entries.containers.map(c => c.id), [app.GUI3_VIEW_CONTAINER_ID]);
  assert.deepEqual(entries.views.map(v => v.id), [app.GUI3_EXPLORER_VIEW_ID]);
  assert.deepEqual(entries.editors.map(e => e.id), [app.GUI3_EDITOR_ID]);
  assert.equal(entries.commands.length, 3);
  assert.ok(entries.commands.find(c => c.id === app.GUI3_COMMANDS.focusExplorer).when.includes('!gui3.focus'), 'host chord yields to the GUI3 firewall');
  handle.dispose();
  assert.equal(entries.commands.length + entries.views.length + entries.editors.length + entries.containers.length, 0);
});

test('the shipped fork patch is >= 95% GUI3-owned and touches only allowed seams', () => {
  const result = audit([...contributionPatch(), ...seams.corePatch], seams);
  assert.equal(result.upstreamBaseline, '1.152.0');
  assert.ok(result.ok, result.problems.join('; '));
  assert.ok(result.ownedShare >= 0.95);
});

test('deliberate faults: a non-seam core edit and a >5% core share both fail the audit', () => {
  const leaky = audit(parseUnifiedDiff(readFileSync(new URL('./fixtures/leaky-fork.patch', import.meta.url), 'utf8')), seams);
  assert.equal(leaky.ok, false);
  assert.ok(leaky.problems.some(p => p.includes('layout.ts is not an allowed seam')));
  assert.ok(leaky.problems.some(p => p.includes('exceeds 5%')));
});

test('48 profiles, EditorInput round-trip and ID-free package URIs', () => {
  const profiles = app.allProfiles();
  assert.equal(profiles.length, 48);
  assert.equal(new Set(profiles.map(p => JSON.stringify(p))).size, 48);
  const input = new app.Gui3EditorInput({ slug: 'icons', state: 'add-0' }, 'Icons Atlas');
  assert.equal(input.uri, 'gui3://package/icons#add-0');
  assert.ok(app.Gui3EditorInput.deserialize(input.serialize()).matches(input));
  assert.equal(app.parseGui3Uri('gui3://package/Bad Slug'), null);
});
