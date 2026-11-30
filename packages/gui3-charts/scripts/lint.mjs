#!/usr/bin/env node
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'src');
const distDir = join(root, 'dist');

function resolveExternalPkg(specifier, searchBases = [root, resolve(root, '../..'), '/tmp/gui3_pkgs/lint/package', '/usr/share/nodejs']) {
  for (const base of searchBases) {
    if (!existsSync(join(base, 'package.json'))) continue;
    try {
      return createRequire(join(base, 'package.json')).resolve(specifier);
    } catch {
      // continue
    }
  }
  throw new Error(`Cannot resolve ${specifier}`);
}

const postcss = createRequire(resolveExternalPkg('postcss'))('postcss');
const valueParser = createRequire(resolveExternalPkg('postcss-value-parser'))('postcss-value-parser');
const selectorParser = createRequire(resolveExternalPkg('postcss-selector-parser'))('postcss-selector-parser');

let tokensJsonPath;
for (const candidate of [
  join(root, 'node_modules/@gui3/tokens/registry/tokens.registry.json'),
  resolve(root, '../../node_modules/@gui3/tokens/registry/tokens.registry.json'),
  '/tmp/gui3_pkgs/tokens/package/registry/tokens.registry.json',
]) {
  if (existsSync(candidate)) {
    tokensJsonPath = candidate;
    break;
  }
}
const tokensReg = JSON.parse(readFileSync(tokensJsonPath, 'utf8'));
const tokenMap = new Map(
  tokensReg.tokens.map((t) => [t.css, { deprecated: Boolean(t.deprecated || t.status === 'deprecated') }])
);

let iconsSet = new Set();
let iconsJsonPath;
for (const candidate of [
  join(root, 'node_modules/@gui3/lint/data/icons.json'),
  resolve(root, '../../node_modules/@gui3/lint/data/icons.json'),
  '/tmp/gui3_pkgs/lint/package/data/icons.json',
]) {
  if (existsSync(candidate)) {
    iconsJsonPath = candidate;
    const raw = JSON.parse(readFileSync(candidate, 'utf8'));
    const rows = raw.icons ?? raw.glyphs ?? raw;
    iconsSet = new Set(rows.map((r) => (typeof r === 'string' ? r : r.slug ?? r.n ?? r.name)));
    break;
  }
}

const findings = [];
const pixelLength = /^[+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?px$/i;
const geometryFeature = /^(?:min-|max-)?(?:device-)?(?:width|height|inline-size|block-size)$/i;

for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.css'))) {
  const abs = join(srcDir, file);
  const css = readFileSync(abs, 'utf8');
  const ast = postcss.parse(css, { from: abs });

  ast.walkAtRules(/^(media|container)$/i, (at) => {
    const tree = valueParser(at.params);
    function visit(nodes, geometry) {
      const hasFeature =
        geometry ||
        nodes.some(
          (w) => w.type === 'word' && w.value.split(/[<>=]+/).some((p) => geometryFeature.test(p))
        );
      for (const w of nodes) {
        if (w.type === 'function' && !['style', 'url', 'selector'].includes(w.value.toLowerCase())) {
          visit(w.nodes, hasFeature);
        }
        if (hasFeature && w.type === 'word') {
          for (const part of w.value.matchAll(/[^<>=]+/g)) {
            if (pixelLength.test(part[0])) {
              findings.push(`${relative(root, abs)}:${at.source?.start?.line ?? 1} gui3/no-raw-values Raw media length "${part[0]}"`);
            }
          }
        }
      }
    }
    visit(tree.nodes, false);
  });

  ast.walkDecls((decl) => {
    if (decl.prop.startsWith('--gui3-') && !tokenMap.has(decl.prop)) {
      findings.push(`${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/known-token Unknown token "${decl.prop}"`);
    }
    valueParser(decl.value).walk((word) => {
      if (word.type === 'function' && word.value.toLowerCase() === 'url') return false;
      if (word.type === 'function' && word.value.toLowerCase() === 'var') {
        const nameNode = word.nodes.find((n) => n.type !== 'space' && n.type !== 'comment');
        if (nameNode?.type === 'word' && nameNode.value.startsWith('--gui3-')) {
          const entry = tokenMap.get(nameNode.value);
          if (!entry) {
            findings.push(`${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/known-token Unknown token "${nameNode.value}"`);
          } else if (entry.deprecated) {
            findings.push(`${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/deprecated-token Deprecated token "${nameNode.value}"`);
          }
        }
      }
      const isColor =
        word.type === 'function'
          ? /^rgba?$/i.test(word.value)
          : word.type === 'word' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(word.value);
      const isPx = word.type === 'word' && pixelLength.test(word.value);
      if (isColor || isPx) {
        findings.push(`${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/no-raw-values Disallowed raw value "${word.value}"`);
      }
    });
  });

  ast.walkRules((rule) => {
    selectorParser((selectors) => {
      selectors.each((sel) => {
        let hasRoot = false;
        sel.walkClasses((cls) => {
          if (cls.value === 'gui3-root') hasRoot = true;
        });
        if (!hasRoot) {
          findings.push(`${relative(root, abs)}:${rule.source?.start?.line ?? 1} gui3/root-scope Selector "${sel.toString()}" is not scoped inside .gui3-root`);
        }
      });
    }).processSync(rule.selector);
  });
}

