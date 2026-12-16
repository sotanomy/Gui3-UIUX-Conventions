import { useEffect } from 'react';

/**
 * WCAG 2.2 AA (axe `scrollable-region-focusable`): every region of the workbench frame that really scrolls becomes keyboard
 * reachable (tabindex 0) and named (role=region + aria-label): inline-overflow boxes, the tab strip, inside-page `.ip-scroll`
 * and `.ip-side-body` panes and code blocks. Re-scans on DOM changes and viewport resizes.
 */
export function useScrollableRegionFocus(): void {
  useEffect(() => {
    const host = document.getElementById('gui3-workbench');
    if (!host) return;
    let frame = 0;
    const scan = () => {
      frame = 0;
      host.querySelectorAll<HTMLElement>('[style*="overflow"], .wb-tabs-strip, .ip-scroll, .ip-side-body, pre').forEach((el) => {
        if (el.hasAttribute('tabindex')) return;
        const cs = getComputedStyle(el);
        const scrollsX = /auto|scroll/.test(cs.overflowX) && el.scrollWidth > el.clientWidth;
        const scrollsY = /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight;
        if (!scrollsX && !scrollsY) return;
        // A pane whose content already has a tab stop is reachable; only add one where there is none.
        if (el.querySelector('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')) return;
        el.tabIndex = 0;
        if ((el.tagName === 'DIV' || el.tagName === 'PRE') && !el.hasAttribute('role')) el.setAttribute('role', 'region');
        if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) el.setAttribute('aria-label', el.classList.contains('wb-tabs-strip') ? 'Editor tabs' : 'Scrollable content');
      });
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(scan);
    };
    schedule();
    const observer = new MutationObserver(schedule);
    observer.observe(host, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
}
