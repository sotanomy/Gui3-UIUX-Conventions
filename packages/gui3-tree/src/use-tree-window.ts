import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const useHostLayoutEffect = typeof globalThis.HTMLElement === 'undefined' ? useEffect : useLayoutEffect;
const overscan = 6;

function reveal(host: HTMLElement, index: number, pitch: number) {
  if (index < 0 || pitch <= 0 || host.clientHeight <= 0) return;
  const top = index * pitch;
  if (top < host.scrollTop) host.scrollTop = top;
  else if (top + pitch > host.scrollTop + host.clientHeight) {
    host.scrollTop = top + pitch - host.clientHeight;
  }
}

export function useTreeWindow(activeIndex: number, count: number) {
  const viewport = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const pitch = useRef(0);
  const currentIndex = useRef(activeIndex);
  const [window, setWindow] = useState({ first: 0, last: 1, pageSize: 1 });

  const update = useCallback(() => {
    const host = viewport.current;
    if (host === null || pitch.current <= 0) return;
    const first = Math.max(0, Math.floor(host.scrollTop / pitch.current) - overscan);
    const last = Math.ceil((host.scrollTop + host.clientHeight) / pitch.current) + overscan;
    const pageSize = Math.max(1, Math.floor(host.clientHeight / pitch.current));
    setWindow(previous => previous.first === first && previous.last === last && previous.pageSize === pageSize
      ? previous : { first, last, pageSize });
  }, []);

  useHostLayoutEffect(() => {
    currentIndex.current = activeIndex;
    const host = viewport.current;
    if (host !== null) reveal(host, activeIndex, pitch.current);
    update();
  }, [activeIndex, count, update]);

  useHostLayoutEffect(() => {
    const host = viewport.current;
    const ruler = probe.current;
    const owner = host?.ownerDocument.defaultView;
    if (host == null || ruler === null || owner == null) return;
    const measure = () => {
      pitch.current = ruler.getBoundingClientRect().height;
      reveal(host, currentIndex.current, pitch.current);
      update();
    };
    measure();
    const observer = new owner.ResizeObserver(measure);
    // The token-sized probe observes density changes even when the pane stays the same size.
    observer.observe(ruler);
    observer.observe(host);
    return () => observer.disconnect();
  }, [update]);

  const revealCurrent = () => {
    const host = viewport.current;
    if (host !== null) reveal(host, currentIndex.current, pitch.current);
    update();
  };
  return { viewport, probe, first: Math.min(window.first, count), last: Math.min(window.last, count),
    pageSize: window.pageSize, update, revealCurrent };
}
