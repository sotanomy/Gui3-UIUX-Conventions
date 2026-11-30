import selectorParser from 'postcss-selector-parser';

// 0 = no anchor, 1 = a GUI3 root, 2 = inside a GUI3 root.
function state(selector, parent) {
  const explicit = selector.nodes.some(node => node.type === 'nesting');
  let depth = explicit || !parent ? 0 : parent;
  if (!explicit && parent && selector.first?.type !== 'combinator') depth = 2;
  for (const node of selector.nodes) {
    if (node.type === 'nesting') depth = Math.max(depth, parent);
    if (node.type === 'class' && node.value === 'gui3-root') depth = Math.max(depth, 1);
    if (node.type === 'combinator' && depth)
      depth = ['+', '~', '||'].includes(node.value.trim()) ? (depth === 1 ? 0 : 2) : 2;
    if (node.type === 'pseudo' && [':where', ':is'].includes(node.value) && node.nodes?.length) {
      const alternatives = node.nodes.map(branch => state(branch, 0));
      depth = Math.max(depth, Math.min(...alternatives));
    }
  }
  return depth;
}

export function checkScope(rule, report) {
  const ancestors = [];
  for (let ancestor = rule.parent; ancestor; ancestor = ancestor.parent) {
    if (ancestor.type === 'atrule' && /^(?:-\w+-)?keyframes$/i.test(ancestor.name)) return;
    if (ancestor.type === 'rule') ancestors.unshift(ancestor);
  }
  let parent = 0;
  for (const ancestor of ancestors)
    parent = Math.min(...selectorParser().astSync(ancestor.selector).nodes.map(node => state(node, parent)));
  for (const selector of selectorParser().astSync(rule.selector).nodes)
    if (!state(selector, parent)) report(selector.toString().trim());
}