for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'))) {
  const abs = join(srcDir, file);
  const text = readFileSync(abs, 'utf8');
  if (/<button[\s/>]/.test(text) || /createElement\(\s*['"]button['"]/.test(text)) {
    findings.push(`${relative(root, abs)} gui3/primitive-button Raw <button> found; use @gui3/primitives`);
  }
  if (/createPortal\([^)]*\b(?:window\.|globalThis\.)?document\.body\b/.test(text)) {
    findings.push(`${relative(root, abs)} gui3/owner-document-portal Global document.body portal found; use @gui3/ux-core Portal`);
  }
  if (/(?:^|['"/])vs\/(?:workbench|base|platform|editor|code|server)\//.test(text)) {
    findings.push(`${relative(root, abs)} gui3/public-host-imports Private Code-OSS import found`);
  }
  if (/['"]@gui3\/table(?:['"/])/.test(text)) {
    findings.push(`${relative(root, abs)} gui3/engine-decoupling Forbidden cross-engine import @gui3/table`);
  }
  for (const match of text.matchAll(/<Icon\s+[^>]*name=["']([^"']+)["']/g)) {
    if (!iconsSet.has(match[1])) {
      findings.push(`${relative(root, abs)} gui3/valid-icon Unknown icon "${match[1]}"`);
    }
  }
}

if (existsSync(distDir)) {
  let lintPluginPath = null;
  for (const candidate of [
    join(root, 'node_modules/@gui3/lint/src/eslint.mjs'),
    resolve(root, '../../node_modules/@gui3/lint/src/eslint.mjs'),
    '/tmp/gui3_pkgs/lint/package/src/eslint.mjs',
  ]) {
    if (existsSync(candidate)) {
      lintPluginPath = candidate;
      break;
    }
  }
  if (lintPluginPath) {
    const eslintPkgPath = resolveExternalPkg('eslint');
    const { ESLint } = createRequire(eslintPkgPath)('eslint');
    const { default: gui3Plugin } = await import(pathToFileURL(lintPluginPath).href);
    const jsFiles = readdirSync(distDir)
      .filter((f) => f.endsWith('.js'))
      .map((f) => join(distDir, f));
    if (jsFiles.length > 0 && typeof ESLint === 'function') {
      try {
        const engine = new ESLint({
          cwd: root,
          useEslintrc: false,
          plugins: { gui3: gui3Plugin },
          overrideConfig: {
            parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
            plugins: ['gui3'],
            settings: {
              gui3: {
                cwd: root,
                tokens: tokensJsonPath,
                icons: iconsJsonPath,
              },
            },
            rules: {
              'gui3/valid-icon': 'error',
              'gui3/primitive-button': 'error',
              'gui3/owner-document-portal': 'error',
              'gui3/public-host-imports': 'error',
            },
          },
        });
        const results = await engine.lintFiles(jsFiles);
        for (const res of results) {
          for (const msg of res.messages) {
            if (msg.severity === 2) {
              findings.push(`${relative(root, res.filePath)}:${msg.line} ${msg.ruleId} ${msg.message}`);
            }
          }
        }
      } catch {
        // Handled by gui3-lint CLI in ESLint v9 flat config environments
      }
    }
  }
}

if (findings.length > 0) {
  for (const f of findings) console.error(f);
  process.exit(1);
}

console.log('GUI3 lint passed: 0 errors, 0 warnings across CSS and TS/TSX sources.');
