import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = name => readFile(new URL('../' + name, import.meta.url), 'utf8');
const portable = await read('assets/package-decision-atlas.html');

for (const [id, page] of [
  ['n09', 'n09-forms-atlas'],
  ['n08-n09', 'n08-n09-handoff'],
  ['n08-n09-review', 'n08-n09-summary-review'],
]) {
  test('hosted ' + page + ' reproduces the embedded review', async () => {
    const marker = 'id="embedded-' + id + '">';
    assert.ok(portable.includes(marker));
    const original = Buffer.from(portable.split(marker)[1].split('<')[0], 'base64').toString('utf8');
    const [hosted, runtime] = await Promise.all([read('dist/' + page + '.html'), read('dist/' + page + '.js')]);
    const external = '<script src="./' + page + '.js"></script>';
    assert.ok(hosted.includes(external));
    assert.equal(hosted.replace(external, () => '<script>' + runtime + '</script>'), original);
  });
}

test('Forms records current Dev provenance and the published peer ranges', () => {
  const marker = '<script id="atlas-manifest" type="application/json">';
  const manifest = JSON.parse(portable.split(marker)[1].split('</script>')[0]);
  const forms = manifest.packageMatrix.nodes.find(node => node.id === 'N09');
  assert.equal(forms.status, 'candidate');
  assert.equal(forms.version, '0.1.0-alpha.1');
  assert.deepEqual(forms.gates, ['M5']);
  assert.equal(forms.npm.peerDependencies['@gui3/containers'], '0.1.0-alpha.2 || 0.1.0-alpha.3');
  assert.equal(forms.npm.peerDependencies['@gui3/primitives'], '0.1.0-alpha.1 || 0.1.0-alpha.2');
  assert.equal(manifest.decisions.results.find(result => result.id === 'form-data').packages[0], 'N09');
  assert.ok(portable.includes('1cACkjM73FqObcSJLO1UjMso3yy4vEMBK'));
});
