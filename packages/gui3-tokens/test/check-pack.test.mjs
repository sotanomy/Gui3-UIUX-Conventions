import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  expectedTarballFilename,
  resolveNpmCli,
  runPackCheck,
  selectPackedTarball
} from '../scripts/check-pack.mjs';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'));
const expectedFilename = expectedTarballFilename(manifest);

// Real metadata fields observed from npm 10.9.11 / 11.21.3 (array) and npm 12.2.2 (package-keyed object).
function samplePackEntry(overrides = {}) {
  return {
    id: `${manifest.name}@${manifest.version}`,
    name: manifest.name,
    version: manifest.version,
    size: 43656,
    unpackedSize: 276346,
    shasum: 'a4f2699b47e57b4cde5711c2044c922b324e3253',
    integrity: 'sha512-8ftnazW6cxiRVG0Z31vKZNtwGllFoBaLlUpC7yGRdRvy6jkku2yCuCXM5sGxMhRY/2kXfLBJXtzHglsVZRUHCw==',
    filename: expectedFilename,
    files: [
      { path: 'dist/index.d.ts', size: 2130, mode: 420 },
      { path: 'dist/index.mjs', size: 2073, mode: 420 },
      { path: 'dist/tokens.css', size: 18132, mode: 420 },
      { path: 'package.json', size: 1213, mode: 420 },
      { path: 'registry/tokens.registry.json', size: 75753, mode: 420 }
    ],
    entryCount: 5,
    bundled: [],
    ...overrides
  };
}

function extractLiveEntry(rawPackJson) {
  const parsed = JSON.parse(rawPackJson);
  if (Array.isArray(parsed)) {
    assert.equal(parsed.length, 1);
    return parsed[0];
  }
  assert.ok(parsed && typeof parsed === 'object');
  const values = Object.values(parsed);
  assert.equal(values.length, 1);
  return values[0];
}

test('selectPackedTarball accepts both npm 10/11 array and npm 12 package-keyed object reports', () => {
  const entry = samplePackEntry();

  const fromArray = selectPackedTarball(JSON.stringify([entry], null, 2), manifest);
  assert.equal(fromArray.format, 'array');
  assert.equal(fromArray.id, `@gui3/tokens@${manifest.version}`);
  assert.equal(fromArray.name, '@gui3/tokens');
  assert.equal(fromArray.version, manifest.version);
  assert.equal(fromArray.filename, expectedFilename);

  const fromObject = selectPackedTarball(JSON.stringify({ [manifest.name]: entry }, null, 2), manifest);
  assert.equal(fromObject.format, 'object');
  assert.equal(fromObject.id, `@gui3/tokens@${manifest.version}`);
  assert.equal(fromObject.name, '@gui3/tokens');
  assert.equal(fromObject.version, manifest.version);
  assert.equal(fromObject.filename, expectedFilename);
});

test('selectPackedTarball rejects empty, ambiguous and mismatched npm pack reports', () => {
  const valid = samplePackEntry();
  const other = samplePackEntry({
    id: '@gui3/ux-core@0.1.0',
    name: '@gui3/ux-core',
    version: '0.1.0',
    filename: 'gui3-ux-core-0.1.0.tgz'
  });

  // Empty reports
  for (const emptyInput of ['', '   \n\t  ', '[]', '{}', [], {}]) {
    assert.throws(() => selectPackedTarball(emptyInput, manifest), /Empty npm pack report/);
  }

  // Ambiguous reports (multiple tarballs or unkeyed multi-field object)
  assert.throws(
    () => selectPackedTarball(JSON.stringify([valid, other]), manifest),
    /Ambiguous npm pack report/
  );
  assert.throws(
    () => selectPackedTarball(JSON.stringify([valid, valid]), manifest),
    /Ambiguous npm pack report/
  );
  assert.throws(
    () => selectPackedTarball(JSON.stringify({ '@gui3/tokens': valid, '@gui3/ux-core': other }), manifest),
    /Ambiguous npm pack report/
  );
  assert.throws(
    () => selectPackedTarball(JSON.stringify(valid), manifest),
    /Ambiguous npm pack report/
  );

  // Malformed or mismatched reports
  assert.throws(() => selectPackedTarball('{not-valid-json', manifest), /Invalid npm pack --json report/);
  for (const nonCollection of ['null', '42', '"gui3-tokens-0.4.0.tgz"', 'true', null, 42]) {
    assert.throws(() => selectPackedTarball(nonCollection, manifest), /Mismatched npm pack report/);
  }
  for (const badEntry of [[null], [123], [[]], { '@gui3/tokens': null }, { '@gui3/tokens': [] }]) {
    assert.throws(() => selectPackedTarball(badEntry, manifest), /Mismatched npm pack entry/);
  }
  assert.throws(
    () => selectPackedTarball({ '@gui3/ux-core': valid }, manifest),
    /Mismatched npm pack report key/
  );
  assert.throws(
    () => selectPackedTarball([other], manifest),
    /Mismatched npm pack package name/
  );
  assert.throws(
    () => selectPackedTarball({ '@gui3/tokens': samplePackEntry({ name: '@gui3/ux-core' }) }, manifest),
    /Mismatched npm pack package name/
  );
  assert.throws(
    () => selectPackedTarball([samplePackEntry({ version: '0.3.9', id: '@gui3/tokens@0.3.9' })], manifest),
    /Mismatched npm pack package version/
  );
  assert.throws(
    () => selectPackedTarball({ '@gui3/tokens': samplePackEntry({ id: '@gui3/tokens@0.3.9' }) }, manifest),
    /Mismatched npm pack package id/
  );
  for (const badFilename of [
    '',
    null,
    'gui3-ux-core-0.1.0.tgz',
    'gui3-tokens-0.3.9.tgz',
    '../gui3-tokens-0.4.0.tgz',
    'nested/gui3-tokens-0.4.0.tgz',
    'nested\\gui3-tokens-0.4.0.tgz'
  ]) {
    assert.throws(
      () => selectPackedTarball([samplePackEntry({ filename: badFilename })], manifest),
      /Mismatched npm pack filename/
    );
  }
});

