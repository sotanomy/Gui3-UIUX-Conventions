import type {
  AreaChartProps,
  BarChartProps,
  ChartDomainRange,
  ChartSeries,
  ChartThemeRamp,
  HeatmapProps,
  LineChartProps,
  MarkerShape,
  ScatterChartProps,
  SeriesId,
  SeriesPattern,
  SparklineProps,
} from './types.js';
import { dashArrayForPattern, resolveSeriesVisual } from './series-cues.js';
import { isValidSample } from './lttb.js';

export function mapMarkerToEChartsSymbol(marker: MarkerShape): string {
  switch (marker) {
    case 'square':
      return 'rect';
    case 'diamond':
      return 'diamond';
    case 'triangle-up':
    case 'triangle-down':
      return 'triangle';
    case 'cross':
      return 'roundRect';
    case 'circle':
    default:
      return 'circle';
  }
}

export function mapPatternToEChartsDecal(pattern: SeriesPattern, color: string): Record<string, unknown> | undefined {
  switch (pattern) {
    case 'solid':
      return undefined;
    case 'dashed':
      return { symbol: 'rect', dashArrayX: [1, 0], dashArrayY: [2, 4], rotation: Math.PI / 4, color };
    case 'dotted':
      return { symbol: 'circle', dashArrayX: [2, 3], dashArrayY: [2, 3], color };
    case 'dash-dot':
      return { symbol: 'rect', dashArrayX: [1, 0], dashArrayY: [2, 3], rotation: -Math.PI / 4, color };
    case 'long-dash':
      return { symbol: 'rect', dashArrayX: [1, 0], dashArrayY: [3, 3], rotation: 0, color };
    case 'double-dot-dash':
      return { symbol: 'rect', dashArrayX: [3, 3], dashArrayY: [1, 0], rotation: 0, color };
    default:
      return undefined;
  }
}

export interface CartesianOptionBuildInput {
  readonly kind: 'line' | 'bar' | 'area';
  readonly title: string;
  readonly summary?: string;
  readonly x: ReadonlyArray<number> | Float64Array;
  readonly categories?: readonly string[];
  readonly series: readonly ChartSeries[];
  readonly hiddenSet: ReadonlySet<SeriesId>;
  readonly ramp: ChartThemeRamp;
  readonly zoomRange?: ChartDomainRange | null;
  readonly yZoomRange?: ChartDomainRange | null;
  readonly enablePan?: boolean;
  readonly enableZoom?: boolean;
  readonly enableBrush?: boolean;
  readonly enableCrosshair?: boolean;
  readonly curve?: 'linear' | 'stepped' | 'spline';
  readonly stacked?: boolean;
  readonly showPoints?: 'auto' | 'always' | 'never';
  readonly fillAlpha?: number;
  readonly xLabel?: string;
  readonly yLabel?: string;
  readonly preparedData?: ReadonlyArray<ReadonlyArray<unknown>>;
}

export function prepareCartesianSeriesData(
  x: ReadonlyArray<number> | Float64Array,
  series: readonly ChartSeries[],
  isCategory: boolean
): ReadonlyArray<ReadonlyArray<unknown>> {
  const n = x.length;
  return series.map((s) => {
    const data = new Array<unknown>(n);
    for (let i = 0; i < n; i++) {
      const raw = s.values[i];
      const yVal = isValidSample(raw) ? raw : null;
      data[i] = isCategory ? yVal : [x[i], yVal];
    }
    return data;
  });
}

