import { readFile, writeFile, cp, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';
import { list } from 'tar';
import { local, ROOT, cli, json, validate, ajv } from '../scripts/shared.mjs';
import styleConfig from '../config/stylelint.config.mjs';

export async function styles({ dir }) {
  const good = await readFile(
    local('assets/starter/src/inspect-selection.css'),
    'utf8',
  );
  const bad = await readFile(
    local('assets/starter/examples/negative/invalid-color.css'),
    'utf8',
  );
  const run = (code) =>
    stylelint.lint({
      code,
      codeFilename: local('example.css'),
      config: styleConfig,
    });
  const positive = await run(good),
    negative = await run(bad);
  const valid = cli('typescript', 'tsc', ['--project', 'config/tsconfig.json']);
  const invalid = cli('typescript', 'tsc', [
    '--project',
    'config/tsconfig.negative.json',
  ]);
  await writeFile(
    join(dir, 'typescript.log'),
    valid.output + '\nNegative control\n' + invalid.output,
  );
  const rejected = negative.results.flatMap((x) =>
    x.warnings.map((w) => w.rule),
  );
  return {
    typeExit: valid.exit,
    missingThemeRejected:
      invalid.exit !== 0 && invalid.output.includes('hc-dark'),
    clean: !positive.errored,
    rawColorRejected:
      negative.errored && rejected.includes('gui3/no-raw-values'),
    negativeRules: rejected.sort(),
  };
}
export async function imports() {
  const lint = new ESLint({
    cwd: ROOT,
    overrideConfigFile: local('config/eslint.config.mjs'),
  });
  const checks = async (code, path) => {
    const [r] = await lint.lintText(code, { filePath: local(path) });
    return r.messages
      .filter((m) => m.severity === 2)
      .map((m) => m.ruleId ?? m.message);
  };
  const good = await checks(
    "import { Button } from '@gui3/primitives';\nexport { Button };",
    'consumer.ts',
  );
  const deep = await checks(
    "import { Button } from '@gui3/primitives/src/Button';\nexport { Button };",
    'consumer.ts',
  );
  const negative = await checks(
    await readFile(
      local('assets/starter/examples/negative/invalid-control.tsx'),
      'utf8',
    ),
    'consumer.tsx',
  );
  return {
    publicAllowed: good.length === 0,
    privateRejected: deep.includes('no-restricted-imports'),
    rawControlRejected: negative.some((id) => String(id).startsWith('gui3/')),
    publicErrors: good,
    privateRules: deep,
    controlRules: negative,
  };
}
async function manifestOf(path) {
  const chunks = [];
  let matches = 0;
  await list({
    file: local(path),
    onReadEntry(entry) {
      if (entry.path === 'package/package.json') {
        matches++;
        entry.on('data', (chunk) => chunks.push(chunk));
      }
    },
  });
  if (matches !== 1) throw new Error('Expected one npm manifest in ' + path);
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function inventory() {
  const lock = await json(local('assets/release.lock.json')),
    catalog = await json(local('assets/repository/package-catalog.json'));
  const names = new Set();
  for (const row of [...lock.selected, lock.compatibility]) {
    const manifest = await manifestOf(row.tarball);
    if (manifest.name !== row.name || manifest.version !== row.version)
      throw new Error('Packed identity drift: ' + row.name);
    const identity = row.name + '@' + row.version;
    if (names.has(identity))
      throw new Error('Duplicate packed identity: ' + identity);
    names.add(identity);
    const source = [...catalog.packages, ...catalog.compatibility].find(
      (p) => p.name === row.name && p.version === row.version,
    );
    if (
      !source ||
      (source.packageSha256 ?? source.sha256) !== row.sha256 ||
      lock.inputs.find((x) => x.path === row.tarball)?.sha256 !== row.sha256
    )
      throw new Error('Catalog or archive digest mismatch: ' + identity);
  }
  const hosts = [...lock.compatibility.hosts].sort();
  if (
    JSON.stringify(hosts) !==
    JSON.stringify(['@gui3/charts', '@gui3/forms', '@gui3/table', '@gui3/tree'])
  )
    throw new Error('Compatibility host drift');
  return {
    selected: lock.selected.length,
    compatibility: lock.compatibility.version,
    standalone: lock.selected.find((x) => x.name === '@gui3/containers')
      .version,
    formalPins: catalog.packages.filter((p) => p.approvedPin).length,
    held: catalog.held.map((p) => p.name),
    hosts,
    archives: [...names].sort(),
  };
}
export function checkHandoff(compiled, row, expected) {
  validate(compiled, row);
  if (
    row.candidate !== expected.release ||
    row.policySha256 !== expected.policySha256
  )
    throw new Error('Receipt refers to another revision or policy');
}
export async function routing({ identity }) {
  const roles = await json(local('policy/roles.json'));
  const flat = roles.flatMap((r) => r.writes);
  if (
    new Set(roles.map((r) => r.slot)).size !== 4 ||
    flat.some((p, i) => flat.some((q, j) => i !== j && p.startsWith(q)))
  )
    throw new Error('Conflicting agent ownership');
  const validator = ajv.compile(
    await json(local('policy/handoff.schema.json')),
  );
  const fixture = {
    slot: '01',
    candidate: identity.release,
    policySha256: identity.policySha256,
    evidenceSha256: identity.inputSha256,
    command: 'npm run plan -- --role 01',
    exit: 0,
    expected: 'One scoped card',
    observed: 'Four distinct routes checked',
    replay: 'npm run case -- AGENT.ROUTING',
  };
  const yes = () => {
    checkHandoff(validator, fixture, identity);
    return true;
  };
  const rejects = (r) => {
    try {
      checkHandoff(validator, r, identity);
      return false;
    } catch {
      return true;
    }
  };
  return {
    roles: roles.length,
    substantiveAccepted: yes(),
    incompleteRejected: rejects({ ...fixture, expected: '' }),
    staleRejected: rejects({ ...fixture, candidate: '0'.repeat(40) }),
    proof: 'contract controls using an explicitly synthetic receipt',
  };
}
