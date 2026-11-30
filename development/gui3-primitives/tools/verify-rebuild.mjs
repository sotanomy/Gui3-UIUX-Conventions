import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const destination=mkdtempSync(join(tmpdir(),'gui3-repack-'));
const digest=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
try {
  for(const dir of ['gui3-primitives','gui3-containers']) {
    const source=join(root,'source',dir);
    // Invoked through npm run; reuse its CLI entry on Windows, Linux or macOS.
    execFileSync(process.execPath,[process.env.npm_execpath,'pack','--silent','--pack-destination',destination],
      {cwd:source,stdio:'inherit'});
    const {version}=JSON.parse(readFileSync(resolve(source,'package.json'),'utf8'));
    const file=dir+'-'+version+'.tgz';
    const expected=digest(join(root,'packages',file));
    assert.equal(digest(join(destination,file)),expected,'Rebuild mismatch: '+file);
    console.log(expected+'  '+file);
  }
} finally { rmSync(destination,{recursive:true,force:true}); }
