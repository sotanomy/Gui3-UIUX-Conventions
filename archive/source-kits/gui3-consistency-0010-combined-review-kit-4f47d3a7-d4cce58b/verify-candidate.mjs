import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const kit = dirname(fileURLToPath(import.meta.url));
const sha256 = data => createHash('sha256').update(data).digest('hex');
const gitObject = (type, data) => createHash('sha1')
  .update(Buffer.from(type + ' ' + data.length + '\0')).update(data).digest('hex');
const match = (value, expected, label) => {
  if (value !== expected) throw Error(label + ' mismatch: ' + value + ' versus ' + expected);
};

function checkPath(path) {
  if (typeof path !== 'string' || path.includes('\\') || isAbsolute(path) ||
      path.split('/').some(p => !p || p === '.' || p === '..' || p === '.git')) {
    throw Error('Invalid receipt path: ' + path);
  }
}

function getRegular(root, path) {
  checkPath(path);
  const file = resolve(root, path);
  const rel = relative(root, realpathSync(file));
  if (rel.startsWith('..') || isAbsolute(rel) || !lstatSync(file).isFile()) {
    throw Error('Unexpected source path: ' + path);
  }
  return readFileSync(file);
}

function hashTree(treeMap) {
  const rows = [...treeMap].map(([name, node]) => ({
    name, node, sort: Buffer.from(name + (node instanceof Map ? '/' : '')),
  })).sort((a,b) => Buffer.compare(a.sort, b.sort));
  const body = Buffer.concat(rows.flatMap(({ name, node }) => {
    const isDir = node instanceof Map;
    const mode = isDir ? '40000' : node.mode;
    const oid = isDir ? hashTree(node) : node.gitBlob;
    return [Buffer.from(mode + ' ' + name + '\0'), Buffer.from(oid, 'hex')];
  }));
  return gitObject('tree', body);
}

function listFiles(root, path = '') {
  return readdirSync(resolve(root,path), {withFileTypes:true}).flatMap(entry => {
    const name = [path,entry.name].filter(Boolean).join('/');
    checkPath(name);
    if (entry.isDirectory()) return listFiles(root, name);
    if (entry.isFile()) return [name];
    throw Error('Unexpected file kind: ' + name);
  });
}

function checkCommit(label, commit, tree, parents) {
  const data = getRegular(kit, 'git-proofs/' + label + '.commit');
  match(gitObject('commit', data), commit, label + ' Git commit');
  const header = data.toString('utf8').split('\n\n')[0].split('\n');
  match(header[0], 'tree ' + tree, label + ' tree');
  if (parents) {
    match(JSON.stringify(header.filter(line => line.startsWith('parent ')).map(l => l.slice(7))),
      JSON.stringify(parents), label + ' parents');
  }
}

try {
  const manifest = JSON.parse(getRegular(kit, 'candidate.json'));
  match(manifest.format, 2, 'Manifest format');
  match(manifest.baseCommit, '6db2fa4720dd21761ae8a3631e52c732efa4282a', 'Pinned release');
  match(manifest.seedCommit, '023b086b73915784f7160205d923cc9ef05447c9', 'Pinned seed');
  match(manifest.contributors.map(i => i.executor).join(','), '01,02', 'Contributors');
  checkCommit('base', manifest.baseCommit, manifest.baseTree);
  checkCommit('seed', manifest.seedCommit, manifest.seedTree, [manifest.baseCommit]);
  for (const input of manifest.contributors) {
    const patch = getRegular(kit, input.patch);
    match(patch.length, input.bytes, 'Patch size for ' + input.executor);
    match(sha256(patch), input.sha256, 'Patch digest for ' + input.executor);
    match(patch.toString('utf8').split(/\s+/, 3)[1], input.commit, 'Patch commit for ' + input.executor);
    match(input.parent, manifest.seedCommit, 'Source parent for ' + input.executor);
    checkCommit('executor-' + input.executor, input.commit, input.tree, [manifest.seedCommit]);
  }
  checkCommit('combined', manifest.commit, manifest.tree, manifest.contributors.map(c => c.commit));

  const args = process.argv.slice(2);
  const only = args[0] === '--identity-only';
  if (only) args.shift();
  if (args.length > 1 || args[0]?.startsWith('--')) throw Error('Usage: node verify-candidate.mjs [--identity-only] [extracted-source-root]');
  const focused = !args[0];
  const root = realpathSync(args[0] ?? resolve(kit, 'focused-source'));
  const indexed = new Map();
  const proof = new Map();
  for (const record of manifest.files) {
    const {path, gitBlob, mode, sha256: digest} = record;
    checkPath(path);
    if (indexed.has(path) || !/^100(644|755)$/.test(mode) || !/^[a-f0-9]{40}$/.test(gitBlob) ||
        !/^[a-f0-9]{64}$/.test(digest)) throw Error('Invalid blob receipt: ' + path);
    let branch = proof;
    const dirs = path.split('/');
    const name = dirs.pop();
    for (const dir of dirs) {
      if (!branch.has(dir)) branch.set(dir, new Map());
      branch = branch.get(dir);
      if (!(branch instanceof Map)) throw Error('File/directory collision in tree: ' + path);
    }
    if (branch.has(name)) throw Error('Duplicate Git tree entry: ' + path);
    branch.set(name, record);
    indexed.set(path, record);
  }
  match(hashTree(proof), manifest.tree, 'Reconstructed Git tree');
  const selected = new Set(focused ? manifest.focusedPaths : indexed.keys());
  if (focused && selected.size !== manifest.focusedPaths.length) throw Error('Duplicate focused path');
  if (manifest.changedPaths.length !== new Set(manifest.changedPaths).size ||
      !manifest.changedPaths.length || manifest.changedPaths.some(path => !selected.has(path))) {
    throw Error('Invalid change set in receipt');
  }
  for (const path of selected) {
    const record = indexed.get(path);
    if (!record) throw Error('Missing manifest record: ' + path);
    const bytes = getRegular(root, path);
    match(sha256(bytes), record.sha256, path + ' SHA-256');
    match(gitObject('blob', bytes), record.gitBlob, path + ' Git blob');
  }
  for (const path of listFiles(root)) {
    if (!selected.has(path)) throw Error('Undeclared file: ' + path);
  }
  for (const fixture of manifest.fixtures) {
    const bytes = getRegular(root, fixture.path);
    match(bytes.length, fixture.bytes, fixture.path + ' size');
    match(sha256(bytes), fixture.sha256, fixture.path + ' fixture digest');
  }
  console.log('Verified ' + selected.size + ' ' + (focused ? 'focused' : 'full source') +
    ' files, both patch bytes and parent proofs, four fixtures and reconstructed Git tree.');
  console.log('Combined commit ' + manifest.commit + ', tree ' + manifest.tree);
  if (!only) {
    console.log('Testing ' + manifest.changedPaths.length + ' changed paths against ' + manifest.baseCommit + '.');
    const result = spawnSync(process.execPath, ['tools/consistency/verify-all.mjs', '--files', ...manifest.changedPaths],
      {cwd:root, stdio:'inherit', windowsHide:true});
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
