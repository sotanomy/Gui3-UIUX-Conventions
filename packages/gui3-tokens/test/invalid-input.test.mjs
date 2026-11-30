import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('the build rejects invalid profile, provenance, DTCG, shadow and contrast metadata before emitting files', async () => {
  const root = new URL('../', import.meta.url);
  const temp = await mkdtemp(join(tmpdir(),'gui3-invalid-'));
  try {
    for (const path of ['package.json','scripts','tokens']) await cp(new URL(path,root),join(temp,path), {recursive:true});
    const geo = JSON.parse(await readFile(join(temp,'tokens','geometry.dtcg.json'),'utf8'));
    const palette = JSON.parse(await readFile(join(temp,'tokens','palette.dtcg.json'),'utf8'));
    const cases = [
      [geo, 'geometry', d => { d.layout['sidebar-width'].$extensions['org.gui3'].modes.touch = {value:1,unit:'px'}; }, /Unsupported layout mode/],
      [geo, 'geometry', d => { d.layout['sidebar-width'].$extensions['org.gui3'].source = 'missing'; }, /Unknown source/],
      [geo, 'geometry', d => { d.icon['icon-size'].$value.unit = 'em'; }, /em/],
      [geo, 'geometry', d => { d.layer['elevation-dialog'].$value.color = '{palette.absent}'; }, /Unknown shadow color/],
      [palette, 'palette', d => { d.palette['editor-fg'].$extensions['org.gui3'].textOn['not-a-surface'] = 'Example'; }, /Unknown text surface/],
      [palette, 'palette', d => { delete d.palette['editor-fg'].$extensions['org.gui3'].modes.hcDark; }, /Incomplete palette/],
      [palette, 'palette', d => { d.palette['link-fg'].$extensions['org.gui3'].host = ['one','two','three']; }, /More than two host aliases/],
      [palette, 'palette', d => { d.palette['link-fg'].$value.components = [3,0,0]; }, /AssertionError/],
    ];
    for (const [source, file, edit, expected] of cases) {
      const changed = structuredClone(source);
      edit(changed);
      const path = join(temp,'tokens',file + '.dtcg.json');
      await writeFile(path,JSON.stringify(changed));
      const run = spawnSync(process.execPath,[join(temp,'scripts','build.mjs')],{encoding:'utf8'});
      assert.notEqual(run.status,0);
      assert.match(run.stderr,expected);
      await writeFile(path,JSON.stringify(source));
    }
    await assert.rejects(readFile(join(temp,'dist','tokens.css')), {code:'ENOENT'});
  } finally {
    await rm(temp,{recursive:true,force:true});
  }
});
