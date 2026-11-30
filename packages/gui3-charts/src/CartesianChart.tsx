import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import type {
  AreaChartProps,
  BarChartProps,
  ChartBrushSelection,
  ChartDomainRange,
  ChartThemeRamp,
  EChartsInstanceLike,
  LineChartProps,
  PointId,
  SeriesId,
} from './types.js';
import { ChartChrome, type FallbackTableRow, type LegendItemDescriptor } from './ChartChrome.js';
import { ChartTooltip, type ChartTooltipRow } from './ChartTooltip.js';
import { resolveEChartsRuntime, useChartsEngine } from './echarts-runtime.js';
import {
  buildCartesianEChartsOption,
  prepareCartesianSeriesData,
  type CartesianOptionBuildInput,
} from './echarts-options.js';
import { collectBrushedPointIds, isValidSample, lowerBound, resolvePointId } from './lttb.js';
import { formatChartNumber, resolveSeriesVisual } from './series-cues.js';
import { observeChartTheme, readChartThemeRamp } from './theme-bridge.js';

const useHostLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type InternalCartesianProps =
  | ({ readonly kind: 'line' } & LineChartProps)
  | ({ readonly kind: 'bar' } & BarChartProps)
  | ({ readonly kind: 'area' } & AreaChartProps);

function rangesNearlyEqual(
  a: ChartDomainRange | null | undefined,
  b: ChartDomainRange | null | undefined
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6;
}

