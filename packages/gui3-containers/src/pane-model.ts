export function paneBounds(total: number, sash: number, minPrimary: number, minSecondary: number, maxPrimary: number) {
  const available = Math.max(0, Math.floor(total - sash));
  const max = Math.max(0, Math.min(maxPrimary, available - Math.max(0, minSecondary)));
  return { min: Math.min(Math.max(0, minPrimary), max), max };
}
export function fitSize(size: number, {min, max}: ReturnType<typeof paneBounds>) {
  return Math.max(min, Math.min(max, Math.round(size)));
}
export function keyboardSize(key: string, value: number, bounds: ReturnType<typeof paneBounds>, rtl: boolean, coarse: boolean) {
  if (key === 'Home') return bounds.min;
  if (key === 'End') return bounds.max;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return undefined;
  const direction = (key === 'ArrowRight') !== rtl ? 1 : -1;
  return fitSize(value + direction * (coarse ? 32 : 8), bounds);
}

/** DockPanel sash clamping. Keeps both the dock and the editor area above their minimums. */
export interface DockBounds { readonly min: number; readonly max: number }
export function dockBounds(container: number, minDock: number, minEditor: number): DockBounds {
  const max = Math.max(0, container - minEditor);
  return {min: Math.min(minDock, max), max};
}

export function clampDock(size: number, bounds: DockBounds) {
  return Math.round(Math.min(bounds.max, Math.max(bounds.min, size)));
}

export function dockKeySize(key: string, size: number, bounds: DockBounds, coarse: boolean, reversed: boolean) {
  const step = coarse ? 32 : 8;
  const grow = reversed ? ['ArrowDown', 'ArrowRight'] : ['ArrowUp', 'ArrowLeft'];
  const shrink = reversed ? ['ArrowUp', 'ArrowLeft'] : ['ArrowDown', 'ArrowRight'];
  if (key === 'Home') return bounds.min;
  if (key === 'End') return bounds.max;
  if (grow.includes(key)) return clampDock(size + step, bounds);
  if (shrink.includes(key)) return clampDock(size - step, bounds);
  return undefined;
}
