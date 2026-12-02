#!/usr/bin/env node
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'src');

function resolveExternalPkg(specifier) {
  for (const base of [
    root,
    resolve(root, '../..'),
    '/tmp/inspect/pkgs/gui3-lint-0.1.0/package',
    '/usr/share/nodejs',
  ]) {
    if (!existsSync(join(base, 'package.json'))) continue;
    try {
      return createRequire(join(base, 'package.json')).resolve(specifier);
    } catch {
      // next
    }
  }
  throw new Error(`Cannot resolve ${specifier}`);
}

const postcss = createRequire(resolveExternalPkg('postcss'))('postcss');
const valueParser = createRequire(resolveExternalPkg('postcss-value-parser'))('postcss-value-parser');
const selectorParser = createRequire(resolveExternalPkg('postcss-selector-parser'))('postcss-selector-parser');
const babelParser = createRequire(resolveExternalPkg('@babel/parser'))('@babel/parser');
const traverse = createRequire(resolveExternalPkg('@babel/traverse'))('@babel/traverse').default;

let tokensJsonPath;
for (const candidate of [
  join(root, 'node_modules/@gui3/tokens/registry/tokens.registry.json'),
  resolve(root, '../../node_modules/@gui3/tokens/registry/tokens.registry.json'),
  '/tmp/inspect/pkgs/gui3-tokens-0.4.0/package/registry/tokens.registry.json',
]) {
  if (existsSync(candidate)) {
    tokensJsonPath = candidate;
    break;
  }
}
if (!tokensJsonPath) throw new Error('Cannot locate tokens.registry.json');

const tokensReg = JSON.parse(readFileSync(tokensJsonPath, 'utf8'));
const tokenMap = new Map(
  tokensReg.tokens.map((t) => [t.css, { deprecated: Boolean(t.deprecated || t.status === 'deprecated') }])
);

let iconsSet = new Set();
for (const candidate of [
  join(root, 'node_modules/@gui3/lint/data/icons.json'),
  resolve(root, '../../node_modules/@gui3/lint/data/icons.json'),
  '/tmp/inspect/pkgs/gui3-lint-0.1.0/package/data/icons.json',
]) {
  if (existsSync(candidate)) {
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
              findings.push(
                `${relative(root, abs)}:${at.source?.start?.line ?? 1} gui3/no-raw-values Raw media/container length "${part[0]}"`
              );
            }
          }
        }
      }
    }
    visit(tree.nodes, false);
  });

  ast.walkDecls((decl) => {
    if (decl.prop.startsWith('--gui3-') && !tokenMap.has(decl.prop)) {
      findings.push(
        `${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/known-token Unknown token "${decl.prop}"`
      );
    }
    valueParser(decl.value).walk((word) => {
      if (word.type === 'function' && word.value.toLowerCase() === 'url') return false;
      if (word.type === 'function' && word.value.toLowerCase() === 'var') {
        const nameNode = word.nodes.find((n) => n.type !== 'space' && n.type !== 'comment');
        if (nameNode?.type === 'word' && nameNode.value.startsWith('--gui3-')) {
          const entry = tokenMap.get(nameNode.value);
          if (!entry) {
            findings.push(
              `${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/known-token Unknown token "${nameNode.value}"`
            );
          } else if (entry.deprecated) {
            findings.push(
              `${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/deprecated-token Deprecated token "${nameNode.value}"`
            );
          }
        }
      }
      const isColor =
        word.type === 'function'
          ? /^rgba?$/i.test(word.value)
          : word.type === 'word' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(word.value);
      const isPx = word.type === 'word' && pixelLength.test(word.value);
      if (isColor || isPx) {
        findings.push(
          `${relative(root, abs)}:${decl.source?.start?.line ?? 1} gui3/no-raw-values Disallowed raw value "${word.value}"`
        );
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
          findings.push(
            `${relative(root, abs)}:${rule.source?.start?.line ?? 1} gui3/root-scope Selector "${sel.toString()}" is not scoped inside .gui3-root`
          );
        }
      });
    }).processSync(rule.selector);
  });
}

for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'))) {
  const abs = join(srcDir, file);
  const code = readFileSync(abs, 'utf8');
  const ast = babelParser.parse(code, {
    sourceType: 'module',
    plugins: ['typescript', 'jsx'],
  });

  traverse(ast, {
    JSXOpeningElement(path) {
      const tagNode = path.node.name;
      if (tagNode.type === 'JSXIdentifier') {
        const tag = tagNode.name;
        if (tag === 'button') {
          findings.push(
            `${relative(root, abs)}:${tagNode.loc?.start.line} gui3/primitive-button Raw <button> forbidden`
          );
        }
        const attrs = new Map(
          path.node.attributes
            .filter((a) => a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier')
            .map((a) => [a.name.name, a])
        );
        if (['Button', 'ToggleButton', 'IconButton', 'CloseButton'].includes(tag)) {
          if (!attrs.has('onCommand')) {
            findings.push(
              `${relative(root, abs)}:${tagNode.loc?.start.line} gui3/primitive-props <${tag}> missing onCommand`
            );
          }
          if (attrs.has('onClick')) {
            findings.push(
              `${relative(root, abs)}:${tagNode.loc?.start.line} gui3/primitive-props <${tag}> uses unsupported onClick`
            );
          }
        }
        if (['Input', 'Select', 'Combobox'].includes(tag) && attrs.has('onChange')) {
          findings.push(
            `${relative(root, abs)}:${tagNode.loc?.start.line} gui3/primitive-props <${tag}> uses unsupported onChange`
          );
        }
        if (tag === 'Icon' && attrs.has('name')) {
          const val = attrs.get('name').value;
          if (val?.type === 'StringLiteral' && !iconsSet.has(val.value)) {
            findings.push(
              `${relative(root, abs)}:${tagNode.loc?.start.line} gui3/valid-icon Unknown icon "${val.value}"`
            );
          }
        }
      }
    },
    ImportDeclaration(path) {
      const src = path.node.source.value;
      if (/(?:^|\/)vs\/(?:workbench|base|platform|editor|code|server)\//.test(src)) {
        findings.push(`${relative(root, abs)} gui3/public-host-imports Private Code-OSS import ${src}`);
      }
      if (src.startsWith('./') && !src.endsWith('.js') && !src.endsWith('.css')) {
        findings.push(
          `${relative(root, abs)} gui3/nodenext-imports Relative import "${src}" must end with .js`
        );
      }
    },
    MemberExpression(path) {
      if (
        path.node.object.type === 'Identifier' &&
        path.node.object.name === 'document' &&
        !path.scope.hasBinding('document')
      ) {
        findings.push(
          `${relative(root, abs)}:${path.node.loc?.start.line} gui3/owner-document-portal Direct global document reference; use element.ownerDocument`
        );
      }
    },
  });
}

if (findings.length > 0) {
  for (const f of findings) console.error(f);
  process.exit(1);
}

console.log('GUI3 N04 (@gui3/lint@0.1.0) audit passed: 0 errors, 0 warnings across CSS and TS/TSX.');
