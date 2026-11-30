export { LineChart } from './LineChart.js';
export { BarChart } from './BarChart.js';
export { AreaChart } from './AreaChart.js';
export { ScatterChart } from './ScatterChart.js';
export { Heatmap } from './Heatmap.js';
export { Sparkline } from './Sparkline.js';
export { ChartTooltip, SeriesCueSwatch } from './ChartTooltip.js';
export type { ChartTooltipProps, ChartTooltipRow } from './ChartTooltip.js';

export {
  ChartsEngineProvider,
  resolveEChartsRuntime,
  useChartsEngine,
} from './echarts-runtime.js';
export type { ChartsEngineProviderProps } from './echarts-runtime.js';

export {
  buildCartesianEChartsOption,
  buildLineEChartsOption,
  buildBarEChartsOption,
  buildAreaEChartsOption,
  buildScatterEChartsOption,
  buildHeatmapEChartsOption,
  buildSparklineEChartsOption,
  mapMarkerToEChartsSymbol,
  mapPatternToEChartsDecal,
} from './echarts-options.js';

export {
  lowerBound,
  upperBound,
  isValidSample,
  sliceAndDownsampleAligned,
  resolvePointId,
  collectBrushedPointIds,
} from './lttb.js';
export type { DownsampledAlignedSlice } from './lttb.js';

export {
  ORDERED_SERIES_TOKENS,
  parseDurationMs,
  parsePixelPx,
  findGui3Root,
  readChartThemeRamp,
  observeChartTheme,
  contrastRatioColors,
  ensureGraphicalContrast,
} from './theme-bridge.js';

export {
  ORDERED_PATTERNS,
  ORDERED_MARKERS,
  dashArrayForPattern,
  resolveSeriesVisual,
  interpolateRampColor,
  drawMarkerGlyph,
  createSeriesFillPattern,
  formatChartNumber,
} from './series-cues.js';
export type { ResolvedSeriesVisual } from './series-cues.js';

export type {
  SeriesId,
  PointId,
  ChartFamily,
  ChartStatus,
  ChartRendererMode,
  EChartsInitOpts,
  EChartsInstanceLike,
  EChartsRuntime,
  ChartSeriesTokenName,
  SeriesPattern,
  MarkerShape,
  ChartDomainRange,
  ChartBrushSelection,
  ChartSeries,
  ScatterPoint,
  ScatterSeries,
  ChartCommand,
  BaseChartProps,
  AlignedCartesianChartProps,
  LineChartProps,
  AreaChartProps,
  BarChartProps,
  ScatterChartProps,
  HeatmapProps,
  SparklineProps,
  ChartThemeRamp,
} from './types.js';
