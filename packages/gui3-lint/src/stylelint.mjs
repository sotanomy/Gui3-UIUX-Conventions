import stylelint from 'stylelint';
import valueParser from 'postcss-value-parser';
import { relative, resolve } from 'node:path';
import { loadRegistries, packageOwner } from './registry.mjs';
import { checkScope } from './css-scope.mjs';

const { createPlugin, utils } = stylelint;

function valueWords(decl, visit) {
  const offset = decl.prop.length + (decl.raws.between ?? ':').length;
  const value = decl.raws.value?.raw ?? decl.value;
  valueParser(value).walk(word => {
    if (word.type === 'function' && word.value.toLowerCase() === 'url') return false;
    if (word.type !== 'word' && word.type !== 'function') return;
    return visit(word, offset + word.sourceIndex);
  });
}

function rule(name, inspect) {
  const ruleName = `gui3/${name}`;
  const fn = (enabled, options = {}) => (root, result) => {
    if (!utils.validateOptions(result, ruleName, { actual: enabled, possible: [true] })) return;
    const file = root.source.input.file || resolve('virtual.css');
    const owner = packageOwner(file);
    const tokenOutput = owner.id === 'N03' && relative(owner.root, file).replaceAll('\\', '/') === 'dist/tokens.css';
    if (tokenOutput) return;
    const report = (node, index, text, length = 1) => utils.report({
      ruleName, result, node, index, endIndex: index + Math.max(length, 1), message: `${text} (${ruleName})`
    });
    inspect(root, report, () => loadRegistries(options.cwd ?? owner.root, options));
  };
  fn.ruleName = ruleName;
  fn.messages = {};
  return createPlugin(ruleName, fn);
}

const pixelLength = /^[+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?px$/i;
const geometryFeature = /^(?:min-|max-)?(?:device-)?(?:width|height|inline-size|block-size)$/i;

const rawValues = rule('no-raw-values', (root, report) => {
  root.walkAtRules(/^(media|container)$/i, at => {
    const offset = 1 + at.name.length + (at.raws.afterName ?? ' ').length;
    const tree = valueParser(at.params);
    function visit(nodes, geometry) {
      const hasFeature = geometry || nodes.some(word => word.type === 'word' && word.value.split(/[<>=]+/).some(part => geometryFeature.test(part)));
      for (const word of nodes) {
        if (word.type === 'function' && !['style','url','selector'].includes(word.value.toLowerCase())) visit(word.nodes, hasFeature);
        if (hasFeature && word.type === 'word') {
          for (const part of word.value.matchAll(/[^<>=]+/g)) {
            if (pixelLength.test(part[0]))
              report(at, offset + word.sourceIndex + part.index, `Raw geometric query length "${part[0]}". Use the documented em breakpoint or a custom-media alias resolved by your build.`, part[0].length);
          }
        }
      }
    }
    visit(tree.nodes, false);
  });
  root.walkDecls(decl => valueWords(decl, (word, index) => {
    const value = word.value;
    const color = word.type === 'function' ? /^rgba?$/i.test(value) : /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value);
    const length = word.type === 'word' && pixelLength.test(value);
    if (color || length) report(decl, index, `Replace "${value}" with an N03 ${color ? 'color' : 'dimension'} token using var(--gui3-…).`, value.length);
  }));
});

function tokenRule(deprecation) {
  return rule(deprecation ? 'deprecated-token' : 'known-token', (root, report, registries) => {
    const tokens = registries().tokens;
    root.walkDecls(decl => {
      const inspect = (name, index) => {
        if (!name.startsWith('--gui3-')) return;
        const token = tokens.get(name);
        if (!deprecation && !token) report(decl, index, `Unknown token "${name}". Choose a name from @gui3/tokens/registry.`, name.length);
        if (deprecation && token?.deprecated) {
          const tip = token.replacement ? `Use ${token.replacement}.` : 'Choose an active N03 token.';
          report(decl, index, `Deprecated token "${name}". ${tip}`, name.length);
        }
      };
      inspect(decl.prop, 0);
      valueWords(decl, (word, index) => {
        if (word.type !== 'function' || word.value.toLowerCase() !== 'var') return;
        const name = word.nodes.find(node => node.type !== 'space' && node.type !== 'comment');
        if (name?.type === 'word') inspect(name.value, index + name.sourceIndex - word.sourceIndex);
      });
    });
  });
}

const scope = rule('root-scope', (root, report) => {
  root.walkRules(node => {
    try {
      checkScope(node, selector => report(node, Math.max(0, node.selector.indexOf(selector)),
        `Selector "${selector}" can reach outside the workbench. Anchor every branch inside .gui3-root.`, selector.length));
    } catch (error) {
      report(node, 0, `Cannot validate selector "${node.selector}": ${error.message}`);
    }
  });
});

export default [rawValues, tokenRule(false), tokenRule(true), scope];
