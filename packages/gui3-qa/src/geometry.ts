export const COMPACT_RIBBON_TARGET = Object.freeze({ width: 320, height: 40 });
export const TOOLBAR_BREAKPOINTS = Object.freeze({
  shortenIdentityAt: 735,
  glyphLabelsAt: 530,
  minimumFixture: 320
});
export const DENSITY_TARGETS = Object.freeze({
  compact: { toolbarHeight: 40, controlHeight: 28, actionTarget: 24 },
  comfortable: { toolbarHeight: 44, controlHeight: 32, actionTarget: 32 },
  touch: { toolbarHeight: 52, controlHeight: 44, actionTarget: 44 }
});

export interface BoxRect {
  x?: number;
  y: number;
  width?: number;
  height: number;
}

export interface RibbonControlReading {
  accessibleName: string;
  width: number;
  height: number;
  top?: number;
  bottom?: number;
  isPrimaryControl?: boolean;
}

export interface RibbonMeasurement {
  density?: 'compact' | 'comfortable' | 'touch';
  expectedWidth?: number;
  width: number;
  height: number;
  top?: number;
  bottom?: number;
  scrollWidth?: number;
  clientWidth?: number;
  shortIdentityVisible?: boolean;
  commandLabelsVisible?: boolean;
  controls?: readonly RibbonControlReading[];
}

export interface SplitPaneTrace {
  minWidth?: number;
  maxWidth: number;
  samples: readonly number[];
  separatorRole: string;
  ariaOrientation: string;
  ariaValueNow: number;
  initialWidth?: number;
  cancelledWidth?: number;
  selectedIdBefore: string | number;
  selectedIdAfter: string | number;
  remounted?: boolean;
}

export function assertZeroHeaderShift(
  beforeRect: BoxRect,
  duringRect: BoxRect,
  afterRect: BoxRect,
  maxDeltaPx: number = 0
) {
  const openDeltaY = Math.abs(duringRect.y - beforeRect.y);
  const closeDeltaY = Math.abs(afterRect.y - beforeRect.y);
  const openDeltaHeight = Math.abs(duringRect.height - beforeRect.height);
  const closeDeltaHeight = Math.abs(afterRect.height - beforeRect.height);
  const maxObserved = Math.max(openDeltaY, closeDeltaY, openDeltaHeight, closeDeltaHeight);
  return {
    ok: maxObserved <= maxDeltaPx,
    openDeltaY,
    closeDeltaY,
    openDeltaHeight,
    closeDeltaHeight,
    maxObserved
  };
}

export function assertCompactRibbon(measurement: RibbonMeasurement) {
  const density = measurement.density ?? 'compact';
  const spec = DENSITY_TARGETS[density] ?? DENSITY_TARGETS.compact;
  const expectedWidth = measurement.expectedWidth ?? COMPACT_RIBBON_TARGET.width;
  const widthOk = Math.abs(measurement.width - expectedWidth) <= 0.5;
  const heightOk = Math.abs(measurement.height - spec.toolbarHeight) <= 0.5;
  const noOverflow = (measurement.scrollWidth ?? measurement.width) <= (measurement.clientWidth ?? measurement.width) + 1;

  const expectShortIdentity = expectedWidth <= TOOLBAR_BREAKPOINTS.shortenIdentityAt;
  const identityOk =
    measurement.shortIdentityVisible === undefined
      ? true
      : Boolean(measurement.shortIdentityVisible) === expectShortIdentity;

  const expectIconOnly = expectedWidth <= TOOLBAR_BREAKPOINTS.glyphLabelsAt;
  const labelsOk =
    measurement.commandLabelsVisible === undefined
      ? true
      : Boolean(measurement.commandLabelsVisible) === !expectIconOnly;

  const controlsOk = (measurement.controls ?? []).every((ctrl) => {
    const hasName = typeof ctrl.accessibleName === 'string' && ctrl.accessibleName.trim().length > 0;
    const minTarget = ctrl.isPrimaryControl ? spec.controlHeight : spec.actionTarget;
    const sizeOk = ctrl.height >= minTarget - 0.5 && ctrl.width >= spec.actionTarget - 0.5;
    const singleRowOk =
      measurement.top === undefined || measurement.bottom === undefined || ctrl.top === undefined || ctrl.bottom === undefined
        ? true
        : ctrl.top >= measurement.top - 0.5 && ctrl.bottom <= measurement.bottom + 0.5;
    return hasName && sizeOk && singleRowOk;
  });

  return {
    ok: widthOk && heightOk && noOverflow && identityOk && labelsOk && controlsOk,
    density,
    expectedWidth,
    expectedHeight: spec.toolbarHeight,
    widthOk,
    heightOk,
    noOverflow,
    identityOk,
    labelsOk,
    controlsOk
  };
}

export function assertHostChromeInvariance(
  baselineChrome: Record<string, number>,
  mutatedChrome: Record<string, number>
) {
  const keys = ['activityBarWidth', 'activityItemSize', 'tabHeight', 'viewTitleHeight', 'paneHeaderHeight', 'statusBarHeight'];
  const diffs: Array<{ key: string; baseline: number; mutated: number; delta: number }> = [];
  for (const key of keys) {
    if (baselineChrome[key] === undefined || mutatedChrome[key] === undefined) continue;
    const delta = Math.abs(Number(mutatedChrome[key]) - Number(baselineChrome[key]));
    if (delta > 0) {
      diffs.push({ key, baseline: baselineChrome[key], mutated: mutatedChrome[key], delta });
    }
  }
  return {
    ok: diffs.length === 0,
    diffs
  };
}

export function assertSplitPaneBounds(trace: SplitPaneTrace) {
  const minWidth = trace.minWidth ?? 170;
  const maxWidth = trace.maxWidth;
  const clampedOk = trace.samples.every((w) => w >= minWidth - 0.5 && w <= maxWidth + 0.5);
  const separatorAriaOk =
    trace.separatorRole === 'separator' &&
    (trace.ariaOrientation === 'vertical' || trace.ariaOrientation === 'horizontal') &&
    Number.isFinite(trace.ariaValueNow);
  const cancelRestoredOk =
    trace.cancelledWidth === undefined || trace.initialWidth === undefined
      ? true
      : Math.abs(trace.cancelledWidth - trace.initialWidth) <= 0.5;
  const selectionPreservedOk = trace.selectedIdBefore === trace.selectedIdAfter && !trace.remounted;

  return {
    ok: clampedOk && separatorAriaOk && cancelRestoredOk && selectionPreservedOk,
    clampedOk,
    separatorAriaOk,
    cancelRestoredOk,
    selectionPreservedOk
  };
}
