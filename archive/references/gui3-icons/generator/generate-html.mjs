import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const version = fs.readFileSync(path.join(root, 'VERSION'), 'utf8').trim();
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const fonts = Object.fromEntries(Object.entries({
  'custom-icons.woff2': 'font/woff2', 'custom-icons.ttf': 'font/ttf', 'custom-icons.css': 'text/css',
}).map(([name, mime]) => [name, `data:${mime};base64,${fs.readFileSync(path.join(dist, 'fonts', name)).toString('base64')}`]));

// Vite emits one application entry. Fail if a new chunk would require a server.
const assets = fs.readdirSync(path.join(dist, 'assets'));
assert.equal(assets.filter(x => x.endsWith('.js')).length, 1, 'Expected one JS bundle, check dynamic imports');
const html = read('index.html')
  .replace(/<link\b[^>]*\brel="preload"[^>]*>/gi, '')
  .replace(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/gi, (_, href) => {
    const file = href.replace(/^(?:\.\/|\/)/, '');
    let css = read(file);
    if (file === 'fonts/custom-icons.css') {
      css = css.replace(/url\("\.\/(custom-icons\.(?:woff2|ttf))"\)/g, (_, name) => `url("${fonts[name]}")`);
    }
    assert.doesNotMatch(css, /url\(\s*["']?(?!(?:data:|#|["']))[^\s)"']/i, `External CSS asset in ${file}`);
    return `<style data-source="${file}">${css.replace(/<\/style/gi, '<\\/style')}</style>`;
  })
  .replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, (_, src) => {
    const js = read(src.replace(/^(?:\.\/|\/)/, ''));
    return `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`;
  })
  .replace('</head>', () => {
    const noticeNames = fs.readdirSync(path.join(dist, 'licenses')).sort();
    const notices = [['THIRD-PARTY-NOTICES.md', fs.readFileSync(path.join(root, 'THIRD-PARTY-NOTICES.md'), 'utf8')], ...noticeNames.map(name => [name, read(`licenses/${name}`)])];
    for (const [, notice] of notices) assert.doesNotMatch(notice, /<\/script/i);
    return `<script id="atlas-font-downloads" type="application/json">${JSON.stringify(fonts)}</script>\n${notices.map(([name, notice]) => `<script type="text/plain" data-license="${name}">${notice}</script>`).join('\n')}\n</head>`;
  });
assert.equal(html.match(/<script type="module">/g)?.length, 1);
assert.doesNotMatch(html, /<link\b[^>]*\bhref=|<script\b[^>]*\bsrc=/i);
assert.ok(html.includes(`content="${version}"`));
const name = `gui3-app-icon-atlas-v${version}-react.html`;
fs.writeFileSync(path.join(dist, name), html);
console.log(`Built dist/${name} (${Buffer.byteLength(html)} bytes)`);
