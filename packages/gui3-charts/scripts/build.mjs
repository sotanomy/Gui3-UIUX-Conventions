#!/usr/bin/env node
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'src');
const distDir = join(root, 'dist');

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

const localTsc = join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'tsc.cmd' : 'tsc');
let builtWithTsc = false;
if (existsSync(localTsc)) {
  const res = spawnSync(localTsc, ['-p', join(root, 'tsconfig.json')], { cwd: root, stdio: 'inherit' });
  if (res.status === 0) builtWithTsc = true;
}

if (!builtWithTsc) {
  const req = createRequire(import.meta.url);
  const resolveCompilerPkg = (name) => {
    for (const base of [root, '/usr/share/nodejs']) {
      try {
        return createRequire(join(base, 'package.json')).resolve(name);
      } catch {
        // next
      }
    }
    return req.resolve(name);
  };

  const babel = req(resolveCompilerPkg('@babel/core'));
  const presetTs = resolveCompilerPkg('@babel/preset-typescript');
  const presetReact = resolveCompilerPkg('@babel/preset-react');

  const sourceFiles = readdirSync(srcDir)
    .filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'))
    .sort();

  for (const file of sourceFiles) {
    const abs = join(srcDir, file);
    const code = readFileSync(abs, 'utf8');
    const out = babel.transformSync(code, {
      filename: abs,
      babelrc: false,
      configFile: false,
      comments: false,
      presets: [
        [presetReact, { runtime: 'automatic' }],
        [presetTs, { isTSX: file.endsWith('.tsx'), allExtensions: true }],
      ],
    });
    const base = file.slice(0, -extname(file).length);
    writeFileSync(join(distDir, `${base}.js`), out.code + '\n', 'utf8');
  }

  writeFileSync(join(distDir, 'types.d.ts'), readFileSync(join(srcDir, 'types.ts'), 'utf8'), 'utf8');

  const dtsMap = {
    'echarts-runtime.d.ts': `import type { JSX, ReactNode } from 'react';
import type { EChartsRuntime } from './types.js';
export interface ChartsEngineProviderProps {
  readonly engine: EChartsRuntime;
  readonly children: ReactNode;
}
export declare function ChartsEngineProvider(props: ChartsEngineProviderProps): JSX.Element;
export declare function resolveEChartsRuntime(
  explicitEngine?: EChartsRuntime | null,
  contextEngine?: EChartsRuntime | null,
  anchor?: Element | null
): EChartsRuntime;
export declare function useChartsEngine(explicitEngine?: EChartsRuntime): EChartsRuntime | null;
`,
    'echarts-options.d.ts': `import type {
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
export declare function mapMarkerToEChartsSymbol(marker: MarkerShape): string;
export declare function mapPatternToEChartsDecal(pattern: SeriesPattern, color: string): Record<string, unknown> | undefined;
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
}
export declare function buildCartesianEChartsOption(input: CartesianOptionBuildInput): Record<string, unknown>;
export declare function buildLineEChartsOption(props: LineChartProps, ramp: ChartThemeRamp, hiddenSet: ReadonlySet<SeriesId>): Record<string, unknown>;
export declare function buildBarEChartsOption(props: BarChartProps, ramp: ChartThemeRamp, hiddenSet: ReadonlySet<SeriesId>): Record<string, unknown>;
export declare function buildAreaEChartsOption(props: AreaChartProps, ramp: ChartThemeRamp, hiddenSet: ReadonlySet<SeriesId>): Record<string, unknown>;
export declare function buildScatterEChartsOption(props: ScatterChartProps, ramp: ChartThemeRamp, hiddenSet: ReadonlySet<SeriesId>, zoomRange?: ChartDomainRange | null, yZoomRange?: ChartDomainRange | null): Record<string, unknown>;
export declare function buildHeatmapEChartsOption(props: HeatmapProps, ramp: ChartThemeRamp, vMin: number, vMax: number): Record<string, unknown>;
export declare function buildSparklineEChartsOption(props: SparklineProps, ramp: ChartThemeRamp): Record<string, unknown>;
`,
    'lttb.d.ts': `import type { ChartSeries, PointId } from './types.js';
export declare function lowerBound(xs: ArrayLike<number>, target: number): number;
export declare function upperBound(xs: ArrayLike<number>, target: number): number;
export declare function isValidSample(v: number | null | undefined): v is number;
export interface DownsampledAlignedSlice {
  readonly x: Float64Array;
  readonly seriesValues: ReadonlyArray<Array<number | null>>;
  readonly rawIndices: Int32Array;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly downsampled: boolean;
}
export declare function sliceAndDownsampleAligned(
  xs: ArrayLike<number>,
  seriesList: readonly ChartSeries[],
  visibleMask: readonly boolean[],
  xMin: number,
  xMax: number,
  maxBuckets: number
): DownsampledAlignedSlice;
export declare function resolvePointId(pointIds: readonly PointId[] | undefined, rawIndex: number): PointId;
export declare function collectBrushedPointIds(
  xs: ArrayLike<number>,
  pointIds: readonly PointId[] | undefined,
  xRange: readonly [number, number],
  maxIds?: number
): readonly PointId[];
`,
    'theme-bridge.d.ts': `import type { ChartSeriesTokenName, ChartThemeRamp } from './types.js';
export declare const ORDERED_SERIES_TOKENS: readonly ChartSeriesTokenName[];
export declare function contrastRatioColors(fg: string, bg: string): number;
export declare function ensureGraphicalContrast(fg: string, bg: string, fallbackHighContrastFg: string, minRatio?: number): string;
export declare function parseDurationMs(raw: string | null | undefined, fallbackMs?: number): number;
export declare function parsePixelPx(raw: string | null | undefined, fallbackPx: number): number;
export declare function findGui3Root(anchor: Element | null | undefined): Element | null;
export declare function readChartThemeRamp(anchor?: Element | null): ChartThemeRamp;
export declare function observeChartTheme(anchor: Element, onThemeChange: (ramp: ChartThemeRamp) => void): () => void;
`,
    'series-cues.d.ts': `import type { ChartSeriesTokenName, ChartThemeRamp, MarkerShape, SeriesPattern } from './types.js';
export declare const ORDERED_PATTERNS: readonly SeriesPattern[];
export declare const ORDERED_MARKERS: readonly MarkerShape[];
export declare function dashArrayForPattern(pattern: SeriesPattern): readonly number[];
export interface ResolvedSeriesVisual {
  readonly color: string;
  readonly tokenName: ChartSeriesTokenName;
  readonly pattern: SeriesPattern;
  readonly dash: readonly number[];
  readonly marker: MarkerShape;
}
export declare function resolveSeriesVisual(
  ramp: ChartThemeRamp,
  seriesIndex: number,
  colorToken?: ChartSeriesTokenName,
  pattern?: SeriesPattern,
  marker?: MarkerShape
): ResolvedSeriesVisual;
export declare function interpolateRampColor(
  ramp: ChartThemeRamp,
  t: number
): { fill: string; textColor: string; levelGlyph: string };
export declare function drawMarkerGlyph(
  ctx: CanvasRenderingContext2D,
  shape: MarkerShape,
  cx: number,
  cy: number,
  radius: number,
  strokeColor: string,
  fillColor: string,
  lineWidth?: number
): void;
export declare function createSeriesFillPattern(
  ctx: CanvasRenderingContext2D,
  seriesIndex: number,
  color: string,
  baseAlpha?: number
): string | CanvasPattern;
export declare function formatChartNumber(value: number | null | undefined, unit?: string): string;
`,
    'ChartTooltip.d.ts': `import type { JSX } from 'react';
import type { MarkerShape, PointId, SeriesId, SeriesPattern } from './types.js';
export interface ChartTooltipRow {
  readonly seriesId: SeriesId;
  readonly label: string;
  readonly value: number | null;
  readonly formattedValue?: string;
  readonly unit?: string;
  readonly color: string;
  readonly pattern: SeriesPattern;
  readonly marker: MarkerShape;
  readonly active?: boolean;
}
export interface ChartTooltipProps {
  readonly open: boolean;
  readonly trigger: Element | null;
  readonly anchorX: number;
  readonly anchorY: number;
  readonly heading: string;
  readonly pointId?: PointId;
  readonly rows: readonly ChartTooltipRow[];
  readonly tokensHref?: string;
}
export declare function SeriesCueSwatch(props: {
  readonly color: string;
  readonly pattern: SeriesPattern;
  readonly marker: MarkerShape;
}): JSX.Element;
export declare function ChartTooltip(props: ChartTooltipProps): JSX.Element | null;
`,
    'LineChart.d.ts': `import type { JSX } from 'react';
import type { LineChartProps } from './types.js';
export declare function LineChart(props: LineChartProps): JSX.Element;
`,
    'BarChart.d.ts': `import type { JSX } from 'react';
import type { BarChartProps } from './types.js';
export declare function BarChart(props: BarChartProps): JSX.Element;
`,
    'AreaChart.d.ts': `import type { JSX } from 'react';
import type { AreaChartProps } from './types.js';
export declare function AreaChart(props: AreaChartProps): JSX.Element;
`,
    'ScatterChart.d.ts': `import type { JSX } from 'react';
import type { ScatterChartProps } from './types.js';
export declare function ScatterChart(props: ScatterChartProps): JSX.Element;
`,
    'Heatmap.d.ts': `import type { JSX } from 'react';
import type { HeatmapProps } from './types.js';
export declare function Heatmap(props: HeatmapProps): JSX.Element;
`,
    'Sparkline.d.ts': `import type { JSX } from 'react';
import type { SparklineProps } from './types.js';
export declare function Sparkline(props: SparklineProps): JSX.Element;
`,
    'index.d.ts': readFileSync(join(srcDir, 'index.ts'), 'utf8'),
  };

  for (const [name, content] of Object.entries(dtsMap)) {
    writeFileSync(join(distDir, name), content, 'utf8');
  }
}

console.log('Built @gui3/charts Apache ECharts wrapper dist/ cleanly.');
