import { useLayoutEffect, useState } from "react";
export function useRowHeight(probe: HTMLSpanElement | null) {
  const [height, setHeight] = useState(32);
  useLayoutEffect(() => {
    if (!probe) return;
    const measure = () => {
      const n = probe.getBoundingClientRect().height;
      if (n > 0) setHeight(n);
    };
    measure();
    const Resize = probe.ownerDocument.defaultView?.ResizeObserver;
    if (!Resize) return;
    const observer = new Resize(measure);
    observer.observe(probe);
    return () => observer.disconnect();
  }, [probe]);
  return height;
}
