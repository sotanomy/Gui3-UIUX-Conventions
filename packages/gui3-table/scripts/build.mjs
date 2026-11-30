import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const staging = await mkdtemp(path.join(root, '.n10-build-'));
try {
  execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--outDir', staging], { stdio: 'inherit' });
  for (const name of await readdir(staging, { recursive: true })) {
    if (!name.endsWith('.d.ts')) continue;
    const file = path.join(staging, name);
    const declaration = await readFile(file, 'utf8');
    // Consumers using NodeNext resolution require explicit ESM extensions.
    await writeFile(file, declaration.replace(/(from ['"])(\.\.?\/[^'"]+?)(['"])/g,
      (match, start, specifier, end) => /\.[a-z]+$/i.test(specifier) ? match : start + specifier + '.js' + end));
  }
  await build({
    entryPoints: ['src/index.ts'], outfile: path.join(staging, 'index.js'), bundle: true,
    format: 'esm', target: 'es2022', packages: 'external', jsx: 'automatic', legalComments: 'inline'
  });
  await build({
    entryPoints: ['src/styles.css'], outfile: path.join(staging, 'styles.css'), bundle: true,
    external: ['@gui3/*'], legalComments: 'inline', target: 'es2022'
  });
  await mkdir('dist', {recursive: true});
  const files = await readdir(staging, {recursive: true, withFileTypes: true});
  for (const file of files.filter(entry => entry.isFile())) {
    const ready = path.join(file.parentPath, file.name);
    const final = path.join('dist', path.relative(staging, ready));
    await mkdir(path.dirname(final), {recursive: true});
    await rename(ready, final);
  }
} finally {
  await rm(staging, { recursive: true, force: true });
}