export function buildCartesianEChartsOption(input: CartesianOptionBuildInput): Record<string, unknown> {
  const {
    kind,
    title,
    summary,
    x,
    categories,
    series,
    hiddenSet,
    ramp,
    zoomRange,
    yZoomRange,
    enablePan = true,
    enableZoom = true,
    enableBrush = true,
    enableCrosshair = true,
    curve = 'linear',
    stacked = false,
    showPoints = 'auto',
    fillAlpha = 0.22,
    xLabel,
    yLabel,
    preparedData,
  } = input;

  const isCategory = kind === 'bar' || Boolean(categories && categories.length > 0);
  const n = x.length;
  const legendSelected: Record<string, boolean> = {};

  const builtSeries = series.map((s, idx) => {
    const vis = resolveSeriesVisual(ramp, idx, s.colorToken, s.pattern, s.marker);
    const visible = !hiddenSet.has(s.id);
    legendSelected[s.label] = visible;

    const dash = dashArrayForPattern(vis.pattern);
    const lineType = dash.length === 0 ? 'solid' : Array.from(dash);
    const decal = mapPatternToEChartsDecal(vis.pattern, vis.color);
    const symbol = mapMarkerToEChartsSymbol(vis.marker);

    let data: ReadonlyArray<unknown>;
    if (preparedData && preparedData[idx] && preparedData[idx].length === n) {
      data = preparedData[idx];
    } else {
      const built = new Array<unknown>(n);
      for (let i = 0; i < n; i++) {
        const raw = s.values[i];
        const yVal = isValidSample(raw) ? raw : null;
        built[i] = isCategory ? yVal : [x[i], yVal];
      }
      data = built;
    }

    if (kind === 'bar') {
      return {
        id: String(s.id),
        name: s.label,
        type: 'bar',
        stack: stacked ? 'gui3-stack' : undefined,
        barMaxWidth: ramp.densityAttr === 'touch' ? 40 : 28,
        itemStyle: {
          color: vis.color,
          borderColor: vis.color,
          borderWidth: 1,
          decal,
        },
        data,
      };
    }

    const shouldShowSymbol =
      showPoints === 'always' ? true : showPoints === 'never' ? false : n <= 96;

    return {
      id: String(s.id),
      name: s.label,
      type: 'line',
      stack: kind === 'area' && stacked ? 'gui3-area-stack' : undefined,
      sampling: n > 2000 ? 'lttb' : undefined,
      large: n > 4000,
      largeThreshold: 2000,
      progressive: 0,
      smooth: curve === 'spline',
      step: curve === 'stepped' ? 'end' : false,
      connectNulls: Boolean(s.spanGaps),
      showSymbol: shouldShowSymbol,
      symbol,
      symbolSize: ramp.densityAttr === 'touch' ? 8 : 6,
      lineStyle: {
        color: vis.color,
        width: 2,
        type: lineType,
      },
      itemStyle: {
        color: vis.color,
        decal: kind === 'area' ? decal : undefined,
      },
      areaStyle:
        kind === 'area'
          ? {
              color: vis.color,
              opacity: ramp.forcedColors ? 0.3 : fillAlpha,
            }
          : undefined,
      data,
    };
  });

  return {
    backgroundColor: ramp.editorBg,
    animation: !ramp.reducedMotion,
    animationDuration: ramp.reducedMotion ? 0 : ramp.motionFastMs,
    animationDurationUpdate: ramp.reducedMotion ? 0 : ramp.motionFastMs,
    aria: {
      enabled: true,
      label: { description: summary || title },
      decal: { show: true },
    },
    legend: {
      show: false,
      selected: legendSelected,
    },
    grid: {
      left: 52,
      right: 18,
      top: 14,
      bottom: 26,
      containLabel: false,
    },
    tooltip: {
      show: enableCrosshair,
      trigger: 'axis',
      transitionDuration: 0,
      appendToBody: false,
      renderMode: 'html',
      extraCssText: 'display:none;pointer-events:none;',
      axisPointer: {
        type: kind === 'bar' ? 'shadow' : 'cross',
        snap: true,
        lineStyle: { color: ramp.focusRing, width: 1, type: 'dashed' },
      },
    },
    xAxis: {
      type: isCategory ? 'category' : 'value',
      name: xLabel,
      data: isCategory ? Array.from(categories ?? x.map((v) => String(v))) : undefined,
      min: !isCategory && zoomRange ? zoomRange[0] : undefined,
      max: !isCategory && zoomRange ? zoomRange[1] : undefined,
      axisLine: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisTick: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisLabel: {
        color: ramp.editorFg,
        fontFamily: ramp.fontMono,
        fontSize: ramp.fontSizeSmallPx,
      },
      splitLine: {
        show: !isCategory,
        lineStyle: {
          color: ramp.gridStroke,
          opacity: ramp.forcedColors ? 0.65 : 0.32,
          type: 'dashed',
        },
      },
    },
    yAxis: {
      type: 'value',
      name: yLabel,
      min: yZoomRange ? yZoomRange[0] : undefined,
      max: yZoomRange ? yZoomRange[1] : undefined,
      axisLine: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisTick: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisLabel: {
        color: ramp.editorFg,
        fontFamily: ramp.fontMono,
        fontSize: ramp.fontSizeSmallPx,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: ramp.gridStroke,
          opacity: ramp.forcedColors ? 0.65 : 0.32,
          type: 'dashed',
        },
      },
    },
    dataZoom:
      !isCategory && (enableZoom || enablePan)
        ? [
            {
              type: 'inside',
              xAxisIndex: 0,
              filterMode: 'none',
              zoomOnMouseWheel: enableZoom,
              moveOnMouseMove: enablePan,
              moveOnMouseWheel: enablePan,
            },
          ]
        : [],
    brush: enableBrush
      ? {
          toolbox: ['lineX', 'clear'],
          xAxisIndex: 0,
          brushType: 'lineX',
          brushMode: 'single',
          brushStyle: {
            borderWidth: 1.5,
            color: ramp.selectionBg,
            borderColor: ramp.focusRing,
          },
        }
      : undefined,
    series: builtSeries,
  };
}

