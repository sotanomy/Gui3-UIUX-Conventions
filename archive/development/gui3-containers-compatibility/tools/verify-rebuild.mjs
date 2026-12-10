import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = join(root, 'source', 'gui3-containers');
const {version} = JSON.parse(readFileSync(join(project,'package.json'),'utf8'));
const archive = 'gui3-containers-' + version + '.tgz';
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const output = mkdtempSync(join(tmpdir(), 'gui3-n07-pack-'));
try {
  // The npm CLI path works through npm run in Windows PowerShell and POSIX shells.
  execFileSync(process.execPath, [process.env.npm_execpath, 'pack', '--silent', '--pack-destination', output],
    {cwd:project, stdio:'inherit'});
  const actual = digest(join(output,archive));
  assert.equal(actual, digest(join(root,'packages',archive)), 'Packed bytes differ from the distributed candidate');
  console.log(actual + '  ' + archive);
} finally {
  rmSync(output, {recursive:true, force:true});
}
