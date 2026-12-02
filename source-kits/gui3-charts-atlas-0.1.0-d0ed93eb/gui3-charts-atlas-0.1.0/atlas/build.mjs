#!/usr/bin/env node
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const atlasRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const kitRoot = resolve(atlasRoot, '..');
const nodeModulesDir = join(kitRoot, 'node_modules');
const reqFromAtlas = createRequire(join(atlasRoot, 'package.json'));

function resolveTool(name) {
  for (const base of [atlasRoot, kitRoot, '/usr/share/nodejs']) {
    try {
      return createRequire(join(base, 'package.json')).resolve(name);
    } catch {
      // next
    }
  }
  throw new Error(`Unable to resolve build tool: ${name}`);
}

const babel = createRequire(resolveTool('@babel/core'))('@babel/core');
const presetTs = resolveTool('@babel/preset-typescript');
const presetReact = resolveTool('@babel/preset-react');
const webpack = createRequire(resolveTool('webpack'))('webpack');

const tempBuild = mkdtempSync(join(tmpdir(), 'gui3-n11-atlas-build-'));

try {
  const srcDir = join(atlasRoot, 'src');
  const compiledSrc = join(tempBuild, 'src');
  mkdirSync(compiledSrc, { recursive: true });

  for (const file of readdirSync(srcDir)) {
    if (!file.endsWith('.ts') && !file.endsWith('.tsx')) continue;
    const abs = join(srcDir, file);
    const out = babel.transformSync(readFileSync(abs, 'utf8'), {
      filename: abs,
      babelrc: false,
      configFile: false,
      presets: [
        [presetReact, { runtime: 'automatic' }],
        [presetTs, { isTSX: file.endsWith('.tsx'), allExtensions: true }],
      ],
    });
    const jsName = file.slice(0, -extname(file).length) + '.js';
    writeFileSync(join(compiledSrc, jsName), out.code + '\n', 'utf8');
  }

  const bundleOutDir = join(tempBuild, 'bundle');
  mkdirSync(bundleOutDir, { recursive: true });

  await new Promise((res, rej) => {
    webpack(
      {
        mode: 'production',
        target: ['web', 'es2020'],
        entry: join(compiledSrc, 'main.js'),
        output: {
          path: bundleOutDir,
          filename: 'atlas.bundle.js',
          iife: true,
        },
        resolve: {
          modules: [join(atlasRoot, 'node_modules'), nodeModulesDir, '/usr/share/nodejs'],
          extensions: ['.mjs', '.js', '.json'],
        },
        optimization: {
          minimize: true,
        },
      },
      (err, stats) => {
        if (err) return rej(err);
        if (stats.hasErrors()) {
          return rej(new Error(stats.toString({ errors: true, errorDetails: true })));
        }
        res();
      }
    );
  });

  const cssFiles = [
    reqFromAtlas.resolve('@gui3/tokens/tokens.css'),
    reqFromAtlas.resolve('@gui3/primitives/styles.css'),
    reqFromAtlas.resolve('@gui3/containers/styles.css'),
    reqFromAtlas.resolve('@gui3/charts/styles.css'),
    join(srcDir, 'atlas.css'),
  ];
  const combinedCss = cssFiles.map((p) => readFileSync(p, 'utf8')).join('\n');
  const jsBundle = readFileSync(join(bundleOutDir, 'atlas.bundle.js'), 'utf8').replace(
    /<\/script/gi,
    '<\\/script'
  );

  const findPkgDir = (pkg) => {
    for (const base of [join(atlasRoot, 'node_modules', pkg), join(nodeModulesDir, pkg)]) {
      if (existsSync(base)) return base;
    }
    return dirname(reqFromAtlas.resolve(`${pkg}/package.json`));
  };

  const licenses = [
    ['react', 'LICENSE'],
    ['react-dom', 'LICENSE'],
    ['scheduler', 'LICENSE'],
    ['@gui3/charts', 'THIRD-PARTY-NOTICES.md'],
    ['@gui3/charts', 'notices/Apache-ECharts-NOTICE.txt'],
    ['@gui3/ux-core', 'THIRD-PARTY-NOTICES.md'],
    ['@gui3/tokens', 'licenses/GitHub-Light-Default-LICENSE.txt'],
    ['@gui3/tokens', 'licenses/One-Dark-Pro-LICENSE.txt'],
  ].map(([pkg, rel]) => {
    const pkgDir = findPkgDir(pkg);
    return {
      package: pkg,
      file: rel,
      text: readFileSync(join(pkgDir, rel), 'utf8'),
    };
  });

  const safeJson = (obj) => JSON.stringify(obj).replaceAll('<', '\\u003c');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>GUI3 N11 Charts Decision Atlas (@gui3/charts 0.1.0-alpha.1)</title>
<style>
html, body { margin: 0; padding: 0; }
${combinedCss}
</style>
</head>
<body>
<div id="root"></div>
<noscript>Enable JavaScript in your desktop browser to run the interactive GUI3 N11 Charts Atlas.</noscript>
<script type="application/json" id="third-party-notices">${safeJson(licenses)}</script>
<script>${jsBundle}</script>
</body>
</html>
`;

  const outHtmlPath = join(kitRoot, 'GUI3-N11-Charts-Atlas.html');
  writeFileSync(outHtmlPath, html, 'utf8');
  console.log(`Built standalone zero-CDN Atlas: ${outHtmlPath} (${Buffer.byteLength(html)} bytes)`);
} finally {
  rmSync(tempBuild, { recursive: true, force: true });
}
