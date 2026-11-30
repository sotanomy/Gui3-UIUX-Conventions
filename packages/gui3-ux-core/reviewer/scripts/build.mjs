import {build} from 'esbuild';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const core = process.env.GUI3_CORE_DIR || (existsSync(join(root,'vendor/core/package.json')) ? join(root,'vendor/core') : join(root,'../gui3-ux-core'));
const manifest = JSON.parse(readFileSync(join(core,'package.json'),'utf8'));
if (manifest.name!=='@gui3/ux-core') throw new Error('Set GUI3_CORE_DIR to the unpacked @gui3/ux-core package.');
function entry(key) {
  const target=manifest.exports[key];
  const file=typeof target==='string'?target:target?.import??target?.default;
  if(typeof file!=='string')throw new Error('Missing public export '+key);
  return join(core,file);
}
const result=await build({
  absWorkingDir:root,entryPoints:['src/Workbench.jsx'],bundle:true,format:'iife',minify:true,write:false,
  define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline',
  plugins:[{name:'consumer-imports',setup(build) {
    build.onResolve({filter:/^@gui3\/ux-core(\/dom)?$/}, e=>({path:entry(e.path.endsWith('/dom')?'./dom':'.')}));
    // One React instance for both the workspace source and the fixture, including symlinked checkouts.
    build.onResolve({filter:/^(react|react-dom)(\/.*)?$/},e=>({path:require.resolve(e.path)}));
  }}]
});
const read=p=>readFileSync(p,'utf8');
const css=read(join(root,'src/reviewer.css'));
const tokens=read(join(root,'vendor/tokens.css'));
const credits=[
  'This offline reviewer uses React, React DOM and Scheduler. Each is MIT licensed.',
  read(require.resolve('react/package.json').replace(/package\.json$/,'LICENSE')),
  'GUI3 toolbar artwork is derived from Microsoft VS Code Codicons (CC BY 4.0), adapted to the GUI3 atlas grid. https://github.com/microsoft/vscode-codicons',
  read(join(core,'notices/Codicons-CC-BY-4.0.txt')),
  read(join(root,'vendor/GitHub-Light-Default-LICENSE.txt')),read(join(root,'vendor/One-Dark-Pro-LICENSE.txt'))
].join('\n\n');
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GUI3 UX Core Reviewer</title>'+
  '<style data-review-asset data-gui3-tokens>'+tokens+'</style><style data-review-asset>'+css+'</style></head><body><div id="app"></div>'+
  '<script>'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'+
  '<script type="text/plain" id="third-party-notices">'+credits.replace(/<\/script/gi,'<\\/script')+'</script></body></html>\n';
writeFileSync(join(root,'index.html'),html);
console.log('Built offline index.html with @gui3/ux-core '+manifest.version+' ('+Buffer.byteLength(html)+' bytes).');
