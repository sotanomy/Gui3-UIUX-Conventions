import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MasterDetail, createSyntheticRegisters, createRegisterTreeNodes, isEntityId, resolveEffectiveLayout, REGISTER_BANKS } from '../dist/index.js';

test('fixture: 64 registers, ID 0 first, unique tree IDs, rails keep zero, gaps and isolated samples', () => {
  const registers = createSyntheticRegisters();
  assert.equal(registers.length, 64);
  assert.equal(registers[0].id, 0);
  assert.equal(registers[0].name, 'SYS_CORE_CLK_CTRL');
  assert.equal(registers[0].address, '0x4000_0000');
  const nodes = createRegisterTreeNodes(registers);
  assert.equal(new Set(nodes.map(n => n.id)).size, nodes.length);
  assert.ok(nodes.some(n => n.id === 0 && n.parentId === REGISTER_BANKS[0].id));
  for (const r of registers) {
    assert.equal(r.rails.length, 3);
    for (const rail of r.rails) {
      assert.equal(rail.samples[0], 0, 'zero is a measured sample, not a gap');
      assert.ok(rail.samples.includes(null));
      const isolated = rail.samples.filter((v, i) => v !== null && rail.samples[i - 1] == null && rail.samples[i + 1] == null);
      assert.ok(isolated.length >= 1, `${r.name}/${rail.id} has an isolated sample`);
    }
  }
});

test('entity IDs: 0 is valid, truthiness is never used', () => {
  assert.equal(isEntityId(0), true);
  assert.equal(isEntityId(63), true);
  for (const bad of [-1, 1.5, NaN, '0', null, undefined, Number.MAX_SAFE_INTEGER + 2]) assert.equal(isEntityId(bad), false, String(bad));
});

test('layout: 1440 and 960 split, 320 stacks master over detail, explicit modes win', () => {
  assert.equal(resolveEffectiveLayout(1440), 'split');
  assert.equal(resolveEffectiveLayout(960), 'split');
  assert.equal(resolveEffectiveLayout(320), 'stacked');
  assert.equal(resolveEffectiveLayout(320, 'split'), 'split');
  assert.equal(resolveEffectiveLayout(1440, 'stacked'), 'stacked');
  assert.equal(resolveEffectiveLayout(719), 'stacked');
  assert.equal(resolveEffectiveLayout(720), 'split');
});

test('H-3: the root inherits the host theme unless a theme prop is given', () => {
  const inherited = renderToStaticMarkup(createElement(MasterDetail, {}));
  assert.doesNotMatch(inherited, /data-gui3-theme/);
  assert.doesNotMatch(inherited, /data-gui3-density/);
  assert.doesNotMatch(inherited, /gui3-root/);
  assert.match(inherited, /Subject ID 0 · SYS_CORE_CLK_CTRL/);
  const pinned = renderToStaticMarkup(createElement(MasterDetail, { theme: 'hc-dark', density: 'touch' }));
  assert.match(pinned, /data-gui3-theme="hc-dark"/);
  assert.match(pinned, /data-gui3-density="touch"/);
});

test('ID 0 selected by default renders the subject, an empty selection renders no subject', () => {
  assert.match(renderToStaticMarkup(createElement(MasterDetail, { defaultSelectedId: 0 })), /ID 0/);
  assert.match(renderToStaticMarkup(createElement(MasterDetail, { defaultSelectedId: null })), /No subject/);
});
