// ResizeObserver reports size changes. This observer also sees a same-size anchor
// move out of its old footprint after sibling reflow or a parent transform.
export function observeAnchorMovement(anchor: HTMLElement, update: () => void) {
  const document = anchor.ownerDocument;
  const view = document.defaultView!;
  let observer: IntersectionObserver | undefined;
  let visible: IntersectionObserver | undefined;
  let disposed = false;

  function watch(snapshot: DOMRect, ratio = 1) {
    observer?.disconnect();
    const viewport = document.compatMode === "BackCompat" ? document.body : document.documentElement;
    const inset = [
      -Math.floor(snapshot.top), Math.ceil(snapshot.right) - viewport.clientWidth,
      Math.ceil(snapshot.bottom) - viewport.clientHeight, -Math.floor(snapshot.left)
    ];
    // Fractional coordinates and clipping ancestors can make even the first sample less than 1.
    const threshold = [0, Math.max(0, ratio - 0.00001), Math.min(1, ratio + 0.00001), 1];
    let initial = true;
    observer = new view.IntersectionObserver(entries => {
      if (disposed || !anchor.isConnected || !entries.length) return;
      const box = anchor.getBoundingClientRect();
      if (Math.abs(box.x - snapshot.x) > 0.05 || Math.abs(box.y - snapshot.y) > 0.05 ||
          Math.abs(box.width - snapshot.width) > 0.05 || Math.abs(box.height - snapshot.height) > 0.05) {
        update();
        watch(box);
        return;
      }
      const measured = entries[entries.length - 1].intersectionRatio;
      if (initial && Math.abs(measured - ratio) > 0.00001) watch(box, measured);
      initial = false;
    }, {rootMargin: inset.map(value => value + "px").join(" "), threshold});
    observer.observe(anchor);
  }

  watch(anchor.getBoundingClientRect());
  // A clipped/offscreen trigger can enter at a new position without intersecting its old footprint.
  visible = new view.IntersectionObserver(() => {
    if (disposed || !anchor.isConnected) return;
    update();
    watch(anchor.getBoundingClientRect());
  });
  visible.observe(anchor);
  return () => { disposed = true; observer?.disconnect(); visible?.disconnect(); };
}