export function buildLineEChartsOption(
  props: LineChartProps,
  ramp: ChartThemeRamp,
  hiddenSet: ReadonlySet<SeriesId>
): Record<string, unknown> {
  return buildCartesianEChartsOption({
    kind: 'line',
    title: props.title,
    summary: props.summary,
    x: props.x,
    categories: props.xCategories,
    series: props.series,
    hiddenSet,
    ramp,
    zoomRange: props.zoomRange,
    yZoomRange: props.yZoomRange,
    enablePan: props.enablePan,
    enableZoom: props.enableZoom,
    enableBrush: props.enableBrush,
    enableCrosshair: props.enableCrosshair,
    curve: props.curve,
    showPoints: props.showPoints,
    xLabel: props.xLabel,
    yLabel: props.yLabel,
  });
}

export function buildBarEChartsOption(
  props: BarChartProps,
  ramp: ChartThemeRamp,
  hiddenSet: ReadonlySet<SeriesId>
): Record<string, unknown> {
  return buildCartesianEChartsOption({
    kind: 'bar',
    title: props.title,
    summary: props.summary,
    x: props.x,
    categories: props.categories ?? props.xCategories,
    series: props.series,
    hiddenSet,
    ramp,
    enablePan: false,
    enableZoom: false,
    enableBrush: false,
    enableCrosshair: props.enableCrosshair,
    stacked: props.stacked,
    xLabel: props.xLabel,
    yLabel: props.yLabel,
  });
}

export function buildAreaEChartsOption(
  props: AreaChartProps,
  ramp: ChartThemeRamp,
  hiddenSet: ReadonlySet<SeriesId>
): Record<string, unknown> {
  return buildCartesianEChartsOption({
    kind: 'area',
    title: props.title,
    summary: props.summary,
    x: props.x,
    categories: props.xCategories,
    series: props.series,
    hiddenSet,
    ramp,
    zoomRange: props.zoomRange,
    yZoomRange: props.yZoomRange,
    enablePan: props.enablePan,
    enableZoom: props.enableZoom,
    enableBrush: props.enableBrush,
    enableCrosshair: props.enableCrosshair,
    curve: props.curve,
    stacked: props.stacked,
    fillAlpha: props.fillAlpha,
    xLabel: props.xLabel,
    yLabel: props.yLabel,
  });
}

