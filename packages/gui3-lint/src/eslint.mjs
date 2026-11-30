import { relative } from 'node:path';
import { loadRegistries, packageOwner } from './registry.mjs';

function rule(messages, visit) {
  return { meta: { type: 'problem', schema: [], messages }, create: visit };
}

function boundVariable(context, identifier) {
  for (let scope = context.sourceCode.getScope(identifier); scope; scope = scope.upper) {
    const variable = scope.set.get(identifier.name);
    if (variable) return variable;
  }
}

function constValue(context, node) {
  if (node?.type !== 'Identifier') return;
  const variable = boundVariable(context, node);
  const def = variable?.defs[0];
  if (def?.type === 'Variable' && def.parent.kind === 'const') return def.node.init;
}

function imported(context, identifier) {
  const def = identifier?.type === 'Identifier' ? boundVariable(context, identifier)?.defs[0] : null;
  return def?.type === 'ImportBinding' ? def.node.imported?.name : null;
}

function member(node) {
  return node?.computed ? node.property?.value : node?.property?.name;
}

function referenceName(context, node) {
  if (node?.type === 'MemberExpression') return member(node);
  return imported(context, node) || node?.name;
}

function staticStrings(context, node, seen = new Set()) {
  if (!node || seen.has(node)) return [];
  seen.add(node);
  if (node.type === 'Literal' && typeof node.value === 'string') return [node.value];
  if (node.type === 'TemplateLiteral' && !node.expressions.length) return [node.quasis[0].value.cooked];
  if (node.type === 'ConditionalExpression') return [...staticStrings(context, node.consequent, seen), ...staticStrings(context, node.alternate, seen)];
  if (node.type === 'Identifier') return staticStrings(context, constValue(context, node), seen);
  if (['ChainExpression','TSAsExpression','TSSatisfiesExpression','TSTypeAssertion','TSNonNullExpression','JSXExpressionContainer'].includes(node.type))
    return staticStrings(context, node.expression, seen);
  return [];
}

function validatedAtUse(context, node) {
  // A project's typed ESLint pass may already prove the complete literal union.
  const services = context.sourceCode.parserServices;
  if (services?.program && services.esTreeNodeToTSNodeMap?.has(node)) {
    const checker = services.program.getTypeChecker();
    const type = checker.getTypeAtLocation(services.esTreeNodeToTSNodeMap.get(node));
    const values = (type.types ?? [type]).map(t => t.value);
    if (values.length && values.every(value => typeof value === 'string')) return values;
  }
  if (node.type !== 'Identifier') return null;
  const binding = boundVariable(context, node);
  for (let child = node, parent = node.parent; parent; child = parent, parent = parent.parent) {
    if (/Function/.test(parent.type)) break;
    const test = parent.type === 'LogicalExpression' && parent.operator === '&&' && child === parent.right ? parent.left
      : ['IfStatement', 'ConditionalExpression'].includes(parent.type) && child === parent.consequent ? parent.test : null;
    if (test?.type !== 'CallExpression' || test.callee.type !== 'Identifier' || test.arguments[0]?.type !== 'Identifier') continue;
    const def = boundVariable(context, test.callee)?.defs[0];
    if (def?.type !== 'ImportBinding' || def.node.imported?.name !== 'isIconName' || !/^@gui3\/ux-core(?:\/icons)?$/.test(def.parent.source.value)) continue;
    if (test.arguments[0].name === node.name && boundVariable(context, test.arguments[0]) === binding &&
      !(binding?.references ?? []).some(ref => ref.isWrite() && ref.identifier.range[0] > test.range[1] && ref.identifier.range[0] < node.range[0])) return [];
  }
  return null;
}
const icons = rule({
  unknown: 'Unknown icon "{{name}}". Select a canonical slug from the GUI3 icon registry.',
  dynamic: 'Cannot verify this icon. Narrow it with isIconName from @gui3/ux-core, enable typed ESLint with an IconName union, or supply a canonical literal.',
  deprecated: 'Deprecated icon "{{name}}". {{tip}}'
}, context => {
  const names = loadRegistries(context.settings.gui3?.cwd ?? context.cwd, context.settings.gui3).icons;
  function verify(node, formatted = false, seen = new Set()) {
    if (!node || seen.has(node)) return;
    seen.add(node);
    if (node.type === 'ConditionalExpression') {
      verify(node.consequent, formatted, seen);
      verify(node.alternate, formatted, seen);
      return;
    }
    if (node.type === 'JSXExpressionContainer' || ['TSAsExpression', 'TSSatisfiesExpression', 'TSTypeAssertion', 'TSNonNullExpression'].includes(node.type)) {
      verify(node.expression, formatted, seen);
      return;
    }
    const source = constValue(context, node);
    if (source && !seen.has(source)) {
      if (source.type === 'ConditionalExpression' || staticStrings(context, source).length) {
        verify(source, formatted, seen);
        return;
      }
    }
    const literals = staticStrings(context, node);
    const verified = literals.length ? literals : validatedAtUse(context, node);
    if (verified === null) { context.report({node,messageId:'dynamic'}); return; }
    for (let name of new Set(verified)) {
      if (formatted && /^\$\([^)]+\)$/.test(name)) name = name.slice(2, -1);
      if (formatted) name = name.replace(/~[\w-]+$/, '');
      const entry = names.get(name);
      if (!entry) context.report({ node, messageId:'unknown', data:{name} });
      else if (entry.deprecated) context.report({ node, messageId:'deprecated', data:{name,tip:entry.replacement ? `Use "${entry.replacement}".` : 'Select an active slug.'} });
    }
  }
  return {
    JSXOpeningElement(node) {
      const tag = node.name;
      let name = tag.property?.name ?? tag.name;
      if (tag.type === 'JSXIdentifier') {
        const def = boundVariable(context, tag)?.defs[0];
        if (def?.type === 'ImportBinding') name = def.node.imported?.name || name;
      }
      if (name !== 'Icon') return;
      const attribute = node.attributes.find(attr => attr.type === 'JSXAttribute' && attr.name.name === 'name');
      if (attribute) verify(attribute.value || attribute);
    },
    NewExpression(node) {
      if (referenceName(context, node.callee) === 'ThemeIcon') verify(node.arguments[0]);
    },
    CallExpression(node) {
      if (referenceName(context, node.callee) === 'toThemeIcon') verify(node.arguments[0]);
      if (node.callee.type === 'MemberExpression' && referenceName(context, node.callee.object) === 'ThemeIcon') {
        const method = member(node.callee);
        if (['fromId', 'fromString'].includes(method)) verify(node.arguments[0], method === 'fromString');
      }
    }
  };
});

