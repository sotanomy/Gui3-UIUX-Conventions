
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, extname, basename} from 'node:path';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const babel = require('/usr/share/nodejs/@babel/core');
const presetTs = require('/usr/share/nodejs/@babel/preset-typescript');
const presetReact = require('/usr/share/nodejs/@babel/preset-react');

const srcDir = process.argv[2];
const distDir = process.argv[3];

for (const file of readdirSync(srcDir)) {
  const ext = extname(file);
  if (ext !== '.ts' && ext !== '.tsx') continue;
  const full = join(srcDir, file);
  const code = readFileSync(full, 'utf8');
  const out = babel.transformSync(code, {
    filename: full,
    babelrc: false,
    configFile: false,
    comments: true,
    presets: [
      [presetReact, {runtime: 'automatic'}],
      [presetTs, {isTSX: ext === '.tsx', allExtensions: true}]
    ]
  });
  const base = basename(file, ext);
  writeFileSync(join(distDir, base + '.js'), out.code + '\n');
}
console.log('Compiled all TypeScript modules to ESM dist/*.js via Babel.');