export function buildScatterEChartsOption(
  props: ScatterChartProps,
  ramp: ChartThemeRamp,
  hiddenSet: ReadonlySet<SeriesId>,
  zoomRange?: ChartDomainRange | null,
  yZoomRange?: ChartDomainRange | null
): Record<string, unknown> {
  const legendSelected: Record<string, boolean> = {};
  const builtSeries = props.series.map((s, idx) => {
    const vis = resolveSeriesVisual(ramp, idx, s.colorToken, 'solid', s.marker);
    legendSelected[s.label] = !hiddenSet.has(s.id);
    return {
      id: String(s.id),
      name: s.label,
      type: 'scatter',
      large: s.points.length > 2000,
      largeThreshold: 2000,
      symbol: mapMarkerToEChartsSymbol(vis.marker),
      symbolSize: ramp.densityAttr === 'touch' ? 9 : 7,
      itemStyle: {
        color: vis.color,
        borderColor: ramp.editorBg,
        borderWidth: 1,
      },
      data: s.points.map((pt) => ({
        value: [pt.x, isValidSample(pt.y) ? pt.y : null],
        pointId: pt.id,
        name: pt.label,
      })),
    };
  });

  return {
    backgroundColor: ramp.editorBg,
    animation: !ramp.reducedMotion,
    animationDuration: ramp.reducedMotion ? 0 : ramp.motionFastMs,
    animationDurationUpdate: ramp.reducedMotion ? 0 : ramp.motionFastMs,
    aria: {
      enabled: true,
      label: { description: props.summary || props.title },
      decal: { show: true },
    },
    legend: { show: false, selected: legendSelected },
    grid: { left: 52, right: 18, top: 14, bottom: 26, containLabel: false },
    tooltip: {
      show: props.enableCrosshair !== false,
      trigger: 'item',
      transitionDuration: 0,
      appendToBody: false,
      extraCssText: 'display:none;pointer-events:none;',
      axisPointer: {
        type: 'cross',
        lineStyle: { color: ramp.focusRing, width: 1, type: 'dashed' },
      },
    },
    xAxis: {
      type: 'value',
      name: props.xLabel,
      min: zoomRange ? zoomRange[0] : undefined,
      max: zoomRange ? zoomRange[1] : undefined,
      axisLine: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisLabel: { color: ramp.editorFg, fontFamily: ramp.fontMono, fontSize: ramp.fontSizeSmallPx },
      splitLine: { show: true, lineStyle: { color: ramp.gridStroke, opacity: 0.32, type: 'dashed' } },
    },
    yAxis: {
      type: 'value',
      name: props.yLabel,
      min: yZoomRange ? yZoomRange[0] : undefined,
      max: yZoomRange ? yZoomRange[1] : undefined,
      axisLine: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisLabel: { color: ramp.editorFg, fontFamily: ramp.fontMono, fontSize: ramp.fontSizeSmallPx },
      splitLine: { show: true, lineStyle: { color: ramp.gridStroke, opacity: 0.32, type: 'dashed' } },
    },
    dataZoom:
      props.enableZoom !== false || props.enablePan !== false
        ? [
            {
              type: 'inside',
              xAxisIndex: 0,
              filterMode: 'none',
              zoomOnMouseWheel: props.enableZoom !== false,
              moveOnMouseMove: props.enablePan !== false,
            },
          ]
        : [],
    brush:
      props.enableBrush !== false
        ? {
            toolbox: ['rect', 'clear'],
            xAxisIndex: 0,
            yAxisIndex: 0,
            brushType: 'rect',
            brushMode: 'single',
            brushStyle: { borderWidth: 1.5, color: ramp.selectionBg, borderColor: ramp.focusRing },
          }
        : undefined,
    series: builtSeries,
  };
}

