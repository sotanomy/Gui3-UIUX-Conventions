// Test one of the four facing edges in client coordinates. Zero-area triangles protect no gap.
export function inSafeTriangle(origin, point, box) {
  const left = Math.max(0, box.left - origin.x);
  const right = Math.max(0, origin.x - box.right);
  const above = Math.max(0, box.top - origin.y);
  const below = Math.max(0, origin.y - box.bottom);
  const dx = Math.max(left, right);
  const dy = Math.max(above, below);
  if (!dx && !dy) return false;
  // At a diagonal corner either visible face can lead into the panel.
  function inside(ax, ay, bx, by) {
    const cross = (x, y, u, v) => x * v - y * u;
    const area = cross(ax-origin.x, ay-origin.y, bx-origin.x, by-origin.y);
    if (!area) return false;
    const a = cross(ax-origin.x, ay-origin.y, point.x-origin.x, point.y-origin.y) / area;
    const b = cross(point.x-origin.x, point.y-origin.y, bx-origin.x, by-origin.y) / area;
    return a >= 0 && b >= 0 && a + b <= 1;
  }
  const edgeX = left ? box.left : box.right;
  const edgeY = above ? box.top : box.bottom;
  return (dx > 0 && inside(edgeX, box.top, edgeX, box.bottom)) ||
    (dy > 0 && inside(box.left, edgeY, box.right, edgeY));
}

export function attachHoverIntent(trigger, {getPanel, onOpen, onClose, openDelay = 180, closeDelay = 140, transitDelay = 650}) {
  const doc = trigger.ownerDocument;
  const view = doc.defaultView;
  let opened = false, disposed = false, panel = null, box = null, origin = null;
  let openTimer, closeTimer, transitTimer;
  function stopTravel() {
    origin = null;
    doc.removeEventListener('pointermove', travel, true);
    view.clearTimeout(transitTimer);
  }
  function stay() {
    stopTravel();
    view.clearTimeout(closeTimer);
  }
  function measure() { box = panel?.getBoundingClientRect() ?? null; }
  function bindPanel(next) {
    panel?.removeEventListener('pointerenter', enterPanel);
    panel?.removeEventListener('pointerleave', leavePanel);
    panel = next;
    panel?.addEventListener('pointerenter', enterPanel);
    panel?.addEventListener('pointerleave', leavePanel);
    measure();
  }
  function open() {
    if (disposed) return;
    view.clearTimeout(openTimer);
    stay();
    if (opened) return;
    opened = true;
    try {
      onOpen();
      if (!opened || disposed) return;
      bindPanel(getPanel());
      view.addEventListener('resize', measure);
      doc.addEventListener('scroll', measure, true);
    } catch (error) {
      close(false);
      throw error;
    }
  }
  function close(notify = true) {
    view.clearTimeout(openTimer);
    stay();
    if (!opened) return;
    opened = false;
    view.removeEventListener('resize', measure);
    doc.removeEventListener('scroll', measure, true);
    bindPanel(null);
    if (notify) onClose();
  }
  function scheduleClose() {
    stay();
    closeTimer = view.setTimeout(close, closeDelay);
  }
  function travel(event) {
    if (event.pointerType === 'touch') return;
    if (!origin || !box || !inSafeTriangle(origin, {x: event.clientX, y: event.clientY}, box)) scheduleClose();
  }
  function enterTrigger(event) {
    if (event.pointerType === 'touch') return;
    stay();
    view.clearTimeout(openTimer);
    if (!opened) openTimer = view.setTimeout(open, openDelay);
  }
  function leaveTrigger(event) {
    if (event.pointerType === 'touch') return;
    view.clearTimeout(openTimer);
    if (!opened) return;
    if (panel !== getPanel()) bindPanel(getPanel());
    if (event.relatedTarget && panel?.contains(event.relatedTarget)) { stay(); return; }
    if (!box) { scheduleClose(); return; }
    stay();
    origin = {x: event.clientX, y: event.clientY};
    doc.addEventListener('pointermove', travel, true);
    transitTimer = view.setTimeout(close, Math.max(closeDelay, transitDelay));
  }
  function enterPanel(event) { if (event.pointerType !== 'touch') stay(); }
  function leavePanel(event) {
    if (event.pointerType === 'touch' || trigger.contains(event.relatedTarget)) return;
    // An interacting keyboard user retains the card until its own dismissal handler closes it.
    if (panel?.contains(doc.activeElement)) return;
    scheduleClose();
  }
  trigger.addEventListener('pointerenter', enterTrigger);
  trigger.addEventListener('pointerleave', leaveTrigger);
  return {open, close: () => close(), dispose() {
    disposed = true;
    close(false);
    trigger.removeEventListener('pointerenter', enterTrigger);
    trigger.removeEventListener('pointerleave', leaveTrigger);
  }};
}
