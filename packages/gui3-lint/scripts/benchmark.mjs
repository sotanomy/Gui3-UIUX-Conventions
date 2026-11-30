import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
const root = mkdtempSync(join(tmpdir(), 'gui3-lint-benchmark-'));
const cli = fileURLToPath(new URL('../bin/gui3-lint.mjs', import.meta.url));
try {
  const source = join(root,'src'); mkdirSync(source);
  writeFileSync(join(root,'package.json'),'{"name":"benchmark","type":"module"}');
  for (let i=0;i<12;i++) {
    writeFileSync(join(source,'view-'+i+'.tsx'), `export function View${i}({title}: {title:string}) { return <Icon name="inspect" label={title}/> }\n`);
    writeFileSync(join(source,'view-'+i+'.css'), `.gui3-root .view-${i} { height:var(--gui3-row-height);color:var(--gui3-editor-fg); }\n`);
  }
  const samples = [];
  for (let i=0;i<3;i++) {
    const start = performance.now();
    const result = spawnSync(process.execPath,[cli,'--cwd',root,'--format','json','src'],{encoding:'utf8'});
    samples.push(Math.round(performance.now()-start));
    if (result.status !== 0) throw new Error(result.stdout+result.stderr);
    if (JSON.parse(result.stdout).files !== 24) throw new Error('Unexpected file count.');
  }
  const median = [...samples].sort((a,b)=>a-b)[1];
  console.log(JSON.stringify({node:process.version,platform:process.platform,input:'12 TSX and 12 CSS files; fresh process per sample',milliseconds:samples,median,budget:2000},null,2));
  if (median >= 2000) process.exitCode=1;
} finally { rmSync(root,{recursive:true,force:true}); }
