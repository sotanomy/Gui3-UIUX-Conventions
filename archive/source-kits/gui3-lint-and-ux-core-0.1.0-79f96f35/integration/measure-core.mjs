import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const { build } = createRequire(new URL('../reviewer/package.json', import.meta.url))('esbuild');
const core = fileURLToPath(new URL('../gui3-ux-core/', import.meta.url));
const probes = [
  { entry: '@gui3/ux-core', symbol: 'Icon' },
  { entry: '@gui3/ux-core', symbol: 'BasePressable' },
  { entry: '@gui3/ux-core/dom', symbol: '*' },
  { entry: '@gui3/ux-core/icons/commercial', symbol: 'CommercialIcon' }
];
const sizes = [];
for (const probe of probes) {
  const statement = probe.symbol === '*' ? 'export *' : 'export {' + probe.symbol + '}';
  const result = await build({
    stdin: { contents: statement + ' from ' + JSON.stringify(probe.entry), resolveDir: core, sourcefile: 'use.mjs' },
    bundle: true, write: false, minify: true, format: 'esm',
    external: ['react', 'react-dom'], metafile: true
  });
  const bytes = result.outputFiles[0].contents;
  const inputs = Object.entries(Object.values(result.metafile.outputs)[0].inputs).filter(([,v]) => v.bytesInOutput > 0).map(([key]) => key);
  if (probe.symbol !== 'CommercialIcon' && inputs.some(path => path.includes('commercial-paths'))) {
    throw new Error('Extended atlas unexpectedly included in the default entry.');
  }
  sizes.push({ ...probe, minifiedBytes: bytes.byteLength, gzipBytes: gzipSync(bytes).byteLength });
}
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(sizes, null, 2) + '\n');
console.table(sizes);
