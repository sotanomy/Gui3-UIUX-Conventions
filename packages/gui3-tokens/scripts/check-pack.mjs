import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const defaultRoot = fileURLToPath(new URL('../', import.meta.url));

const CONSUMER_PROBE = `
  import assert from 'node:assert/strict';
  import { readFile } from 'node:fs/promises';
  import { tokenNames,tokenVariable } from '@gui3/tokens';
  const resolve = key => new URL(import.meta.resolve('@gui3/tokens/' + key));
  const json = async key => JSON.parse(await readFile(resolve(key),'utf8'));
  const [registry,geom,palette,manifest] = await Promise.all(['registry','geometry.dtcg.json','palette.dtcg.json','package.json'].map(json));
  assert.deepEqual(registry, await json('registry/tokens.registry.json'));
  assert.deepEqual(registry.themeProfiles, await json('profiles'));
  for (const profile of Object.values(registry.themeProfiles).filter(p=>p.licenseFile)) {
    const text = await readFile(new URL(profile.licenseFile,resolve('package.json')),'utf8');
    assert.ok(text.includes(profile.attribution));
  }
  assert.equal(registry.version,manifest.version);
  assert.equal(registry.tokens.length,100);
  const css = await readFile(resolve('tokens.css'),'utf8');
  const exportsUrl = new URL(import.meta.resolve('@gui3/tokens'));
  const declarations = await readFile(new URL('index.d.ts',exportsUrl),'utf8');
  for (const t of registry.tokens) {
    assert.ok(tokenNames.includes(t.name));
    assert.equal(tokenVariable(t.name),'var(' + t.css + ')');
    assert.ok(css.includes(t.css + ':'));
    assert.ok(declarations.includes(JSON.stringify(t.name)));
    assert.ok((geom[t.group] || palette[t.group])[t.name]);
  }
  console.log('Offline tarball: ' + manifest.name + '@' + manifest.version + ', all ' + registry.tokens.length + ' roles and all public subpaths passed.');
`;

function isPlainObject(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function expectedTarballFilename(manifest) {
  assert.ok(
    isPlainObject(manifest) && typeof manifest.name === 'string' && manifest.name.length > 0 &&
      typeof manifest.version === 'string' && manifest.version.length > 0,
    'Expected package manifest with non-empty name and version.'
  );
  return `${manifest.name.replace(/^@/, '').replace('/', '-')}-${manifest.version}.tgz`;
}

export function selectPackedTarball(rawReport, manifest) {
  const expectedFilename = expectedTarballFilename(manifest);
  const expectedName = manifest.name;
  const expectedVersion = manifest.version;
  const expectedId = `${expectedName}@${expectedVersion}`;

  let parsed = rawReport;
  if (typeof rawReport === 'string') {
    if (rawReport.trim().length === 0) {
      throw new Error(`Empty npm pack report: expected ${expectedId}, got empty output.`);
    }
    try {
      parsed = JSON.parse(rawReport);
    } catch (error) {
      throw new Error(`Invalid npm pack --json report for ${expectedId}: ${error.message}`);
    }
  }

  let format;
  let entry;
  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      throw new Error(`Empty npm pack report: expected 1 tarball entry for ${expectedId}, got 0.`);
    }
    if (parsed.length !== 1) {
      throw new Error(`Ambiguous npm pack report: expected 1 tarball entry for ${expectedId}, got ${parsed.length}.`);
    }
    format = 'array';
    entry = parsed[0];
  } else if (isPlainObject(parsed)) {
    const keys = Object.keys(parsed);
    if (keys.length === 0) {
      throw new Error(`Empty npm pack report: expected key "${expectedName}" for ${expectedId}, got 0 keys.`);
    }
    if (keys.length !== 1) {
      throw new Error(
        `Ambiguous npm pack report: expected single key "${expectedName}" for ${expectedId}, got ${keys.length} (${keys.join(', ')}).`
      );
    }
    const [key] = keys;
    if (key !== expectedName) {
      throw new Error(`Mismatched npm pack report key: expected "${expectedName}", got "${key}".`);
    }
    format = 'object';
    entry = parsed[key];
  } else {
    const kind = parsed === null ? 'null' : typeof parsed;
    throw new Error(
      `Mismatched npm pack report: expected an array or package-keyed object for ${expectedId}, got ${kind}.`
    );
  }

  if (!isPlainObject(entry)) {
    const kind = entry === null ? 'null' : Array.isArray(entry) ? 'array' : typeof entry;
    throw new Error(`Mismatched npm pack entry for ${expectedId}: expected an object, got ${kind}.`);
  }
  if (entry.name !== expectedName) {
    throw new Error(`Mismatched npm pack package name: expected "${expectedName}", got ${JSON.stringify(entry.name)}.`);
  }
  if (entry.version !== expectedVersion) {
    throw new Error(
      `Mismatched npm pack package version: expected "${expectedVersion}", got ${JSON.stringify(entry.version)}.`
    );
  }
  if (entry.id !== undefined && entry.id !== expectedId) {
    throw new Error(`Mismatched npm pack package id: expected "${expectedId}", got ${JSON.stringify(entry.id)}.`);
  }
  if (typeof entry.filename !== 'string' || entry.filename.length === 0) {
    throw new Error(`Mismatched npm pack filename: expected "${expectedFilename}", got ${JSON.stringify(entry.filename)}.`);
  }
  if (
    entry.filename !== basename(entry.filename) ||
    /[/\\]/.test(entry.filename) ||
    entry.filename === '.' ||
    entry.filename === '..'
  ) {
    throw new Error(`Mismatched npm pack filename: unsafe path ${JSON.stringify(entry.filename)}.`);
  }
  if (entry.filename !== expectedFilename) {
    throw new Error(`Mismatched npm pack filename: expected "${expectedFilename}", got ${JSON.stringify(entry.filename)}.`);
  }

  return {
    format,
    id: expectedId,
    name: entry.name,
    version: entry.version,
    filename: entry.filename,
    entry
  };
}

