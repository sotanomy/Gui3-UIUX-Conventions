import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'gui3-consumer-'));
const npm = process.env.npm_execpath;
// npm.cmd requires a shell on Windows. npm run check:install supplies npm's actual JS entry point.
assert.ok(npm, 'Run npm run check:install from integration/.');
const run = (args, wanted = 0) => {
  const result = spawnSync(process.execPath, args, { cwd: temp, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status, wanted, result.stdout + result.stderr);
  return result.stdout;
};
try {
  writeFileSync(join(temp, 'package.json'), '{"name":"gui3-example-consumer","version":"0.0.0","private":true,"type":"module"}');
  const tarballs = ['gui3-lint-0.1.0.tgz', 'gui3-ux-core-0.1.0.tgz', 'gui3-standards-0.4.1.tgz', 'gui3-tokens-0.4.0.tgz'];
  run([npm, 'install', '--ignore-scripts', '--no-audit', '--no-fund', ...tarballs.map(n => join(root, 'artifacts', n)), 'react@19.2.4', 'react-dom@19.2.4']);
  const fromApp = createRequire(join(temp, 'package.json'));
  const registry = JSON.parse(readFileSync(fromApp.resolve('@gui3/ux-core/registry')));
  assert.equal(registry.node, 'N05');
  writeFileSync(join(temp, 'use.mjs'), `
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Icon, BasePressable, Portal, toThemeIcon } from '@gui3/ux-core';
import { attachRovingFocus, registerOverlay } from '@gui3/ux-core/dom';
import { loadRegistries } from '@gui3/lint/registry';
assert.match(renderToStaticMarkup(createElement(Icon, { name:'search', label:'Find' })), /aria-label="Find"/);
assert.match(renderToStaticMarkup(createElement(BasePressable, { pending:true, onCommand(){} }, 'Apply')), /aria-busy="true"/);
assert.equal(renderToStaticMarkup(createElement(Portal, { trigger:null }, 'No owner yet')), '');
assert.equal(typeof attachRovingFocus + typeof registerOverlay, 'functionfunction');
assert.equal(toThemeIcon('inspect').id, 'inspect');
const loaded = loadRegistries();
assert.ok(loaded.paths.tokens.includes('@gui3') && loaded.paths.standards.includes('@gui3'));
assert.ok(loaded.icons.has('inspect') && loaded.tokens.has('--gui3-focus-ring'));
`.trimStart());
  run(['use.mjs']);
  const bin = join(temp,'node_modules','@gui3','lint','bin','gui3-lint.mjs');
  mkdirSync(join(temp, 'src'));
  writeFileSync(join(temp, 'src/view.tsx'), "import {Icon} from '@gui3/ux-core'; export const view = <Icon name='search'/>;");
  writeFileSync(join(temp, 'src/view.css'), '.gui3-root .inspect { color:var(--gui3-editor-fg); }');
  const clean = JSON.parse(run([bin, '--format','json','--max-warnings','0','src']));
  assert.equal(clean.errors + clean.warnings, 0);
  writeFileSync(join(temp, 'src/view.tsx'), "import {Icon} from '@gui3/ux-core'; export const view = <button><Icon name='missing-example-icon'/></button>;");
  writeFileSync(join(temp, 'src/view.css'), 'body { padding:13px; color:#abc; }');
  const violations = JSON.parse(run([bin, '--format','json','src'], 1));
  assert.ok(violations.errors >= 5);
  assert.ok(violations.diagnostics.every(d => d.line >= 1 && d.column >= 1));
  console.log('Clean npm consumer verified both tarballs. SSR, subpath exports and installed N01/N03 registries passed.');
  console.log('A valid TSX/CSS pair passed. The invalid pair returned exit 1 with ' + violations.errors + ' located findings.');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
