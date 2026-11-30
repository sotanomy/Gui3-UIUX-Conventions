// Size of two specific upstream entry points. The release budget uses qa/packed.mjs.
import { writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { build, version as esbuildVersion } from 'esbuild';

const project = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(import.meta.url);
const externals = ['react', 'react-dom'];
const entries = {
  zeroStockFeatures: `
    import { createTableHook, tableFeatures } from '@tanstack/react-table';
    import { useVirtualizer } from '@tanstack/react-virtual';
    export const { useAppTable } = createTableHook({ features: tableFeatures({}) });
    export { useVirtualizer };
  `,
  threeStockFeatures: `
    import { createTableHook, tableFeatures, rowSortingFeature, columnPinningFeature, columnSizingFeature } from '@tanstack/react-table';
    import { useVirtualizer } from '@tanstack/react-virtual';
    export const { useAppTable } = createTableHook({
      features: tableFeatures({ rowSortingFeature, columnPinningFeature, columnSizingFeature })
    });
    export { useVirtualizer };
  `
};
const packageVersion = name => require(name + '/package.json').version;
const report = {
  scope: 'Two isolated upstream ESM entry points; excludes all GUI3 code. The release budget is measured on the actual packed DataGrid separately.',
  interpretation: 'Observed bytes for these entry points, compiler settings and package versions. Other entry points, implementations or toolchains may differ.',
  reproduction: 'node qa/upstream-core-size.mjs',
  platform: { node: process.version, esbuild: esbuildVersion, zlib: process.versions.zlib },
  packages: {}, parameters: { format: 'esm', platform: 'browser', target: 'esnext', minify: true,
    bundle: true, NODE_ENV: 'production', compression: 'gzip level 9', externals },
  packageLockSha256: createHash('sha256').update(await readFile(new URL('../package-lock.json', import.meta.url))).digest('hex'),
  entries: {}
};
for (const name of ['@tanstack/react-table', '@tanstack/table-core', '@tanstack/react-virtual', '@tanstack/virtual-core', '@tanstack/react-store', '@tanstack/store']) {
  report.packages[name] = packageVersion(name);
}
for (const [name, contents] of Object.entries(entries)) {
  const output = await build({
    absWorkingDir: project, stdin: { contents, resolveDir: project }, bundle: true, write: false,
    minify: true, format: 'esm', platform: 'browser', target: 'esnext', external: externals,
    define: { 'process.env.NODE_ENV': '"production"' }
  });
  const bytes = output.outputFiles[0].contents;
  report.entries[name] = {
    source: contents.trim(), minifiedBytes: bytes.length, gzipBytes: gzipSync(bytes, { level: 9 }).length,
    sha256: createHash('sha256').update(bytes).digest('hex')
  };
}
await writeFile(new URL('../evidence/upstream-core-size.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
for (const [name, result] of Object.entries(report.entries)) console.log(name, result.gzipBytes, 'gzip bytes');