export function resolveNpmCli({
  env = process.env,
  execPath = process.execPath,
  platform = process.platform
} = {}) {
  if (typeof env?.npm_execpath === 'string' && env.npm_execpath.length > 0 && existsSync(env.npm_execpath)) {
    return env.npm_execpath;
  }
  const execDir = dirname(execPath);
  for (const candidate of [
    join(execDir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(execDir, 'node_modules', 'npm', 'bin', 'npm-cli.js')
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  const rawPath = env?.PATH ?? env?.Path ?? '';
  const separator = platform === 'win32' ? ';' : ':';
  for (const rawDir of rawPath.split(separator)) {
    const dir = rawDir.replace(/^"+|"+$/g, '');
    if (!dir) continue;
    for (const candidate of [
      join(dir, 'node_modules', 'npm', 'bin', 'npm-cli.js'),
      join(dir, '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
      join(dir, '..', 'npm', 'bin', 'npm-cli.js')
    ]) {
      if (existsSync(candidate)) return candidate;
    }
    if (platform !== 'win32') {
      const npmBin = join(dir, 'npm');
      try {
        if (existsSync(npmBin)) {
          const target = realpathSync(npmBin);
          if (/\.[cm]?js$/i.test(target) && existsSync(target)) return target;
        }
      } catch {
        // Ignore broken PATH symlinks.
      }
    }
  }
  assert.fail('Run this check with npm run check:pack or place npm on PATH.');
}

function buildIsolatedNpmEnv(env, cacheDir) {
  const clean = { ...env };
  delete clean.NODE_TEST_CONTEXT;
  for (const key of Object.keys(clean)) {
    if (/^npm_config_(?:local_|global_)?prefix$/i.test(key)) {
      delete clean[key];
    }
  }
  clean.npm_config_cache = cacheDir;
  clean.npm_config_offline = 'true';
  return clean;
}

export async function runPackCheck({
  root = defaultRoot,
  env = process.env,
  execPath = process.execPath,
  platform = process.platform,
  packRunner,
  transformPackOutput
} = {}) {
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const npmCli = packRunner ? null : resolveNpmCli({ env, execPath, platform });
  const temp = await mkdtemp(join(tmpdir(), 'gui3-pack-'));
  const packDir = join(temp, 'pack');
  const consumer = join(temp, 'consumer');
  const runEnv = buildIsolatedNpmEnv(env, join(temp, 'npm-cache'));

  try {
    await mkdir(packDir, { recursive: true });
    const rawPackOutput = packRunner
      ? await packRunner({ root, packDir, npmCli, execPath, env: runEnv, manifest })
      : execFileSync(
          execPath,
          [npmCli, 'pack', '--ignore-scripts', '--json', '--pack-destination', packDir],
          { cwd: root, env: runEnv, encoding: 'utf8' }
        );
    const effectiveOutput = transformPackOutput
      ? await transformPackOutput(rawPackOutput, { packDir, manifest })
      : rawPackOutput;
    const selected = selectPackedTarball(effectiveOutput, manifest);

    const packedArchives = (await readdir(packDir)).filter(file => file.endsWith('.tgz'));
    assert.equal(
      packedArchives.length,
      1,
      `Expected 1 packed .tgz file in ${packDir}, found ${packedArchives.length} (${packedArchives.join(', ') || 'none'}).`
    );
    assert.equal(
      packedArchives[0],
      selected.filename,
      `Mismatched packed archive on disk: expected "${selected.filename}", found "${packedArchives[0]}".`
    );

    const tarballPath = join(packDir, selected.filename);
    const tarballStat = await stat(tarballPath);
    assert.ok(tarballStat.isFile() && tarballStat.size > 0, `Packed tarball is empty: ${tarballPath}`);

    const installNpmCli = npmCli ?? resolveNpmCli({ env, execPath, platform });
    await mkdir(consumer, { recursive: true });
    await writeFile(join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
    execFileSync(
      execPath,
      [
        installNpmCli,
        'install',
        '--offline',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--no-package-lock',
        tarballPath
      ],
      { cwd: consumer, env: runEnv, encoding: 'utf8' }
    );
    assert.ok(
      existsSync(join(consumer, 'node_modules', '@gui3', 'tokens', 'package.json')),
      'Offline consumer install did not materialize node_modules/@gui3/tokens/package.json.'
    );

    const probeOutput = execFileSync(
      execPath,
      ['--input-type=module', '--eval', CONSUMER_PROBE],
      { cwd: consumer, env: runEnv, encoding: 'utf8' }
    );
    return {
      format: selected.format,
      id: selected.id,
      name: selected.name,
      version: selected.version,
      filename: selected.filename,
      bytes: tarballStat.size,
      probeOutput
    };
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await runPackCheck();
  process.stdout.write(result.probeOutput);
}

