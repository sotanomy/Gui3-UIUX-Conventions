import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const temp = await mkdtemp(join(tmpdir(),'gui3-pack-'));
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'Run this check with npm run check:pack.');
const env = { ...process.env, npm_config_cache:join(temp,'npm-cache'), npm_config_offline:'true' };
const npm = (args,cwd) => execFileSync(process.execPath,[npmCli,...args], {cwd,env,encoding:'utf8'});
try {
  const packed = JSON.parse(npm(['pack','--ignore-scripts','--json','--pack-destination',temp],root));
  assert.equal(packed.length,1);
  const consumer = join(temp,'consumer');
  await mkdir(consumer);
  await writeFile(join(consumer,'package.json'),JSON.stringify({private:true,type:'module'}));
  npm(['install','--offline','--ignore-scripts','--no-audit','--no-fund','--no-package-lock',join(temp,packed[0].filename)],consumer);
  const probe = `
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
  execFileSync(process.execPath,['--input-type=module','--eval',probe],{cwd:consumer,env,stdio:'inherit'});
} finally {
  await rm(temp,{recursive:true,force:true});
}
