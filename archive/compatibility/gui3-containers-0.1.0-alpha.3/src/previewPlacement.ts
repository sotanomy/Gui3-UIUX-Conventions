// Place a transient preview at the owning trigger, including inside a secondary window.
export function followPreviewTrigger(trigger: HTMLElement, panel: HTMLDialogElement) {
  const doc = trigger.ownerDocument;
  const view = doc.defaultView!;
  function position() {
    const bounds = trigger.getBoundingClientRect();
    const rect = panel.getBoundingClientRect();
    const viewport = view.visualViewport;
    const left = viewport?.offsetLeft ?? 0;
    const top = viewport?.offsetTop ?? 0;
    const right = left + (viewport?.width ?? doc.documentElement.clientWidth);
    const bottom = top + (viewport?.height ?? doc.documentElement.clientHeight);
    const gap = parseFloat(view.getComputedStyle(panel).getPropertyValue('--gui3-space-2')) || 0;
    const rtl = view.getComputedStyle(trigger).direction === 'rtl';
    const x = Math.max(left + gap, Math.min(rtl ? bounds.right - rect.width : bounds.left, right - rect.width - gap));
    const below = bottom - bounds.bottom;
    const above = bounds.top - top;
    const targetY = below >= rect.height + gap || below >= above ? bounds.bottom + gap : bounds.top - rect.height - gap;
    const y = Math.max(top + gap, Math.min(targetY, bottom - rect.height - gap));
    panel.style.setProperty('--n07-preview-x', x + 'px');
    panel.style.setProperty('--n07-preview-y', y + 'px');
  }
  position();
  const observer = new view.ResizeObserver(position);
  observer.observe(trigger);
  observer.observe(panel);
  doc.addEventListener('scroll', position, true);
  view.addEventListener('resize', position);
  view.visualViewport?.addEventListener('scroll', position);
  view.visualViewport?.addEventListener('resize', position);
  return () => {
    observer.disconnect();
    doc.removeEventListener('scroll', position, true);
    view.removeEventListener('resize', position);
    view.visualViewport?.removeEventListener('scroll', position);
    view.visualViewport?.removeEventListener('resize', position);
  };
}
