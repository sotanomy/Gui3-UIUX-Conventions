import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';

const { values: {check}, positionals } = parseArgs({ allowPositionals:true, options:{check:{type:'boolean'}} });
if (positionals.length !== 4) throw new Error('Usage: node scripts/snapshot.mjs [--check] workbench.json tokens.registry.json glyphs.json atlas-version');
const [standardsPath,tokensPath,iconsPath,atlasVersion] = positionals;
const records = [standardsPath,tokensPath,iconsPath].map(path=>readFileSync(path));
const [standards,tokens,icons] = records.map(bytes=>JSON.parse(bytes.toString('utf8')));
const requiredIcons = [...Object.values(standards.tableToolbar.glyphs),...Object.values(standards.iconAtlas.placements).map(item=>item.slug)];
const data = {
  standards:{version:standards.version,requiredIcons:[...new Set(requiredIcons)]},
  tokens:{version:tokens.version,tokens:tokens.tokens.map(({css,deprecated,replacement})=>({css,deprecated,replacement}))},
  icons:{version:atlasVersion,icons:icons.map(entry=>entry.deprecated ? {slug:entry.n,deprecated:entry.deprecated,replacement:entry.replacement} : entry.n)
    .sort((a,b)=>{ const x=a.slug ?? a,y=b.slug ?? b; return x<y?-1:x>y?1:0; })},
  provenance:Object.fromEntries(records.map((bytes,i)=>[['workbench.json','tokens.registry.json','glyphs.json'][i],createHash('sha256').update(bytes).digest('hex')]))
};
for (const [name,value] of Object.entries(data)) {
  const path=new URL(`../data/${name}.json`,import.meta.url);
  const text=JSON.stringify(value,null,2)+'\n';
  if (check) {
    if (readFileSync(path,'utf8')!==text) throw new Error(`Stale snapshot: ${name}`);
  } else writeFileSync(path,text);
}