export function buildHeatmapEChartsOption(
  props: HeatmapProps,
  ramp: ChartThemeRamp,
  vMin: number,
  vMax: number
): Record<string, unknown> {
  const cells: Array<{ value: [number, number, number | null]; pointId: string | number }> = [];
  for (let r = 0; r < props.rows.length; r++) {
    const rowVals = props.values[r] ?? [];
    for (let c = 0; c < props.columns.length; c++) {
      const raw = rowVals[c];
      const cellId = props.cellIds?.[r]?.[c] ?? `${r}:${c}`;
      cells.push({
        value: [c, r, isValidSample(raw) ? raw : null],
        pointId: cellId,
      });
    }
  }

  const showLabels =
    props.showCellValues === 'always'
      ? true
      : props.showCellValues === 'never'
        ? false
        : props.rows.length * props.columns.length <= 96;

  return {
    backgroundColor: ramp.editorBg,
    animation: !ramp.reducedMotion,
    animationDuration: ramp.reducedMotion ? 0 : ramp.motionFastMs,
    animationDurationUpdate: ramp.reducedMotion ? 0 : ramp.motionFastMs,
    aria: {
      enabled: true,
      label: { description: props.summary || props.title },
    },
    grid: { left: 68, right: 18, top: 14, bottom: 26, containLabel: false },
    tooltip: {
      show: props.enableCrosshair !== false,
      trigger: 'item',
      transitionDuration: 0,
      appendToBody: false,
      extraCssText: 'display:none;pointer-events:none;',
    },
    xAxis: {
      type: 'category',
      data: Array.from(props.columns),
      axisLine: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisLabel: { color: ramp.editorFg, fontFamily: ramp.fontMono, fontSize: ramp.fontSizeSmallPx },
    },
    yAxis: {
      type: 'category',
      data: Array.from(props.rows),
      axisLine: { show: true, lineStyle: { color: ramp.axisStroke, width: 1 } },
      axisLabel: { color: ramp.editorFg, fontFamily: ramp.fontMono, fontSize: ramp.fontSizeSmallPx },
    },
    visualMap: {
      min: vMin,
      max: vMax,
      calculable: false,
      show: false,
      inRange: {
        color: [ramp.selectionBg, ramp.infoFg, ramp.warningFg, ramp.errorFg],
      },
    },
    series: [
      {
        id: 'heatmap-0',
        name: props.title,
        type: 'heatmap',
        label: { show: showLabels },
        itemStyle: { borderColor: ramp.editorBg, borderWidth: 1 },
        data: cells,
      },
    ],
  };
}

export function buildSparklineEChartsOption(
  props: SparklineProps,
  ramp: ChartThemeRamp
): Record<string, unknown> {
  const vis = resolveSeriesVisual(ramp, 0, props.colorToken, props.pattern ?? 'solid', 'circle');
  const variant = props.variant ?? 'line';
  const n = props.values.length;
  const data = new Array(n);
  for (let i = 0; i < n; i++) {
    const raw = props.values[i];
    const xv = props.x ? props.x[i] : i;
    const yv = isValidSample(raw) ? raw : null;
    data[i] = variant === 'bar' ? yv : [xv, yv];
  }
  const dash = dashArrayForPattern(vis.pattern);
  return {
    backgroundColor: 'transparent',
    animation: false,
    animationDuration: 0,
    animationDurationUpdate: 0,
    grid: { left: 2, right: 2, top: 2, bottom: 2, containLabel: false },
    tooltip: { show: false },
    xAxis: {
      type: variant === 'bar' ? 'category' : 'value',
      show: false,
      data: variant === 'bar' ? Array.from({ length: n }, (_, i) => String(i)) : undefined,
    },
    yAxis: { type: 'value', show: false },
    series: [
      {
        id: String(props.seriesId ?? 'spark-0'),
        name: props.label,
        type: variant === 'bar' ? 'bar' : 'line',
        connectNulls: false,
        showSymbol: Boolean(props.showEndpoints && n <= 32),
        symbol: 'circle',
        symbolSize: 3,
        lineStyle: {
          color: vis.color,
          width: 1.75,
          type: dash.length === 0 ? 'solid' : Array.from(dash),
        },
        itemStyle: { color: vis.color },
        areaStyle: variant === 'area' ? { color: vis.color, opacity: 0.22 } : undefined,
        data,
      },
    ],
  };
}
