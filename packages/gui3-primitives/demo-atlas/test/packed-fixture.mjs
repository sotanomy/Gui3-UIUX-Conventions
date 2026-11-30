import { readFile, realpath, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { resolve, relative, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);

export async function makeFixture() {
  const lock = JSON.parse(await readFile(join(root, 'package-lock.json')));
  const entry = lock.packages['node_modules/@gui3/primitives'];
  assert.equal(entry.version, '0.1.0-alpha.2', 'the lab must consume the candidate package');
  assert.match(entry.resolved, /^file:.*\.tgz$/);
  const tarball = resolve(root, entry.resolved.slice(5));
  const archive = await readFile(tarball);
  const digest = createHash('sha512').update(archive).digest('base64');
  assert.equal(entry.integrity, 'sha512-' + digest, 'lockfile integrity must match the delivered tarball');
  const installed = dirname(require.resolve('@gui3/primitives/package.json'));
  assert.equal(await realpath(installed), resolve(root, 'node_modules/@gui3/primitives'), 'test a private installed package without source links');
  const directory = await mkdtemp(join(tmpdir(), 'gui3-packed-control-test-'));
  try {
    const compiled = await build({
      absWorkingDir: root, entryPoints: ['test/control-fixture.jsx'], outdir: directory,
      jsx: 'automatic', bundle: true, format: 'iife', metafile: true, write: false, minify: true,
      define: {'process.env.NODE_ENV': '"production"'}
    });
    // Compare every bundled N06 module with the packed file, including the stylesheet.
    // Modern Windows, macOS and Linux all ship a tar CLI.
    const packedInputs = Object.keys(compiled.metafile.inputs)
      .map(input => resolve(root, input))
      .filter(input => input.startsWith(installed + '/')
        || input.startsWith(installed + '\\'));
    assert.ok(packedInputs.length > 18, 'bundle must load candidate modules from the installed package');
    for (const input of packedInputs) {
      const member = 'package/' + relative(installed, input).replaceAll('\\', '/');
      const expected = execFileSync('tar', ['-xOf', tarball, member]);
      assert.deepEqual(await readFile(input), expected, 'installed bytes differ from tarball: ' + member);
    }
    const js = compiled.outputFiles.find(file => file.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
    const css = compiled.outputFiles.find(file => file.path.endsWith('.css')).text;
    const layout = 'body{margin:8px;font:14px sans-serif}main{display:flex;flex-flow:column;align-items:flex-start;gap:5px}iframe{width:min(94%,400px);height:250px}pre{max-width:100%;white-space:pre-wrap;overflow-wrap:anywhere}';
    const document = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Control fixture</title><style id="fixture-css">'
      + css + layout + '</style></head><body><div id="root"></div><script>' + js + '</script></body></html>';
    const outputPath = join(directory, 'fixture.html');
    await writeFile(outputPath, document);
    return {url: pathToFileURL(outputPath).href, version: entry.version, digest,
      dispose: () => rm(directory, {recursive: true, force: true})};
  } catch (error) {
    await rm(directory, {recursive: true, force: true});
    throw error;
  }
}
