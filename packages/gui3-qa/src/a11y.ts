export const NAMED_INTERACTIVE_ROLES: ReadonlySet<string> = new Set([
  'button',
  'combobox',
  'textbox',
  'searchbox',
  'checkbox',
  'switch',
  'radio',
  'tab',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'option',
  'dialog',
  'toolbar',
  'treeitem'
]);

export const REQUIRED_PARENT_ROLES: Readonly<Record<string, readonly string[]>> = Object.freeze({
  menuitem: ['menu', 'menubar', 'group'],
  menuitemcheckbox: ['menu', 'menubar', 'group'],
  menuitemradio: ['menu', 'menubar', 'group'],
  option: ['listbox', 'group'],
  tab: ['tablist'],
  treeitem: ['tree', 'group']
});

export interface A11yNodeSnapshot {
  tag: string;
  role: string;
  selector: string;
  accessibleName?: string;
  parentRole?: string | null;
  tabIndex?: number;
  hasClickListener?: boolean;
  ariaHidden?: boolean;
  ariaHiddenAttr?: string | null;
  isDecorativeIcon?: boolean;
  ariaOrientation?: string | null;
  ariaValueNow?: number | null;
}

export interface A11yViolation {
  rule: string;
  role: string;
  selector: string;
  detail: string;
}

export function auditAccessibilitySnapshot(nodes: readonly A11yNodeSnapshot[]): {
  ok: boolean;
  inspectedNodes: number;
  violations: A11yViolation[];
} {
  const violations: A11yViolation[] = [];
  for (const node of nodes) {
    if (node.ariaHidden) continue;

    if (NAMED_INTERACTIVE_ROLES.has(node.role)) {
      if (!node.accessibleName || !node.accessibleName.trim()) {
        violations.push({
          rule: 'accessible-name',
          role: node.role,
          selector: node.selector,
          detail: `Interactive role "${node.role}" lacks a computed accessible name.`
        });
      }
    }

    if (node.tag === 'div' || node.tag === 'span') {
      if (node.hasClickListener && !node.role && (node.tabIndex ?? -1) >= 0) {
        violations.push({
          rule: 'semantic-control',
          role: node.role || 'generic',
          selector: node.selector,
          detail: `Interactive <${node.tag}> missing semantic ARIA role or native <button>.`
        });
      }
    }

    if (node.isDecorativeIcon && node.ariaHiddenAttr !== 'true') {
      violations.push({
        rule: 'decorative-icon-hidden',
        role: node.role || 'img',
        selector: node.selector,
        detail: 'Decorative icon inside interactive control must carry aria-hidden="true".'
      });
    }

    const allowedParents = REQUIRED_PARENT_ROLES[node.role];
    if (allowedParents && (!node.parentRole || !allowedParents.includes(node.parentRole))) {
      violations.push({
        rule: 'aria-required-parent',
        role: node.role,
        selector: node.selector,
        detail: `Role "${node.role}" requires ancestor in [${allowedParents.join(', ')}], found "${node.parentRole ?? 'none'}".`
      });
    }

    if (node.role === 'separator' && (node.tabIndex ?? -1) >= 0) {
      if (!node.ariaOrientation || !['horizontal', 'vertical'].includes(node.ariaOrientation) || node.ariaValueNow === null || node.ariaValueNow === undefined) {
        violations.push({
          rule: 'focusable-separator-values',
          role: 'separator',
          selector: node.selector,
          detail: 'Focusable separator must expose aria-orientation and numeric aria-valuenow.'
        });
      }
    }
  }

  return {
    ok: violations.length === 0,
    inspectedNodes: nodes.length,
    violations
  };
}

export const BROWSER_A11Y_COLLECTOR_SOURCE = `
(() => {
  function inferRole(el) {
    const explicit = el.getAttribute('role');
    if (explicit) return explicit.trim().split(' ').filter(Boolean)[0];
    const tag = el.tagName.toLowerCase();
    if (tag === 'button') return 'button';
    if (tag === 'select') return 'combobox';
    if (tag === 'textarea') return 'textbox';
    if (tag === 'dialog') return 'dialog';
    if (tag === 'input') {
      const t = (el.getAttribute('type') || 'text').toLowerCase();
      if (t === 'checkbox') return 'checkbox';
      if (t === 'radio') return 'radio';
      if (t === 'search') return 'searchbox';
      return 'textbox';
    }
    return '';
  }
  function computeName(el) {
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();
    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
      const txt = labelledBy.trim().split(' ').filter(Boolean).map(id => el.ownerDocument.getElementById(id)?.textContent || '').join(' ').trim();
      if (txt) return txt;
    }
    if (el.id) {
      const label = el.ownerDocument.querySelector('label[for="' + CSS.escape(el.id) + '"]');
      if (label && label.textContent.trim()) return label.textContent.trim();
    }
    const parentLabel = el.closest('label');
    if (parentLabel && parentLabel.textContent.trim()) return parentLabel.textContent.trim();
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
    const text = (clone.textContent || '').trim();
    if (text) return text;
    return el.getAttribute('title') || '';
  }
  function nearestParentRole(el) {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const r = inferRole(p);
      if (r) return r;
    }
    return null;
  }
  const selectorFor = (el) => {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(' ').filter(Boolean).slice(0, 2).join('.') : '';
    return el.tagName.toLowerCase() + id + cls;
  };
  const out = [];
  const elements = document.querySelectorAll('.gui3-root button, .gui3-root input, .gui3-root select, .gui3-root textarea, .gui3-root dialog, .gui3-root [role], .gui3-root svg[data-gui3-icon]');
  for (const el of elements) {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    if (el.closest('[hidden], [aria-hidden="true"]') && el.tagName.toLowerCase() !== 'svg') continue;
    const role = inferRole(el);
    const isIconSvg = el.tagName.toLowerCase() === 'svg' && el.hasAttribute('data-gui3-icon');
    const insideInteractive = Boolean(el.parentElement?.closest('button, [role="button"], [role="menuitem"], [role="tab"]'));
    out.push({
      tag: el.tagName.toLowerCase(),
      role,
      selector: selectorFor(el),
      accessibleName: computeName(el),
      parentRole: nearestParentRole(el),
      tabIndex: el.tabIndex,
      ariaHidden: Boolean(el.closest('[aria-hidden="true"]')) && !isIconSvg,
      ariaHiddenAttr: el.getAttribute('aria-hidden'),
      isDecorativeIcon: isIconSvg && insideInteractive && !el.getAttribute('aria-label'),
      ariaOrientation: el.getAttribute('aria-orientation'),
      ariaValueNow: el.hasAttribute('aria-valuenow') ? Number(el.getAttribute('aria-valuenow')) : null
    });
  }
  return out;
})()
`;
