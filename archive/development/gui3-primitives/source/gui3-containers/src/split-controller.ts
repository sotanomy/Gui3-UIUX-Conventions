import { paneBounds, fitSize, keyboardSize } from './pane-model.js';

export interface SplitOptions {
  readonly defaultSize?: number;
  readonly size?: number;
  readonly minSize?: number;
  readonly maxSize?: number;
  readonly minSecondarySize?: number;
  readonly storageKey?: string;
  readonly onCommand?: (command: ResizeCommand) => void;
}
export interface ResizeCommand {
  readonly type: 'resizePane';
  readonly size: number;
}

function finite(value: number | undefined, fallback: number) {
  return value !== undefined && Number.isFinite(value) ? value : fallback;
}
function storedSize(view: Window, key: string | undefined) {
  if (!key) return undefined;
  try {
    const raw = view.localStorage.getItem(key);
    const value = raw?.trim() ? Number(raw) : NaN;
    if (Number.isFinite(value) && value >= 0) return value;
  } catch { /* Restricted file and embedded origins can still use in-memory sizing. */ }
}

// React owns the pane contents. This controller owns the continuous input on the sash.
export function attachSplit(root: HTMLElement, sash: HTMLElement, initial: SplitOptions) {
  const view = root.ownerDocument.defaultView!;
  const key = initial.storageKey ? 'gui3.split-pane.v1:' + initial.storageKey : undefined;
  const css = () => view.getComputedStyle(root);
  const dimension = (style: CSSStyleDeclaration, name: string) =>
    Number.parseFloat(style.getPropertyValue(name)) || 0;
  let options = initial;
  let preferred = storedSize(view, key) ?? finite(initial.defaultSize, dimension(css(), '--gui3-sidebar-width'));
  let bounds = {min: 0, max: 0};
  let drawn = 0;
  let rtl = false;
  let drag: {id: number; x: number; start: number; requested: number} | undefined;
  let frame: number | undefined;

  function draw(value: number) {
    drawn = fitSize(value, bounds);
    root.style.setProperty('--pane-size', drawn + 'px');
    sash.setAttribute('aria-valuenow', String(drawn));
    sash.setAttribute('aria-valuetext', drawn + ' pixels');
  }
  function measure() {
    const style = css();
    rtl = style.direction === 'rtl';
    bounds = paneBounds(root.clientWidth, sash.offsetWidth,
      finite(options.minSize, dimension(style, '--gui3-sidebar-min-width')),
      finite(options.minSecondarySize, dimension(style, '--gui3-action-target-size')),
      finite(options.maxSize, Infinity));
    sash.setAttribute('aria-valuemin', String(bounds.min));
    sash.setAttribute('aria-valuemax', String(bounds.max));
    draw(drag?.requested ?? finite(options.size, preferred));
  }
  function commit(value: number) {
    const result = fitSize(value, bounds);
    if (options.size === undefined) {
      preferred = result;
      if (key) {
        try { view.localStorage.setItem(key, String(result)); } catch { /* Keep the session value. */ }
      }
    }
    draw(finite(options.size, preferred));
    options.onCommand?.({type: 'resizePane', size: result});
  }
  function endDrag() {
    if (frame !== undefined) view.cancelAnimationFrame(frame);
    frame = undefined;
    const id = drag?.id;
    drag = undefined;
    if (id !== undefined && sash.hasPointerCapture(id)) sash.releasePointerCapture(id);
    delete root.dataset.resizing;
  }
  function down(event: PointerEvent) {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    measure();
    drag = {id: event.pointerId, x: event.clientX, start: drawn, requested: drawn};
    root.dataset.resizing = '';
    sash.focus({preventScroll: true});
    sash.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  function requestAt(x: number) {
    return drag!.start + (x - drag!.x) * (rtl ? -1 : 1);
  }
  function move(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    drag.requested = requestAt(event.clientX);
    if (frame === undefined) frame = view.requestAnimationFrame(() => {
      frame = undefined;
      if (drag) draw(drag.requested);
    });
  }
  function up(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const desired = requestAt(event.clientX);
    const start = drag.start;
    endDrag();
    if (fitSize(desired, bounds) !== start) commit(desired);
    else draw(finite(options.size, preferred));
  }
  function cancel(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    endDrag();
    draw(finite(options.size, preferred));
  }
  function keydown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (drag) {
      if (event.key !== 'Escape') return;
      endDrag();
      draw(finite(options.size, preferred));
    } else {
      const value = keyboardSize(event.key, drawn, bounds, rtl, event.shiftKey);
      if (value === undefined) return;
      if (value !== drawn) commit(value);
    }
    event.preventDefault();
    event.stopPropagation();
  }
  measure();
  // Profile and direction changes can alter the token bounds while width stays constant.
  const settings = new view.MutationObserver(measure);
  const host = root.closest('.gui3-root');
  if (host && host !== root) settings.observe(host, {attributes: true, attributeFilter: ['class', 'style', 'dir', 'data-gui3-density']});
  settings.observe(root.ownerDocument.documentElement, {attributes: true, attributeFilter: ['dir']});
  const observer = new view.ResizeObserver(measure);
  observer.observe(root);
  observer.observe(sash);
  sash.addEventListener('pointerdown', down);
  sash.addEventListener('pointermove', move);
  sash.addEventListener('pointerup', up);
  sash.addEventListener('pointercancel', cancel);
  sash.addEventListener('lostpointercapture', cancel);
  sash.addEventListener('keydown', keydown);
  return {
    update(next: SplitOptions) { options = next; measure(); },
    dispose() {
      endDrag();
      observer.disconnect();
      settings.disconnect();
      sash.removeEventListener('pointerdown', down);
      sash.removeEventListener('pointermove', move);
      sash.removeEventListener('pointerup', up);
      sash.removeEventListener('pointercancel', cancel);
      sash.removeEventListener('lostpointercapture', cancel);
      sash.removeEventListener('keydown', keydown);
    }
  };
}