test('runPackCheck rejects empty, ambiguous, mismatched and disk-inconsistent pack outputs before consumer install', async () => {
  await assert.rejects(
    () => runPackCheck({ root: packageRoot, packRunner: async () => '[]' }),
    /Empty npm pack report/
  );
  await assert.rejects(
    () => runPackCheck({ root: packageRoot, packRunner: async () => '{}' }),
    /Empty npm pack report/
  );
  await assert.rejects(
    () => runPackCheck({
      root: packageRoot,
      packRunner: async () => JSON.stringify({
        '@gui3/tokens': samplePackEntry(),
        '@gui3/ux-core': samplePackEntry({
          id: '@gui3/ux-core@0.1.0',
          name: '@gui3/ux-core',
          version: '0.1.0',
          filename: 'gui3-ux-core-0.1.0.tgz'
        })
      })
    }),
    /Ambiguous npm pack report/
  );
  await assert.rejects(
    () => runPackCheck({
      root: packageRoot,
      packRunner: async () => JSON.stringify({
        '@gui3/ux-core': samplePackEntry({
          id: '@gui3/ux-core@0.1.0',
          name: '@gui3/ux-core',
          version: '0.1.0',
          filename: 'gui3-ux-core-0.1.0.tgz'
        })
      })
    }),
    /Mismatched npm pack report key/
  );

  // Valid JSON report but missing archive on disk
  await assert.rejects(
    () => runPackCheck({
      root: packageRoot,
      packRunner: async () => JSON.stringify([samplePackEntry()])
    }),
    /Expected 1 packed \.tgz file/
  );

  // Valid JSON report but extra ambiguous .tgz file on disk
  await assert.rejects(
    () => runPackCheck({
      root: packageRoot,
      packRunner: async ({ packDir }) => {
        await writeFile(join(packDir, expectedFilename), 'stub');
        await writeFile(join(packDir, 'gui3-ux-core-0.1.0.tgz'), 'stub');
        return JSON.stringify({ [manifest.name]: samplePackEntry() });
      }
    }),
    /Expected 1 packed \.tgz file/
  );

  assert.throws(
    () => resolveNpmCli({ env: { PATH: '' }, execPath: '/nonexistent/bin/node', platform: 'linux' }),
    /Run this check with npm run check:pack/
  );
});

test('runPackCheck installs packed tarball offline and verifies all 100 roles on both array and object pack reports', async () => {
  const arrayResult = await runPackCheck({
    root: packageRoot,
    transformPackOutput: raw => JSON.stringify([extractLiveEntry(raw)], null, 2)
  });
  assert.equal(arrayResult.format, 'array');
  assert.equal(arrayResult.filename, expectedFilename);
  assert.ok(arrayResult.bytes > 0);
  assert.match(
    arrayResult.probeOutput,
    /Offline tarball: @gui3\/tokens@0\.13\.0, all 100 roles and all public subpaths passed\./
  );

  const objectResult = await runPackCheck({
    root: packageRoot,
    transformPackOutput: raw => {
      const entry = extractLiveEntry(raw);
      return JSON.stringify({ [entry.name]: entry }, null, 2);
    }
  });
  assert.equal(objectResult.format, 'object');
  assert.equal(objectResult.filename, expectedFilename);
  assert.equal(objectResult.bytes, arrayResult.bytes);
  assert.match(
    objectResult.probeOutput,
    /Offline tarball: @gui3\/tokens@0\.13\.0, all 100 roles and all public subpaths passed\./
  );
});