const primitive = rule({ button: 'Use the @gui3/primitives button. Native buttons belong to the primitive implementation.' }, context => {
  const owner = packageOwner(context.filename);
  if (owner.id === 'N06') return {};
  const path = relative(owner.root, context.filename).replaceAll('\\','/');
  const isBasePressable = owner.id === 'N05' && path === 'src/BasePressable.js';
  if (isBasePressable) return {};
  return {
    JSXOpeningElement(node) {
      if (node.name.type === 'JSXIdentifier' && node.name.name === 'button') context.report({node,messageId:'button'});
    },
    CallExpression(node) {
      if (['createElement','jsx','jsxs'].includes(referenceName(context, node.callee)) && staticStrings(context, node.arguments[0]).includes('button'))
        context.report({node:node.arguments[0],messageId:'button'});
    }
  };
});

function isGlobal(context, node, name) {
  return node?.type === 'Identifier' && node.name === name && !boundVariable(context, node)?.defs.length;
}
function globalDocument(context, node, seen = new Set()) {
  if (!node || seen.has(node)) return false;
  seen.add(node);
  if (isGlobal(context, node, 'document')) return true;
  if (node.type === 'Identifier') return globalDocument(context, constValue(context, node), seen);
  if (node.type === 'ChainExpression' || node.type === 'TSAsExpression') return globalDocument(context, node.expression, seen);
  return member(node) === 'document' && ['window', 'globalThis', 'self'].some(name => isGlobal(context, node.object, name));
}

function bodyTarget(context, node, seen = new Set()) {
  if (!node || seen.has(node)) return false;
  seen.add(node);
  if (['ChainExpression', 'TSAsExpression', 'TSNonNullExpression'].includes(node.type)) return bodyTarget(context, node.expression, seen);
  if (node.type === 'ConditionalExpression') return bodyTarget(context, node.consequent, seen) || bodyTarget(context, node.alternate, seen);
  if (node.type === 'LogicalExpression') return bodyTarget(context, node.left, seen) || bodyTarget(context, node.right, seen);
  if (node.type === 'Identifier') {
    const variable = boundVariable(context, node);
    const pattern = variable?.defs[0]?.node.id;
    if (pattern?.type === 'ObjectPattern' && pattern.properties.some(prop =>
      prop.key?.name === 'body' && prop.value?.name === node.name)) return globalDocument(context, constValue(context, node));
    return bodyTarget(context, constValue(context, node), seen);
  }
  if (node.type !== 'MemberExpression' || member(node) !== 'body') return false;
  return globalDocument(context, node.object);
}

const portal = rule({ body: 'Portal through the originating host container. Use trigger.ownerDocument.body when the host requires a body portal.' }, context => ({
  CallExpression(node) {
    if (referenceName(context, node.callee) === 'createPortal' && bodyTarget(context, node.arguments[1]))
      context.report({node:node.arguments[1],messageId:'body'});
  }
}));

const host = rule({ private: 'Private Code-OSS import "{{name}}". Request a public capability from the GUI3 host adapter.' }, context => {
  function verify(node) {
    for (const name of staticStrings(context, node))
      if (/(?:^|\/)vs\/(?:workbench|base|platform|editor|code|server)\//.test(name))
        context.report({node,messageId:'private',data:{name}});
  }
  return {
    'ImportDeclaration,ExportNamedDeclaration,ExportAllDeclaration'(node) { verify(node.source); },
    ImportExpression(node) { verify(node.source); },
    TSImportEqualsDeclaration(node) { verify(node.moduleReference?.expression); },
    CallExpression(node) {
      if (isGlobal(context, node.callee, 'require')) verify(node.arguments[0]);
    }
  };
});

const rules = { 'valid-icon': icons, 'primitive-button': primitive, 'owner-document-portal': portal, 'public-host-imports': host };
const plugin = { meta:{name:'@gui3/lint',version:'0.1.0'}, rules, configs:{} };
plugin.configs.recommended = {
  name:'gui3/recommended', plugins:{gui3:plugin},
  languageOptions:{parserOptions:{ecmaFeatures:{jsx:true}}},
  rules:Object.fromEntries(Object.keys(rules).map(name=>[`gui3/${name}`,'error']))
};
export default plugin;
