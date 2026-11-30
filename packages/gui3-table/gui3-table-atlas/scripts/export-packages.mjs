import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';

const target = path.resolve(process.argv[2] || 'packages');
await mkdir(target, {recursive:true});
const entry = [
  'export {recipes} from "./src/workbench/catalog";',
  'export {packageContents,packageFilename} from "./src/packages/react-package";',
  'export {packageArchive} from "./src/packages/package-archive";',
  'export {copySource} from "./src/workbench/use-recipe-source";',
  'export {foundationFeatures} from "./src/recipes/configured-table";',
].join('\n');
const result = await build({
  stdin:{contents:entry,resolveDir:process.cwd(),loader:'ts'},
  bundle:true,format:'esm',jsx:'automatic',platform:'node',write:false,
});
const source = Buffer.from(result.outputFiles[0].text).toString('base64');
const {recipes,packageContents,packageFilename,packageArchive,copySource,foundationFeatures} =
  await import('data:text/javascript;base64,' + source);
for (const recipe of [...recipes,{id:'configured-table',look:'grid'}]) {
  const appearance = {look:recipe.look,density:'compact',theme:'light',wrap:false,night:false};
  if (recipe.id === 'configured-table') appearance.config = foundationFeatures;
  const files = packageContents(recipe.id,appearance);
  const archive = await packageArchive(files);
  await writeFile(path.join(target,packageFilename(recipe.id)),Buffer.from(await archive.arrayBuffer()));
  if (recipe.id === 'configured-table') {
    await writeFile(path.join(target,'ConfiguredTable.tsx'),copySource(recipe.id,appearance));
    await writeFile(path.join(target,'styles.css'),files['styles.css']);
  }
}
