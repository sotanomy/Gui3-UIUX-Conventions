import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire('/opt/react-compiler/package.json');
const esbuild = require('esbuild');

const projectRoot = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/intermediate/gui3-v0120-icons-atlas-react-vite'
);
const outDir = path.resolve(
  '/working_dir/c_9ae5fcb96d409e50/artifacts/file_generation/ttl=63d/output'
);
fs.mkdirSync(outDir, { recursive: true });

const woff2Path = path.join(projectRoot, 'public/fonts/custom-icons.woff2');
const woff2B64 = fs.readFileSync(woff2Path).toString('base64');
const cssContent = fs.readFileSync(path.join(projectRoot, 'src/styles/workbench.css'), 'utf8');

const buildRes = await esbuild.build({
  entryPoints: [path.join(projectRoot, 'src/main.tsx')],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  jsx: 'automatic',
  nodePaths: ['/opt/react-compiler/node_modules'],
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  loader: {
    '.css': 'empty',
  },
});

const jsCode = buildRes.outputFiles[0].text.replace(/<\/script>/gi, '<\\/script>');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GUI3 Icons &amp; Product-Icons Atlas v0.12.0 — VS Code 1.150.0 Core (1,300 Glyphs · 75 Collections · 10 Silicon Fixtures)</title>
  <style id="gui3-embedded-woff2">
    @font-face {
      font-family: "AtlasCustomIcons";
      font-display: block;
      src: url("data:font/woff2;base64,${woff2B64}") format("woff2");
      font-weight: normal;
      font-style: normal;
    }
    @font-face {
      font-family: "codicon";
      font-display: block;
      src: url("data:font/woff2;base64,${woff2B64}") format("woff2");
      font-weight: normal;
      font-style: normal;
    }
  </style>
  <style id="gui3-workbench-styles">${cssContent}</style>
</head>
<body>
  <div id="root"></div>
  <script>${jsCode}</script>
</body>
</html>
`;

const outFile = path.join(outDir, 'gui3-v0120-icons-atlas-preview.html');
fs.writeFileSync(outFile, html, 'utf8');
const stat = fs.statSync(outFile);
console.log(
  `[BUILD OK] ${outFile} — ${stat.size.toLocaleString()} bytes (${(stat.size / 1024).toFixed(1)} KiB, under 1 MiB: ${
    stat.size < 1048576
  })`
);
if (stat.size >= 1048576) {
  process.exit(1);
}
