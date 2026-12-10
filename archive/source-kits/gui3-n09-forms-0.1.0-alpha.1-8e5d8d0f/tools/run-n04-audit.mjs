
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {join, extname} from 'node:path';
import {createRequire} from 'node:module';
import {checkScope} from '../node_modules/@gui3/lint/src/css-scope.mjs';
import {loadRegistries} from '../node_modules/@gui3/lint/src/registry.mjs';

const require = createRequire(import.meta.url);
const postcss = require('/usr/share/nodejs/postcss');
const valueParser = require('/usr/share/nodejs/postcss-value-parser');
const babelParser = require('/usr/share/nodejs/@babel/parser');
const traverse = require('/usr/share/nodejs/@babel/traverse').default;

const pkgDir = process.argv[2];
const srcDir = join(pkgDir, 'src');
const reg = loadRegistries(pkgDir);
const pixelLength = /^[+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?px$/i;

let cssFiles = 0;
let tsFiles = 0;
const findings = [];

for (const name of readdirSync(srcDir).sort()) {
  const full = join(srcDir, name);
  const ext = extname(name);
  if (ext === '.css') {
    cssFiles++;
    const css = readFileSync(full, 'utf8');
    const root = postcss.parse(css, {from: full});
    root.walkRules(rule => {
      checkScope(rule, bad => findings.push(`${name}: unscoped selector "${bad}"`));
    });
    root.walkDecls(decl => {
      if (decl.prop.startsWith('--gui3-') && !reg.tokens.has(decl.prop)) {
        findings.push(`${name}: unknown token property ${decl.prop}`);
      }
      valueParser(decl.value).walk(word => {
        if (word.type === 'function' && word.value.toLowerCase() === 'var') {
          const tok = word.nodes.find(n => n.type === 'word');
          if (tok?.value.startsWith('--gui3-')) {
            const entry = reg.tokens.get(tok.value);
            if (!entry) findings.push(`${name}: unknown token ${tok.value}`);
            else if (entry.deprecated) findings.push(`${name}: deprecated token ${tok.value}`);
          }
        }
        if (word.type === 'word' && pixelLength.test(word.value)) {
          findings.push(`${name}: raw px length "${word.value}" in ${decl.prop}`);
        }
        if (word.type === 'word' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(word.value)) {
          findings.push(`${name}: raw hex color "${word.value}"`);
        }
        if (word.type === 'function' && /^rgba?$/i.test(word.value)) {
          findings.push(`${name}: raw rgb/rgba color "${word.value}"`);
        }
      });
    });
  } else if (ext === '.ts' || ext === '.tsx') {
    tsFiles++;
    const code = readFileSync(full, 'utf8');
    const ast = babelParser.parse(code, {
      sourceType: 'module',
      plugins: ['typescript', 'jsx']
    });
    traverse(ast, {
      JSXOpeningElement(path) {
        const tagNode = path.node.name;
        if (tagNode.type === 'JSXIdentifier') {
          const tag = tagNode.name;
          if (tag === 'button') {
            findings.push(`${name}:${tagNode.loc?.start.line}: forbidden raw <button> (gui3/primitive-button)`);
          }
          const attrNames = new Set(
            path.node.attributes
              .filter(a => a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier')
              .map(a => a.name.name)
          );
          if (tag === 'Button' || tag === 'ToggleButton' || tag === 'IconButton' || tag === 'CloseButton') {
            if (!attrNames.has('onCommand')) {
              findings.push(`${name}:${tagNode.loc?.start.line}: <${tag}> missing required onCommand prop`);
            }
            if (attrNames.has('onClick') || attrNames.has('onPressedChange')) {
              findings.push(`${name}:${tagNode.loc?.start.line}: <${tag}> uses unsupported prop onClick/onPressedChange`);
            }
          }
          if (tag === 'ToggleButton' && !attrNames.has('pressed')) {
            findings.push(`${name}:${tagNode.loc?.start.line}: <ToggleButton> missing required pressed prop`);
          }
          if (tag === 'Input' || tag === 'Select' || tag === 'Combobox') {
            if (attrNames.has('onChange')) {
              findings.push(`${name}:${tagNode.loc?.start.line}: <${tag}> uses unsupported prop onChange (use onCommand)`);
            }
          }
        }
      },
      ImportDeclaration(path) {
        const src = path.node.source.value;
        if (/(?:^|\/)vs\/(?:workbench|base|platform|editor|code|server)\//.test(src)) {
          findings.push(`${name}: private Code-OSS import ${src}`);
        }
        if (src.startsWith('./') && !src.endsWith('.js') && !src.endsWith('.css')) {
          findings.push(`${name}: relative NodeNext import "${src}" must end with .js`);
        }
      },
      MemberExpression(path) {
        if (
          path.node.object.type === 'Identifier' &&
          path.node.object.name === 'document' &&
          !path.scope.hasBinding('document')
        ) {
          findings.push(`${name}:${path.node.loc?.start.line}: direct global document access (use ownerDocument)`);
        }
      }
    });
  }
}

assert.equal(findings.length, 0, 'N04/TS strict audit findings:\n' + findings.join('\n'));
console.log(`${cssFiles + tsFiles} file(s) (${tsFiles} TS/TSX, ${cssFiles} CSS), 0 error(s), 0 warning(s).`);
