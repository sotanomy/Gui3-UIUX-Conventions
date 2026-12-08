// @gui3/design-governance 0.1.0: each rule catches its deliberate fault and leaves the compliant form alone.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as g from '../src/index.js';

test('48-profile matrix: 4 themes x 2 densities x 2 Activity Bar sizes x 3 tab modes', () => {
  const m = g.profileMatrix();
  assert.equal(m.length, 48);
  assert.equal(m[0].id, 0);
  assert.deepEqual(m[0], { id: 0, theme: 'GitHub Light Default', density: 'compact', activityBar: 'regular', tabs: 'regular' });
});

test('raw colour and raw control are caught; token roles and primitives pass', () => {
  assert.equal(g.rawColors('a.css', '.x{color:#ff0000}').length, 1);
  assert.equal(g.rawColors('a.css', '.x{color:rgb(1,2,3)}').length, 1);
  assert.equal(g.rawColors('a.css', '.x{color:var(--gui3-editor-fg)}').length, 0);
  assert.equal(g.rawColors('a.tsx', 'const href = "#top"; // #fff in a comment').length, 0);
  assert.equal(g.rawControls('a.tsx', 'return <button onClick={f}>x</button>;').length, 1);
  assert.equal(g.rawControls('a.tsx', 'return <Button onCommand={f}>x</Button>;').length, 0);
});

test('ID 0 truthiness, pseudo-icons, copied fonts and breakout pages are caught', () => {
  assert.equal(g.idZeroFalsy('a.tsx', 'if (!entityId) return null;').length, 1);
  assert.equal(g.idZeroFalsy('a.tsx', 'if (entityId === null) return null;').length, 0);
  assert.equal(g.pseudoIcons('a.css', 'i.ic-search::before{content:"s"}').length, 1);
  assert.equal(g.copiedFont('packages/gui3-qa/fonts/custom-icons.woff2').length, 1);
  assert.equal(g.copiedFont('packages/gui3-icons/fonts/custom-icons.woff2').length, 0);
  assert.equal(g.breakoutPage('x/index.html', '<main><ul class="cards"></ul></main>').length >= 1, true);
  assert.equal(g.breakoutPage('x/index.html', '<body><div id="gui3-workbench" class="gui3-root g3af-frame"></div></body>').length, 0);
  assert.equal(g.breakoutPage('x/index.html', '<div class="gui3-root g3af-frame"></div><iframe src="a.html"></iframe>').length, 1);
});

test('suppression comments are debt', () => {
  assert.equal(g.suppressions('a.tsx', '// eslint-disable-next-line\nconst a = 1;').length, 1);
});
