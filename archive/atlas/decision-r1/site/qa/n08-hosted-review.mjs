import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const load = name => readFile(new URL('../' + name, import.meta.url), 'utf8');

test('the site hosts the exact N08 demo embedded in the current package chooser', async () => {
  const [portable, hosted, script, chooser] = await Promise.all([
    load('assets/package-decision-atlas.html'),
    load('dist/n08-tree-atlas.html'),
    load('dist/n08-tree-atlas.js'),
    load('dist/package-decision-atlas.html'),
  ]);
  const block = portable.match(/<script type="application\/octet-stream" id="embedded-n08">([^<]+)<\/script>/);
  assert.ok(block, 'portable chooser includes N08');
  const original = Buffer.from(block[1], 'base64').toString('utf8');
  const runtime = '<script src="./n08-tree-atlas.js"></script>';
  assert.ok(hosted.includes(runtime));
  assert.equal(hosted.replace(runtime, () => '<script>' + script + '</script>'), original);
  const manifest = JSON.parse(chooser.match(/id="atlas-manifest" type="application\/json">([^<]+)<\/script>/)[1]);
  const tree = manifest.packageMatrix.nodes.find(node => node.id === 'N08');
  assert.equal(tree.status, 'candidate');
  assert.equal(tree.version, '0.1.0-alpha.1');
  assert.equal(tree.devReview.file, '?atlas=n08#collapse');
  assert.equal(tree.devReview.scale, '?atlas=n08#scale');
  assert.equal(tree.npm.peerDependencies['@gui3/containers'], '0.1.0-alpha.3');
  assert.equal(tree.npm.peerDependencies['@gui3/primitives'], '0.1.0-alpha.2');
  assert.equal(tree.npm.peerDependencies['@gui3/ux-core'], '0.1.0');
  assert.equal(manifest.decisions.results.find(result => result.id === 'tree-data').packages[0], 'N08');
});
