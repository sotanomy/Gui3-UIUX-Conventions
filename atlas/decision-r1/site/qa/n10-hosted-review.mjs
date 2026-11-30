import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { packageAtlases } from '../src/atlasPages.js';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const chooser = await read('assets/package-decision-atlas.html');
const manifestMarker = '<script id="atlas-manifest" type="application/json">';
const manifest = JSON.parse(chooser.split(manifestMarker)[1].split('</script>')[0]);
const table = manifest.packageMatrix.nodes.find(node => node.id === 'N10');
const name = 'n10-table-atlas';

test('N10 directory and decision routes use the versioned Table candidate', () => {
  assert.equal(table.status, 'candidate');
  assert.equal(table.version, '0.1.0-alpha.1');
  assert.deepEqual(table.dependencies, { runtime: [], peer: ['N03', 'N05', 'N06', 'N07'], dev: ['N04', 'N13'] });
  assert.equal(table.engineReview.file, '?atlas=n10');
  assert.equal(manifest.decisions.results.find(result => result.id === 'table-data').packages[0], table.id);
  assert.equal(packageAtlases.find(page => page.id === 'n10-table').href, './' + name + '.html');
});

test('N10 hosting preserves the portable HTML and script payload', async () => {
  const embedded = chooser.match(/id="embedded-n10">([^<]+)</);
  assert.ok(embedded);
  const source = Buffer.from(embedded[1], 'base64').toString('utf8');
  const [html, runtime, router] = await Promise.all([
    read('dist/' + name + '.html'), read('dist/' + name + '.js'), read('dist/package-decision-atlas.js')
  ]);
  const externalScript = '<script src="./' + name + '.js"></script>';
  assert.ok(html.includes(externalScript));
  assert.equal(html.replace(externalScript, () => '<script>' + runtime + '</script>'), source);
  assert.ok(router.includes('"n10":"' + name + '.html"'));
});
