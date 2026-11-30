const groups = new WeakMap();

function parentGroup(container) {
  for (let node = container.parentElement; node; node = node.parentElement) {
    if (groups.has(node)) return groups.get(node);
  }
}

export function attachRovingFocus(container, {selector = '[data-gui3-roving-item]', orientation = 'horizontal', loop = true} = {}) {
  if (!['horizontal', 'vertical', 'both'].includes(orientation)) throw new TypeError('Invalid roving orientation.');
  if (groups.has(container)) throw new Error('Roving focus is already attached.');
  const view = container.ownerDocument.defaultView;
  const original = new Map();
  let current = null, enabled = [];
  function owned(item) {
    for (let node = item.parentElement; node && node !== container; node = node.parentElement) {
      if (groups.has(node)) return false;
    }
    return true;
  }
  function restore(item, value) {
    if (value === null) item.removeAttribute('tabindex');
    else item.setAttribute('tabindex', value);
  }
  function refresh(preferred) {
    const items = [...container.querySelectorAll(selector)].filter(owned);
    const present = new Set(items);
    for (const [item, value] of original) if (!present.has(item)) {
      restore(item, value);
      original.delete(item);
    }
    for (const item of items) if (!original.has(item)) original.set(item, item.getAttribute('tabindex'));
    enabled = items.filter(item => !item.matches(':disabled') && !item.closest('[inert],[hidden],[aria-disabled="true"]') &&
      (item.checkVisibility ? item.checkVisibility({visibilityProperty:true}) : item.getClientRects().length > 0));
    const selected = [preferred, container.ownerDocument.activeElement, current].find(item => enabled.includes(item));
    current = selected ?? enabled.find(item => original.get(item) === '0') ?? enabled[0] ?? null;
    for (const item of items) item.tabIndex = item === current ? 0 : -1;
  }
  function focusin(event) {
    const item = event.target.closest?.(selector);
    if (item && owned(item)) refresh(item);
  }
  function keydown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return;
    const item = event.target.closest?.(selector);
    // Editing inside a compound item retains its own cursor keys.
    if (!item || event.target !== item || !owned(item) || item.matches('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return;
    const key = event.key;
    if (!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key)) return;
    const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
    const vertical = key === 'ArrowUp' || key === 'ArrowDown';
    if ((horizontal && orientation === 'vertical') || (vertical && orientation === 'horizontal')) return;
    refresh(item);
    if (!enabled.length) return;
    let index = enabled.indexOf(item);
    if (key === 'Home') index = 0;
    else if (key === 'End') index = enabled.length - 1;
    else {
      let delta = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1;
      if (horizontal && view.getComputedStyle(container).direction === 'rtl') delta *= -1;
      index += delta;
      index = loop ? (index + enabled.length) % enabled.length : Math.max(0, Math.min(index, enabled.length - 1));
    }
    event.preventDefault();
    event.stopPropagation();
    enabled[index].focus({preventScroll: true});
  }
  groups.set(container, refresh);
  parentGroup(container)?.();
  refresh();
  const observer = new view.MutationObserver(() => refresh());
  observer.observe(container, {subtree:true, childList:true, attributes:true, attributeFilter:['disabled','aria-disabled','hidden','inert','style','class']});
  container.addEventListener('focusin', focusin);
  container.addEventListener('keydown', keydown);
  return {refresh: () => refresh(), dispose() {
    groups.delete(container);
    observer.disconnect();
    container.removeEventListener('focusin', focusin);
    container.removeEventListener('keydown', keydown);
    for (const [item, value] of original) restore(item, value);
    original.clear();
    parentGroup(container)?.();
  }};
}
