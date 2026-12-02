import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  MasterDetail,
  createSyntheticRegisters,
  buildRegisterTreeNodes,
  DEFAULT_EXPANDED_BANK_IDS,
  isValidRegisterId,
  resolveEffectiveLayout,
  hasActiveFieldDraft,
  ensureSubjectAncestorsExpanded,
  checkSelectedVisibility,
} from '../dist/index.js';
import { MasterDetail as SubpathMasterDetail } from '../dist/MasterDetail.js';
import { defaultQuery } from '@gui3/table';

test('subpath and root MasterDetail exports match', () => {
  assert.equal(MasterDetail, SubpathMasterDetail);
});

test('synthetic fixture preserves numeric IDs 0 and 1 and accepted 2-row history samples', () => {
  const regs = createSyntheticRegisters(8);
  assert.equal(regs.length, 64);
  assert.equal(regs[0].id, 0);
  assert.equal(regs[0].name, 'SYS_CORE_CLK_CTRL');
  assert.deepEqual(regs[0].samples, [0, 2, 4, null, 3, 1]);
  assert.equal(regs[1].id, 1);
  assert.equal(regs[1].name, 'SYS_BUS_CLK_CTRL');
  assert.deepEqual(regs[1].samples, [1, 3, 2, 4, 3, 5]);

  const byId = new Map(regs.map((r) => [r.id, r]));
  assert.equal(isValidRegisterId(0, byId), true);
  assert.equal(isValidRegisterId(1, byId), true);
  assert.equal(isValidRegisterId(null, byId), false);
  assert.equal(isValidRegisterId(999, byId), false);

  const treeNodes = buildRegisterTreeNodes(regs);
  assert.ok(treeNodes.some((n) => n.id === 0 && n.parentId === 1000));
  assert.ok(treeNodes.some((n) => n.id === 1 && n.parentId === 1000));
});

test('layout resolution handles 320 px drawer and 1280 px split modes', () => {
  assert.equal(resolveEffectiveLayout('auto', 320, 720), 'drawer');
  assert.equal(resolveEffectiveLayout('auto', 1280, 720), 'split');
  assert.equal(resolveEffectiveLayout('split', 320, 720), 'split');
  assert.equal(resolveEffectiveLayout('drawer', 1280, 720), 'drawer');
});

test('active draft detection and hidden-filter visibility checks preserve ID 0', () => {
  assert.equal(hasActiveFieldDraft(undefined), false);
  assert.equal(hasActiveFieldDraft({}), false);
  assert.equal(
    hasActiveFieldDraft({ divider: { raw: '99', valid: false, error: 'Out of range' } }),
    true
  );

  const regs = createSyntheticRegisters(4);
  const cols = [
    { id: 'name', label: 'Register', value: (r) => r.name },
    { id: 'bank', label: 'Bank', value: (r) => r.bank },
  ];

  const visNormal = checkSelectedVisibility(
    0,
    regs,
    cols,
    DEFAULT_EXPANDED_BANK_IDS,
    '',
    { ...defaultQuery, pageSize: 32 }
  );
  assert.equal(visNormal.hiddenByFilter, false);

  const visFilteredOut = checkSelectedVisibility(
    0,
    regs,
    cols,
    DEFAULT_EXPANDED_BANK_IDS,
    'DMA',
    { ...defaultQuery, pageSize: 32 }
  );
  assert.equal(visFilteredOut.hiddenInTree, true);
  assert.equal(visFilteredOut.hiddenByFilter, true);

  const expanded = ensureSubjectAncestorsExpanded([], regs[0]);
  assert.ok(expanded.includes(900));
  assert.ok(expanded.includes(regs[0].bankNodeId));
});

test('SSR renders MasterDetail with numeric ID 0 selected cleanly', () => {
  const html = renderToStaticMarkup(
    createElement(MasterDetail, {
      initialSelectedId: 0,
      chartRenderer: 'svg',
    })
  );
  assert.match(html, /data-selected-id="0"/);
  assert.match(html, /SYS_CORE_CLK_CTRL/);
  assert.match(html, /Subject ID 0/);
});
