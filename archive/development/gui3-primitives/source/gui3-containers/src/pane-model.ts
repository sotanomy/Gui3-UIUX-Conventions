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
