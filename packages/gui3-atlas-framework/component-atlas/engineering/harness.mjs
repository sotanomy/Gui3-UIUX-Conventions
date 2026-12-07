// Shared node:test runner: registers one test per case ID so that
// `node --test --test-name-pattern "<case id>" <file>` replays a single case.
import test from 'node:test';
import assert from 'node:assert/strict';
import { records } from './records.mjs';
import { fixtureFor } from './fixtures.mjs';
import { check, evaluate, rules } from './check.mjs';
import { cases } from './cases.mjs';

export function contextFor(id) {
  const record = records.find(item => item.id === id);
  if (record === undefined) throw new Error('No record ' + String(id));
  return { record: structuredClone(record), fixture: fixtureFor(id) };
}

export function ruleOf(item) {
  const rule = rules.find(candidate => candidate.id === item.rule);
  if (rule === undefined) throw new Error(item.id + ' names unknown rule ' + item.rule);
  return rule;
}

export function runCase(item) {
  const rule = ruleOf(item);
  const targets = rule.component === '*' ? records.map(record => record.id) : [rule.component];
  for (const id of targets) {
    const ctx = contextFor(id);
    if (item.kind === 'pass') {
      assert.deepEqual(evaluate(ctx.record, ctx.fixture), [], `${item.id} on ${id}: passing fixture reports violations`);
    } else if (item.kind === 'fault') {
      assert.deepEqual(check(ctx.record, ctx.fixture), [], `${item.id} on ${id}: fixture must pass before the fault`);
      item.edit(ctx);
      assert.deepEqual(check(ctx.record, ctx.fixture), [rule.id],
        `${item.id} on ${id}: expected exactly ${rule.id}, got ${JSON.stringify(evaluate(ctx.record, ctx.fixture))}`);
    } else if (item.kind === 'assert') {
      item.assert(ctx, assert);
    } else {
      throw new Error(item.id + ' has unknown kind ' + item.kind);
    }
  }
}

// filter: a record id, '*' for the cross-cutting rules, or a predicate on (case, rule).
export function registerCases(filter) {
  const keep = typeof filter === 'function' ? filter : (_item, rule) => rule.component === filter;
  const selected = cases.filter(item => keep(item, ruleOf(item)));
  assert.ok(selected.length > 0, 'no cases selected');
  for (const item of selected) {
    test(`${item.id} · ${item.kind} · ${item.title}`, () => runCase(item));
  }
}