export function CartesianChart(props: InternalCartesianProps) {
  const {
    kind,
    title,
    summary,
    status: explicitStatus,
    renderer = 'canvas',
    engine: explicitEngine,
    errorMessage,
    emptyMessage,
    loadingMessage,
    x,
    pointIds,
    series,
    xLabel,
    yLabel,
    xUnit,
    yUnit,
    zoomRange: controlledZoom,
    yZoomRange: controlledYZoom,
    brushRange: controlledBrush,
    hiddenSeriesIds: controlledHidden,
    activePointId,
    enablePan = kind !== 'bar',
    enableZoom = kind !== 'bar',
    enableBrush = kind !== 'bar',
    enableCrosshair = true,
    showToolbar = true,
    showLegend = true,
    defaultShowTable = false,
    height = 280,
    tokensHref,
    headerActions,
    className,
    style,
    onCommand,
  } = props;

  const categories =
    kind === 'bar'
      ? (props.categories ?? props.xCategories)
      : props.xCategories;
  const stacked = kind === 'bar' || kind === 'area' ? Boolean(props.stacked) : false;
  const curve = kind === 'line' || kind === 'area' ? (props.curve ?? 'linear') : 'linear';
  const showPoints = kind === 'line' ? (props.showPoints ?? 'auto') : 'never';
  const fillAlpha = kind === 'area' ? (props.fillAlpha ?? 0.22) : 0.22;

  const contextEngine = useChartsEngine(explicitEngine);
  const cardNodeRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const echartsMountRef = useRef<HTMLDivElement | null>(null);
  const chartInstanceRef = useRef<EChartsInstanceLike | null>(null);
  const lastEngineZoomRef = useRef<ChartDomainRange | null | undefined>(undefined);
  const lastAppliedRampSigRef = useRef<string>('');

  const [ramp, setRamp] = useState<ChartThemeRamp>(() => readChartThemeRamp(null));
  const [showTable, setShowTable] = useState<boolean>(defaultShowTable);
  const [uncontrolledHidden, setUncontrolledHidden] = useState<readonly SeriesId[]>([]);
  const [uncontrolledZoom, setUncontrolledZoom] = useState<ChartDomainRange | null>(null);
  const [uncontrolledBrush, setUncontrolledBrush] = useState<ChartBrushSelection | null>(null);

  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [focusedSeriesPos, setFocusedSeriesPos] = useState<number>(0);
  const [hoverState, setHoverState] = useState<{
    open: boolean;
    clientX: number;
    clientY: number;
    rawIndex: number;
  }>({ open: false, clientX: 0, clientY: 0, rawIndex: 0 });
  const [liveText, setLiveText] = useState<string>('');

  const hiddenIds = controlledHidden ?? uncontrolledHidden;
  const hiddenSet = useMemo(() => new Set<SeriesId>(hiddenIds), [hiddenIds]);
  const activeZoom = controlledZoom !== undefined ? controlledZoom : uncontrolledZoom;
  const activeBrush = controlledBrush !== undefined ? controlledBrush : uncontrolledBrush;

  const totalPoints = x.length;
  const effectiveStatus =
    explicitStatus ?? (totalPoints === 0 || series.length === 0 ? 'empty' : 'ready');

  const isCategory = kind === 'bar' || Boolean(categories && categories.length > 0);
  const preparedData = useMemo(
    () => prepareCartesianSeriesData(x, series, isCategory),
    [x, series, isCategory]
  );

  const fullDomain = useMemo<ChartDomainRange>(() => {
    if (totalPoints === 0) return [0, 1];
    const min = x[0];
    const max = x[totalPoints - 1];
    return max > min ? [min, max] : [min, min + 1];
  }, [x, totalPoints]);

  const optionInputWithoutRamp = useMemo<Omit<CartesianOptionBuildInput, 'ramp'>>(
    () => ({
      kind,
      title,
      summary,
      x,
      categories,
      series,
      hiddenSet,
      zoomRange: activeZoom,
      yZoomRange: controlledYZoom,
      enablePan,
      enableZoom,
      enableBrush,
      enableCrosshair,
      curve,
      stacked,
      showPoints,
      fillAlpha,
      xLabel,
      yLabel,
      preparedData,
    }),
    [
      kind,
      title,
      summary,
      x,
      categories,
      series,
      hiddenSet,
      activeZoom,
      controlledYZoom,
      enablePan,
      enableZoom,
      enableBrush,
      enableCrosshair,
      curve,
      stacked,
      showPoints,
      fillAlpha,
      xLabel,
      yLabel,
      preparedData,
    ]
  );

  const latestRef = useRef({
    x,
    pointIds,
    series,
    categories,
    hiddenSet,
    fullDomain,
    controlledZoom,
    controlledBrush,
    activeBrush,
    effectiveStatus,
    optionInputWithoutRamp,
    onCommand,
  });
  latestRef.current = {
    x,
    pointIds,
    series,
    categories,
    hiddenSet,
    fullDomain,
    controlledZoom,
    controlledBrush,
    activeBrush,
    effectiveStatus,
    optionInputWithoutRamp,
    onCommand,
  };

  useHostLayoutEffect(() => {
    const el = cardNodeRef.current;
    if (!el) return;
    const initialRamp = readChartThemeRamp(el);
    setRamp(initialRamp);
    return observeChartTheme(el, (nextRamp) => {
      setRamp(nextRamp);
      const inst = chartInstanceRef.current;
      if (
        inst &&
        !inst.isDisposed() &&
        latestRef.current.effectiveStatus === 'ready' &&
        lastAppliedRampSigRef.current !== nextRamp.signature
      ) {
        lastAppliedRampSigRef.current = nextRamp.signature;
        const syncOption = buildCartesianEChartsOption({
          ...latestRef.current.optionInputWithoutRamp,
          ramp: nextRamp,
        });
        inst.setOption(syncOption, { notMerge: false, lazyUpdate: false });
        const curBrush = latestRef.current.activeBrush;
        if (curBrush) {
          inst.dispatchAction({
            type: 'brush',
            silent: true,
            areas: [{ brushType: 'lineX', coordRange: [curBrush.xRange[0], curBrush.xRange[1]] }],
          });
        }
      }
    });
  }, []);

  // Mount & renderer lifecycle (preserves zoom/brush/visibility across theme updates)
  useHostLayoutEffect(() => {
    if (effectiveStatus !== 'ready') {
      if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
        chartInstanceRef.current.dispose();
      }
      chartInstanceRef.current = null;
      return;
    }
    const host = echartsMountRef.current;
    if (!host) return;
    const runtime = resolveEChartsRuntime(explicitEngine, contextEngine, host);
    const win = host.ownerDocument.defaultView;
    const inst = runtime.init(host, null, {
      renderer,
      devicePixelRatio: win?.devicePixelRatio || 1,
    });
    chartInstanceRef.current = inst;
    lastEngineZoomRef.current = undefined;
    lastAppliedRampSigRef.current = '';

    const handleMouseOver = (params: Record<string, unknown>) => {
      const cur = latestRef.current;
      const rawIdx = typeof params.dataIndex === 'number' ? params.dataIndex : 0;
      if (rawIdx < 0 || rawIdx >= cur.x.length) return;
      const rect = host.getBoundingClientRect();
      const evObj = params.event as { offsetX?: number; offsetY?: number } | undefined;
      const ox = evObj?.offsetX ?? rect.width / 2;
      const oy = evObj?.offsetY ?? rect.height / 3;
      const nextClientX = Math.round(rect.left + ox);
      const nextClientY = Math.round(rect.top + oy);
      setHoverState((prev) =>
        prev.open &&
        prev.rawIndex === rawIdx &&
        Math.abs(prev.clientX - nextClientX) < 3 &&
        Math.abs(prev.clientY - nextClientY) < 3
          ? prev
          : {
              open: true,
              clientX: nextClientX,
              clientY: nextClientY,
              rawIndex: rawIdx,
            }
      );
      const visibleSeries = cur.series.filter((s) => !cur.hiddenSet.has(s.id));
      const targetSeries = visibleSeries[0] ?? cur.series[0];
      if (targetSeries) {
        const rawVal = targetSeries.values[rawIdx];
        cur.onCommand?.({
          type: 'hoverPoint',
          seriesId: targetSeries.id,
          pointId: resolvePointId(cur.pointIds, rawIdx),
          index: rawIdx,
          x: cur.x[rawIdx],
          y: isValidSample(rawVal) ? rawVal : null,
          label: cur.categories?.[rawIdx],
        });
      }
    };

    const handleGlobalOut = () => {
      setHoverState((prev) => (prev.open ? { ...prev, open: false } : prev));
      latestRef.current.onCommand?.({ type: 'clearHover' });
    };

    const handleClick = (params: Record<string, unknown>) => {
      const cur = latestRef.current;
      const rawIdx = typeof params.dataIndex === 'number' ? params.dataIndex : 0;
      const sIdx = typeof params.seriesIndex === 'number' ? params.seriesIndex : 0;
      const targetSeries = cur.series[sIdx] ?? cur.series[0];
      if (!targetSeries || rawIdx < 0 || rawIdx >= cur.x.length) return;
      const rawVal = targetSeries.values[rawIdx];
      setFocusedIndex(rawIdx);
      cur.onCommand?.({
        type: 'selectPoint',
        seriesId: targetSeries.id,
        pointId: resolvePointId(cur.pointIds, rawIdx),
        index: rawIdx,
        x: cur.x[rawIdx],
        y: isValidSample(rawVal) ? rawVal : null,
      });
    };

    const handleDataZoom = (params: Record<string, unknown>) => {
      const cur = latestRef.current;
      const batch0 = Array.isArray(params.batch)
        ? (params.batch[0] as Record<string, unknown> | undefined)
        : params;
      const startPct = typeof batch0?.start === 'number' ? batch0.start : 0;
      const endPct = typeof batch0?.end === 'number' ? batch0.end : 100;
      if (startPct <= 0.05 && endPct >= 99.95) {
        lastEngineZoomRef.current = null;
        if (cur.controlledZoom === undefined) setUncontrolledZoom(null);
        cur.onCommand?.({ type: 'zoomChange', xRange: null, cause: 'wheel' });
        return;
      }
      const span = cur.fullDomain[1] - cur.fullDomain[0];
      const nextRange: ChartDomainRange = [
        cur.fullDomain[0] + (startPct / 100) * span,
        cur.fullDomain[0] + (endPct / 100) * span,
      ];
      lastEngineZoomRef.current = nextRange;
      if (cur.controlledZoom === undefined) setUncontrolledZoom(nextRange);
      cur.onCommand?.({ type: 'zoomChange', xRange: nextRange, cause: 'wheel' });
      cur.onCommand?.({
        type: 'panChange',
        xRange: nextRange,
        scrollOffset: (nextRange[0] - cur.fullDomain[0]) / Math.max(1e-9, span),
      });
    };

    const handleBrushSelected = (params: Record<string, unknown>) => {
      const cur = latestRef.current;
      const batch = Array.isArray(params.batch) ? params.batch : [];
      const first = batch[0] as { areas?: Array<{ coordRange?: [number, number] }> } | undefined;
      const range = first?.areas?.[0]?.coordRange;
      if (!range || !Array.isArray(range)) return;
      const lo = Math.min(Number(range[0]), Number(range[1]));
      const hi = Math.max(Number(range[0]), Number(range[1]));
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return;
      const sel: ChartBrushSelection = {
        xRange: [lo, hi],
        pointIds: collectBrushedPointIds(cur.x, cur.pointIds, [lo, hi]),
      };
      if (cur.controlledBrush === undefined) setUncontrolledBrush(sel);
      cur.onCommand?.({ type: 'brushChange', selection: sel });
    };

    inst.on('mouseover', handleMouseOver);
    inst.on('globalout', handleGlobalOut);
    inst.on('click', handleClick);
    inst.on('datazoom', handleDataZoom);
    inst.on('brushSelected', handleBrushSelected);

    const ro =
      win && typeof win.ResizeObserver !== 'undefined'
        ? new win.ResizeObserver(() => {
            if (!inst.isDisposed()) inst.resize();
          })
        : null;
    ro?.observe(host);

    return () => {
      ro?.disconnect();
      if (!inst.isDisposed()) inst.dispose();
      chartInstanceRef.current = null;
    };
  }, [effectiveStatus, renderer, explicitEngine, contextEngine]);

  const baseStructuralOption = useMemo(
    () => ({
      kind,
      title,
      summary,
      x,
      categories,
      series,
      hiddenSet,
      yZoomRange: controlledYZoom,
      enablePan,
      enableZoom,
      enableBrush,
      enableCrosshair,
      curve,
      stacked,
      showPoints,
      fillAlpha,
      xLabel,
      yLabel,
      preparedData,
    }),
    [
      kind,
      title,
      summary,
      x,
      categories,
      series,
      hiddenSet,
      controlledYZoom,
      enablePan,
      enableZoom,
      enableBrush,
      enableCrosshair,
      curve,
      stacked,
      showPoints,
      fillAlpha,
      xLabel,
      yLabel,
      preparedData,
    ]
  );

  // Structural/theme sync (runs synchronously before browser paint, <16ms, zero remount)
  useHostLayoutEffect(() => {
    const inst = chartInstanceRef.current;
    if (!inst || inst.isDisposed() || effectiveStatus !== 'ready') return;
    const liveRamp = cardNodeRef.current ? readChartThemeRamp(cardNodeRef.current) : ramp;
    lastAppliedRampSigRef.current = liveRamp.signature;
    const nextOption = buildCartesianEChartsOption({
      ...baseStructuralOption,
      ramp: liveRamp,
      zoomRange: activeZoom,
    });
    inst.setOption(nextOption, { notMerge: false, lazyUpdate: false });
    lastEngineZoomRef.current = activeZoom ?? null;
    if (activeBrush) {
      inst.dispatchAction({
        type: 'brush',
        silent: true,
        areas: [{ brushType: 'lineX', coordRange: [activeBrush.xRange[0], activeBrush.xRange[1]] }],
      });
    }
  }, [baseStructuralOption, ramp, effectiveStatus]);

  // Fast-path zoom range sync (avoids rebuilding series option or double-rendering engine drag/wheel)
  useHostLayoutEffect(() => {
    const inst = chartInstanceRef.current;
    if (!inst || inst.isDisposed() || effectiveStatus !== 'ready' || isCategory) return;
    if (
      lastEngineZoomRef.current !== undefined &&
      rangesNearlyEqual(lastEngineZoomRef.current, activeZoom ?? null)
    ) {
      return;
    }
    lastEngineZoomRef.current = activeZoom ?? null;
    inst.setOption(
      {
        xAxis: {
          min: activeZoom ? activeZoom[0] : undefined,
          max: activeZoom ? activeZoom[1] : undefined,
        },
      },
      { notMerge: false, lazyUpdate: false }
    );
  }, [activeZoom, effectiveStatus, isCategory]);

  // Fast-path controlled brush sync
  useHostLayoutEffect(() => {
    const inst = chartInstanceRef.current;
    if (!inst || inst.isDisposed() || effectiveStatus !== 'ready' || !enableBrush) return;
    inst.dispatchAction({
      type: 'brush',
      silent: true,
      areas: activeBrush
        ? [{ brushType: 'lineX', coordRange: [activeBrush.xRange[0], activeBrush.xRange[1]] }]
        : [],
    });
  }, [activeBrush, effectiveStatus, enableBrush]);

  const applyZoomRange = useCallback(
    (next: ChartDomainRange | null, cause: 'toolbar' | 'keyboard' | 'brush' | 'reset') => {
      if (controlledZoom === undefined) setUncontrolledZoom(next);
      const inst = chartInstanceRef.current;
      if (inst && !inst.isDisposed()) {
        lastEngineZoomRef.current = next;
        if (!next) {
          inst.setOption({ xAxis: { min: undefined, max: undefined } }, { notMerge: false, lazyUpdate: false });
          inst.dispatchAction({ type: 'dataZoom', start: 0, end: 100 });
        } else {
          const span = Math.max(1e-9, fullDomain[1] - fullDomain[0]);
          const start = Math.max(0, Math.min(100, ((next[0] - fullDomain[0]) / span) * 100));
          const end = Math.max(start + 0.1, Math.min(100, ((next[1] - fullDomain[0]) / span) * 100));
          inst.setOption({ xAxis: { min: next[0], max: next[1] } }, { notMerge: false, lazyUpdate: false });
          inst.dispatchAction({ type: 'dataZoom', start, end, startValue: next[0], endValue: next[1] });
        }
      }
      onCommand?.({ type: 'zoomChange', xRange: next, cause });
    },
    [controlledZoom, fullDomain, onCommand]
  );

  const handleZoomStep = useCallback(
    (factor: number, cause: 'toolbar' | 'keyboard') => {
      if (totalPoints < 2) return;
      const cur = activeZoom ?? fullDomain;
      const mid = (cur[0] + cur[1]) / 2;
      const half = Math.max((fullDomain[1] - fullDomain[0]) * 0.002, ((cur[1] - cur[0]) * factor) / 2);
      const lo = Math.max(fullDomain[0], mid - half);
      const hi = Math.min(fullDomain[1], mid + half);
      if (lo <= fullDomain[0] + 1e-9 && hi >= fullDomain[1] - 1e-9) {
        applyZoomRange(null, 'reset');
      } else {
        applyZoomRange([lo, hi], cause);
      }
    },
    [activeZoom, applyZoomRange, fullDomain, totalPoints]
  );

  const handlePanStep = useCallback(
    (dir: -1 | 1) => {
      const cur = activeZoom ?? fullDomain;
      const span = cur[1] - cur[0];
      if (span >= fullDomain[1] - fullDomain[0] - 1e-9) return;
      const shift = span * 0.2 * dir;
      let lo = cur[0] + shift;
      let hi = cur[1] + shift;
      if (lo < fullDomain[0]) {
        lo = fullDomain[0];
        hi = lo + span;
      }
      if (hi > fullDomain[1]) {
        hi = fullDomain[1];
        lo = hi - span;
      }
      applyZoomRange([lo, hi], 'keyboard');
      onCommand?.({
        type: 'panChange',
        xRange: [lo, hi],
        scrollOffset: (lo - fullDomain[0]) / Math.max(1e-9, fullDomain[1] - fullDomain[0]),
      });
    },
    [activeZoom, applyZoomRange, fullDomain, onCommand]
  );

  const handleToggleSeries = useCallback(
    (seriesId: SeriesId) => {
      const nextSet = new Set<SeriesId>(hiddenSet);
      const willBeVisible = nextSet.has(seriesId);
      if (willBeVisible) nextSet.delete(seriesId);
      else nextSet.add(seriesId);
      const nextArr = Array.from(nextSet);
      if (controlledHidden === undefined) setUncontrolledHidden(nextArr);
      onCommand?.({
        type: 'toggleSeries',
        seriesId,
        visible: willBeVisible,
        hiddenSeriesIds: nextArr,
      });
    },
    [controlledHidden, hiddenSet, onCommand]
  );

  const handleClearBrush = useCallback(() => {
    if (controlledBrush === undefined) setUncontrolledBrush(null);
    chartInstanceRef.current?.dispatchAction({ type: 'brush', areas: [] });
    onCommand?.({ type: 'brushChange', selection: null });
  }, [controlledBrush, onCommand]);

  const handleZoomToBrush = useCallback(() => {
    if (!activeBrush) return;
    applyZoomRange(activeBrush.xRange, 'brush');
  }, [activeBrush, applyZoomRange]);

  const visibleSeriesIndices = useMemo(
    () =>
      series
        .map((s, idx) => (!hiddenSet.has(s.id) ? idx : -1))
        .filter((idx) => idx >= 0),
    [series, hiddenSet]
  );

  const announceFocusPoint = useCallback(
    (rawIdx: number, sIdx: number) => {
      const s = series[sIdx];
      if (!s || rawIdx < 0 || rawIdx >= totalPoints) return;
      const pid = resolvePointId(pointIds, rawIdx);
      const xText = categories?.[rawIdx] ?? formatChartNumber(x[rawIdx], xUnit);
      const rawVal = s.values[rawIdx];
      const yVal = isValidSample(rawVal) ? rawVal : null;
      const yText = formatChartNumber(yVal, s.unit ?? yUnit);
      setLiveText(`${s.label}, point ${String(pid)}, domain ${xText}, ${yText}`);

      const inst = chartInstanceRef.current;
      const host = echartsMountRef.current;
      if (inst && !inst.isDisposed() && host) {
        const rect = host.getBoundingClientRect();
        const [px, py] = inst.convertToPixel(
          { seriesIndex: sIdx },
          categories ? [rawIdx, yVal ?? 0] : [x[rawIdx], yVal ?? 0]
        );
        setHoverState({
          open: true,
          clientX: rect.left + px,
          clientY: rect.top + py,
          rawIndex: rawIdx,
        });
      }

      onCommand?.({
        type: 'focusPoint',
        seriesId: s.id,
        pointId: pid,
        index: rawIdx,
        x: x[rawIdx],
        y: yVal,
        label: categories?.[rawIdx],
      });
    },
    [categories, onCommand, pointIds, series, totalPoints, x, xUnit, yUnit]
  );

  const handleStageKeyDown = useCallback(
    (ev: KeyboardEvent<HTMLDivElement>) => {
      if (totalPoints === 0 || visibleSeriesIndices.length === 0) return;
      const curSeriesIdx =
        visibleSeriesIndices[Math.min(focusedSeriesPos, visibleSeriesIndices.length - 1)] ?? 0;

      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        const step = ev.shiftKey ? Math.max(1, Math.floor(totalPoints / 25)) : 1;
        const delta = ev.key === 'ArrowRight' ? step : -step;
        const nextIdx = Math.max(0, Math.min(totalPoints - 1, focusedIndex + delta));
        setFocusedIndex(nextIdx);
        announceFocusPoint(nextIdx, curSeriesIdx);
      } else if (ev.key === 'Home' || ev.key === 'End') {
        ev.preventDefault();
        const nextIdx = ev.key === 'Home' ? 0 : totalPoints - 1;
        setFocusedIndex(nextIdx);
        announceFocusPoint(nextIdx, curSeriesIdx);
      } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        const delta = ev.key === 'ArrowDown' ? 1 : -1;
        const nextPos =
          (focusedSeriesPos + delta + visibleSeriesIndices.length) % visibleSeriesIndices.length;
        setFocusedSeriesPos(nextPos);
        announceFocusPoint(focusedIndex, visibleSeriesIndices[nextPos]);
      } else if (ev.key === '+' || ev.key === '=') {
        if (!enableZoom) return;
        ev.preventDefault();
        handleZoomStep(0.7, 'keyboard');
      } else if (ev.key === '-' || ev.key === '_') {
        if (!enableZoom) return;
        ev.preventDefault();
        handleZoomStep(1.4, 'keyboard');
      } else if (ev.key === '[') {
        if (!enablePan) return;
        ev.preventDefault();
        handlePanStep(-1);
      } else if (ev.key === ']') {
        if (!enablePan) return;
        ev.preventDefault();
        handlePanStep(1);
      } else if (ev.key === '0') {
        if (!enableZoom) return;
        ev.preventDefault();
        applyZoomRange(null, 'reset');
      } else if (ev.key === 't' || ev.key === 'T') {
        ev.preventDefault();
        setShowTable((v) => !v);
      } else if (ev.key === 'b' || ev.key === 'B') {
        if (!enableBrush) return;
        ev.preventDefault();
        const span = (activeZoom ? activeZoom[1] - activeZoom[0] : fullDomain[1] - fullDomain[0]) * 0.15;
        const cx = x[focusedIndex] ?? fullDomain[0];
        const lo = Math.max(fullDomain[0], cx - span / 2);
        const hi = Math.min(fullDomain[1], cx + span / 2);
        const sel: ChartBrushSelection = {
          xRange: [lo, hi],
          pointIds: collectBrushedPointIds(x, pointIds, [lo, hi]),
        };
        if (controlledBrush === undefined) setUncontrolledBrush(sel);
        chartInstanceRef.current?.dispatchAction({
          type: 'brush',
          areas: [{ brushType: 'lineX', coordRange: [lo, hi] }],
        });
        onCommand?.({ type: 'brushChange', selection: sel });
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        const s = series[curSeriesIdx];
        if (!s) return;
        const rawVal = s.values[focusedIndex];
        onCommand?.({
          type: 'selectPoint',
          seriesId: s.id,
          pointId: resolvePointId(pointIds, focusedIndex),
          index: focusedIndex,
          x: x[focusedIndex],
          y: isValidSample(rawVal) ? rawVal : null,
          additive: ev.shiftKey,
        });
      } else if (ev.key === 'Escape') {
        if (hoverState.open || activeBrush) {
          ev.preventDefault();
          setHoverState((prev) => ({ ...prev, open: false }));
          if (activeBrush) handleClearBrush();
        }
      }
    },
    [
      activeBrush,
      activeZoom,
      announceFocusPoint,
      applyZoomRange,
      controlledBrush,
      enableBrush,
      enablePan,
      enableZoom,
      focusedIndex,
      focusedSeriesPos,
      fullDomain,
      handleClearBrush,
      handlePanStep,
      handleZoomStep,
      hoverState.open,
      onCommand,
      pointIds,
      series,
      totalPoints,
      visibleSeriesIndices,
      x,
    ]
  );

  const legendItems = useMemo<readonly LegendItemDescriptor[]>(
    () =>
      series.map((s, idx) => {
        const vis = resolveSeriesVisual(ramp, idx, s.colorToken, s.pattern, s.marker);
        return {
          id: s.id,
          label: s.label,
          visible: !hiddenSet.has(s.id),
          color: vis.color,
          pattern: vis.pattern,
          marker: vis.marker,
        };
      }),
    [ramp, series, hiddenSet]
  );

  const tooltipRows = useMemo<readonly ChartTooltipRow[]>(() => {
    if (!hoverState.open || hoverState.rawIndex < 0 || hoverState.rawIndex >= totalPoints) return [];
    const curSeriesIdx =
      visibleSeriesIndices[Math.min(focusedSeriesPos, Math.max(0, visibleSeriesIndices.length - 1))] ?? 0;
    return series
      .map((s, idx) => {
        if (hiddenSet.has(s.id)) return null;
        const vis = resolveSeriesVisual(ramp, idx, s.colorToken, s.pattern, s.marker);
        const raw = s.values[hoverState.rawIndex];
        return {
          seriesId: s.id,
          label: s.label,
          value: isValidSample(raw) ? raw : null,
          unit: s.unit ?? yUnit,
          color: vis.color,
          pattern: vis.pattern,
          marker: vis.marker,
          active: idx === curSeriesIdx,
        } satisfies ChartTooltipRow;
      })
      .filter((r): r is ChartTooltipRow => r !== null);
  }, [focusedSeriesPos, hiddenSet, hoverState, ramp, series, totalPoints, visibleSeriesIndices, yUnit]);

  const tableRows = useMemo<readonly FallbackTableRow[]>(() => {
    if (!showTable && effectiveStatus === 'ready') return [];
    const range = activeZoom ?? fullDomain;
    const startIdx = categories ? 0 : Math.max(0, lowerBound(x, range[0]));
    const count = Math.min(64, totalPoints - startIdx);
    const rows: FallbackTableRow[] = [];
    for (let k = 0; k < count; k++) {
      const idx = startIdx + k;
      const pid = resolvePointId(pointIds, idx);
      rows.push({
        pointId: pid,
        xLabel: categories?.[idx] ?? formatChartNumber(x[idx], xUnit),
        active: activePointId !== null && activePointId !== undefined ? pid === activePointId : idx === focusedIndex,
        cells: series.map((s) => {
          const raw = s.values[idx];
          return {
            seriesId: s.id,
            value: isValidSample(raw) ? raw : null,
            unit: s.unit ?? yUnit,
          };
        }),
      });
    }
    return rows;
  }, [activePointId, activeZoom, categories, effectiveStatus, focusedIndex, fullDomain, pointIds, series, showTable, totalPoints, x, xUnit, yUnit]);

  const badgeText =
    kind === 'area' && stacked
      ? 'Stacked · ECharts'
      : totalPoints >= 10_000
        ? `${(totalPoints / 1000).toFixed(0)}k LTTB · ECharts`
        : `ECharts · ${renderer.toUpperCase()}`;

  const hoveredPid =
    hoverState.open && hoverState.rawIndex < totalPoints
      ? resolvePointId(pointIds, hoverState.rawIndex)
      : undefined;
  const hoveredHeading =
    hoverState.open && hoverState.rawIndex < totalPoints
      ? categories?.[hoverState.rawIndex] ?? formatChartNumber(x[hoverState.rawIndex], xUnit)
      : '';

  return (
    <ChartChrome
      rootRef={(node) => {
        cardNodeRef.current = node;
      }}
      title={title}
      summary={summary}
      badgeText={badgeText}
      renderer={renderer}
      status={effectiveStatus}
      loadingMessage={loadingMessage}
      emptyMessage={emptyMessage}
      errorMessage={errorMessage}
      showToolbar={showToolbar}
      showLegend={showLegend}
      enableZoom={enableZoom}
      isZoomed={Boolean(activeZoom)}
      hasBrush={Boolean(activeBrush)}
      showTable={showTable}
      onToggleTable={() => setShowTable((v) => !v)}
      onZoomIn={enableZoom ? () => handleZoomStep(0.7, 'toolbar') : undefined}
      onZoomOut={enableZoom ? () => handleZoomStep(1.4, 'toolbar') : undefined}
      onResetZoom={enableZoom ? () => applyZoomRange(null, 'reset') : undefined}
      onZoomToBrush={enableBrush ? handleZoomToBrush : undefined}
      onClearBrush={enableBrush ? handleClearBrush : undefined}
      onRetry={() => onCommand?.({ type: 'retry' })}
      legendItems={legendItems}
      onToggleSeries={handleToggleSeries}
      metaText={`${totalPoints.toLocaleString('en-US')} pts`}
      liveAnnouncement={liveText}
      footerLeft={
        activeZoom
          ? `Window: ${formatChartNumber(activeZoom[0], xUnit)} – ${formatChartNumber(activeZoom[1], xUnit)}`
          : 'Arrow keys inspect · +/- zoom · Shift+drag or B brush · T table'
      }
      footerRight={
        activeBrush
          ? `Brushed: ${activeBrush.pointIds.length.toLocaleString('en-US')} pts`
          : `${renderer.toUpperCase()} renderer`
      }
      headerActions={headerActions}
      tableColumns={series.map((s) => ({ id: s.id, label: s.label }))}
      tableRows={tableRows}
      totalRowCount={totalPoints}
      className={className}
      style={style}
    >
      <div
        ref={stageRef}
        className="gui3-chart-stage"
        tabIndex={0}
        role="group"
        aria-roledescription="interactive chart"
        aria-label={`${title} plot area`}
        data-gui3-zoomed={activeZoom ? 'true' : 'false'}
        onKeyDown={handleStageKeyDown}
        onBlur={() => setHoverState((prev) => (prev.open ? { ...prev, open: false } : prev))}
        style={{ height: `${height}px` }}
      >
        <div ref={echartsMountRef} className="gui3-chart-echarts-mount" />
        {activeBrush && (
          <div className="gui3-chart-brush-badge" data-testid="gui3-chart-brush">
            <span>
              Brush: {formatChartNumber(activeBrush.xRange[0], xUnit)} –{' '}
              {formatChartNumber(activeBrush.xRange[1], xUnit)} (
              {activeBrush.pointIds.length.toLocaleString('en-US')} pts)
            </span>
          </div>
        )}
      </div>

      <ChartTooltip
        open={hoverState.open && tooltipRows.length > 0}
        trigger={stageRef.current}
        anchorX={hoverState.clientX}
        anchorY={hoverState.clientY}
        heading={hoveredHeading}
        pointId={hoveredPid}
        rows={tooltipRows}
        tokensHref={tokensHref}
      />
    </ChartChrome>
  );
}
