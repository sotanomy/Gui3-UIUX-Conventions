import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {readFile} from 'node:fs/promises';

const files=process.argv.slice(2);
assert.equal(files.length,2,'Pass GitHub Light Default and One Dark Pro theme JSON paths, in that order.');
const registry=JSON.parse(await readFile(new URL('../registry/tokens.registry.json',import.meta.url),'utf8'));
let fields=0,defaults=0;
for(const [index,mode] of ['light','dark'].entries()){
  const bytes=await readFile(files[index]);
  const profile=registry.themeProfiles[mode];
  assert.equal(createHash('sha256').update(bytes).digest('hex'),profile.sourceSha256,'Unexpected theme artifact '+mode);
  const theme=JSON.parse(bytes);
  assert.equal(theme.name,profile.label);
  for(const token of registry.tokens.filter(t=>t.type==='color')){
    const proof=token.profileSources[mode];
    if(proof.sourceKey.startsWith('codeoss.')){
      assert.equal(proof.method,'host-default');
      const id=proof.sourceKey.slice('codeoss.'.length);
      assert.ok(!Object.hasOwn(theme.colors,id),'Theme explicitly provides '+id);
      defaults++;
      continue;
    }
    const textmate=/^tokenColors\[(\d+)\]\.settings\.foreground$/.exec(proof.sourceKey);
    const source=textmate ? theme.tokenColors[Number(textmate[1])]?.settings?.foreground : theme.colors[proof.sourceKey.slice('colors.'.length)];
    assert.equal(source?.toLowerCase(),proof.upstreamValue,mode+' '+token.name);
    const actual=mode==='dark'?token.modes.dark:token.fallback;
    if(['direct','textmate','mapped'].includes(proof.method) && !proof.compositeOver) assert.equal(actual,proof.upstreamValue,token.name);
    if(proof.replacementKey) assert.equal(actual,theme.colors[proof.replacementKey.slice('colors.'.length)].toLowerCase());
    fields++;
  }
}
console.log('Matched two pinned theme artifacts, '+fields+' published color/syntax literals and '+defaults+' host-default declarations for missing keys.');
