import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const generator = 'tools/consistency/generate-registries.mjs';
const ownerPaths = {
  components: 'packages/gui3-containers/registry/containers.registry.json',
  tokens: 'packages/gui3-tokens/tokens/geometry.dtcg.json',
  commands: 'packages/gui3-qa/src/host.ts',
};
const generated = name => '.agent/generated/' + name + '.json';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'gui3-registries-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const relative of ['packages', 'config/package-catalog.json', generator, 'tools/consistency/ts-strip.mjs', 'tools/repository/package-workflow.mjs']) {
    const destination = join(root, relative);
    mkdirSync(dirname(destination), { recursive: true });
    cpSync(join(repo, relative), destination, {
      recursive: true,
      filter: path => basename(path) !== 'node_modules',
    });
  }
  function read(relative) { return readFileSync(join(root, relative), 'utf8'); }
  function json(relative) { return JSON.parse(read(relative)); }
  function write(relative, value) {
    mkdirSync(dirname(join(root, relative)), { recursive: true });
    writeFileSync(join(root, relative), typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
  }
  function run(...args) {
    const result = spawnSync(process.execPath, [generator, ...args], { cwd: root, encoding: 'utf8' });
    if (result.error) throw result.error;
    return result;
  }
  return { root, read, json, write, run };
}

function succeeds(result) {
  assert.equal(result.status, 0, result.stderr);
}

test('default check detects missing, stale and unmanaged JSON without changing it', t => {
  const f = fixture(t);
  const commandFile = generated('command-registry');
  assert.equal(f.run().status, 1);
  assert.equal(existsSync(join(f.root, '.agent/generated')), false);
  succeeds(f.run('--write'));
  const original = f.read(commandFile);
  succeeds(f.run('--check'));
  if (Number(process.versions.node.split('.')[0]) >= 22) {
    succeeds(spawnSync(process.execPath, ['--no-experimental-strip-types', generator, '--check'], { cwd: f.root, encoding: 'utf8' }));
  }
  f.write(commandFile, '{}\n');
  const stale = f.run();
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /stale: .*command-registry\.json/);
  assert.equal(f.read(commandFile), '{}\n');
  succeeds(f.run('--write'));
  assert.equal(f.read(commandFile), original);
  assert.match(f.run('--write').stdout, /0 updated/);
  f.write(generated('manual-catalog'), {});
  const unmanaged = f.run();
  assert.equal(unmanaged.status, 1);
  assert.match(unmanaged.stderr, /Unmanaged catalog.*manual-catalog/);
  // Verify that building the token manifest left no generated outputs in its owning package.
  assert.equal(existsSync(join(f.root, 'packages/gui3-tokens/registry/tokens.registry.json')),
    existsSync(join(repo, 'packages/gui3-tokens/registry/tokens.registry.json')));
});

test('source changes recompute component imports, token values and live scoped commands', t => {
  const f = fixture(t);
  succeeds(f.run('--write'));
  const container = f.json(ownerPaths.components);
  container.entries.find(item => item.name === 'NestedActivityBar').intent = 'fixture-intent';
  f.write(ownerPaths.components, container);
  const geometry = f.json(ownerPaths.tokens);
  geometry.shell['activity-bar-width'].$value.value += 1;
  f.write(ownerPaths.tokens, geometry);
  f.write(ownerPaths.commands, f.read(ownerPaths.commands).replaceAll("'ui.inspect'", "'ui.registry-test'"));
  const manifestPath = 'packages/gui3-qa/package.json';
  const qa = f.json(manifestPath);
  qa.contributes = { commands: [{ command: 'fixture.native', title: 'Fixture command' }] };
  f.write(manifestPath, qa);
  f.write('examples/host/package.json', { contributes: { commands: [{ command: 'example.only' }] } });

  const before = f.run();
  assert.equal(before.status, 1);
  for (const name of ['component-registry', 'token-manifest', 'command-registry']) {
    assert.ok(before.stderr.includes(generated(name)));
  }
  succeeds(f.run('--write'));
  succeeds(f.run());
  const group = f.json(generated('component-registry')).packages.find(item => item.package === container.package);
  assert.equal(group.source, ownerPaths.components);
  assert.equal(group.entries.find(item => item.name === 'NestedActivityBar').intent, 'fixture-intent');
  assert.equal(group.entries.find(item => item.name === 'NestedActivityBar').importFrom, container.package);
  assert.equal(group.entries.find(item => item.name === 'ActionBar').aliasOf, 'Toolbar');
  const tokens = f.json(generated('token-manifest')).tokens;
  assert.equal(tokens.find(item => item.name === 'activity-bar-width').fallback, geometry.shell['activity-bar-width'].$value.value + 'px');
  const { commands } = f.json(generated('command-registry'));
  assert.ok(commands.some(item => item.id === 'ui.registry-test' && item.scope === 'qa-command-bridge' && item.source === ownerPaths.commands));
  assert.ok(commands.some(item => item.id === 'fixture.native' && item.scope === 'extension-contribution' && item.source === manifestPath));
  assert.ok(commands.every(item => item.id !== 'ui.inspect' && item.id !== 'example.only'));
});

test('a missing owner, duplicate component or unregistered QA ID blocks writing any catalog', t => {
  const f = fixture(t);
  succeeds(f.run('--write'));
  const tokenFile = generated('token-manifest');
  const original = f.read(tokenFile);
  const geometry = f.read(ownerPaths.tokens);
  rmSync(join(f.root, ownerPaths.tokens));
  const missing = f.run('--write');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /geometry\.dtcg\.json/);
  const changed = JSON.parse(geometry);
  changed.shell['activity-bar-width'].$value.value += 1;
  f.write(ownerPaths.tokens, changed);
  const components = f.json(ownerPaths.components);
  const duplicate = components.entries.find(item => item.kind === 'component');
  f.write(ownerPaths.components, { ...components, entries: [...components.entries, duplicate] });
  const repeated = f.run('--write');
  assert.equal(repeated.status, 1);
  assert.match(repeated.stderr, /Duplicate component name/);
  f.write(ownerPaths.components, components);
  f.write(ownerPaths.commands, f.read(ownerPaths.commands) + "\nexport const ORPHAN_COMMAND_ID = 'fixture.orphan';\n");
  const orphan = f.run('--write');
  assert.equal(orphan.status, 1);
  assert.match(orphan.stderr, /cannot resolve ORPHAN_COMMAND_ID.*fixture\.orphan/);
  assert.equal(f.read(tokenFile), original);
});

test('a selected catalog with only the token owner produces empty component and command sets', t => {
  const f = fixture(t);
  const path = 'config/package-catalog.json';
  const catalog = f.json(path);
  catalog.packages = catalog.packages.filter(item => item.name === '@gui3/tokens');
  f.write(path, catalog);
  succeeds(f.run('--write'));
  assert.deepEqual(f.json(generated('component-registry')).packages, []);
  assert.deepEqual(f.json(generated('command-registry')).commands, []);
  assert.ok(f.json(generated('token-manifest')).tokens.length > 0);
});
