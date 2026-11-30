import type { CSSProperties, ReactNode } from 'react';

export type SeriesId = string | number;
export type PointId = string | number;

export type ChartFamily = 'line' | 'bar' | 'area' | 'scatter' | 'heatmap' | 'sparkline';
export type ChartStatus = 'ready' | 'loading' | 'empty' | 'error';
export type ChartRendererMode = 'canvas' | 'svg';

export type ChartSeriesTokenName =
  | 'info-fg'
  | 'success-fg'
  | 'warning-fg'
  | 'syntax-keyword-fg'
  | 'syntax-string-fg'
  | 'error-fg'
  | 'syntax-comment-fg'
  | 'link-fg'
  | 'editor-fg';

export type SeriesPattern =
  | 'solid'
  | 'dashed'
  | 'dotted'
  | 'dash-dot'
  | 'long-dash'
  | 'double-dot-dash';

export type MarkerShape =
  | 'circle'
  | 'square'
  | 'diamond'
  | 'triangle-up'
  | 'cross'
  | 'triangle-down';

export type ChartDomainRange = readonly [number, number];

export interface EChartsInitOpts {
  readonly renderer?: ChartRendererMode;
  readonly devicePixelRatio?: number;
  readonly width?: number;
  readonly height?: number;
}

export interface EChartsInstanceLike {
  getId?(): string;
  getDom(): HTMLElement;
  getWidth(): number;
  getHeight(): number;
  isDisposed(): boolean;
  setOption(
    option: Record<string, unknown>,
    opts?:
      | boolean
      | {
          readonly notMerge?: boolean;
          readonly lazyUpdate?: boolean;
          readonly silent?: boolean;
          readonly replaceMerge?: string | readonly string[];
        }
  ): void;
  getOption(): Record<string, unknown>;
  resize(opts?: { readonly width?: number; readonly height?: number }): void;
  dispatchAction(payload: Record<string, unknown>): void;
  on(eventName: string, handler: (params: Record<string, unknown>) => void): void;
  off(eventName: string, handler?: (params: Record<string, unknown>) => void): void;
  convertToPixel(finder: unknown, value: readonly [number, number] | readonly unknown[]): [number, number];
  convertFromPixel(finder: unknown, value: readonly [number, number]): [number, number];
  containPixel?(finder: unknown, value: readonly [number, number]): boolean;
  dispose(): void;
}

export interface EChartsRuntime {
  init(dom: HTMLElement, theme?: string | object | null, opts?: EChartsInitOpts): EChartsInstanceLike;
  getInstanceByDom?(dom: HTMLElement): EChartsInstanceLike | undefined;
}

export interface ChartBrushSelection {
  readonly xRange: ChartDomainRange;
  readonly yRange?: ChartDomainRange | null;
  readonly pointIds: readonly PointId[];
}

export interface ChartSeries {
  readonly id: SeriesId;
  readonly label: string;
  readonly values: ReadonlyArray<number | null | undefined> | Float64Array;
  readonly unit?: string;
  readonly colorToken?: ChartSeriesTokenName;
  readonly pattern?: SeriesPattern;
  readonly marker?: MarkerShape;
  readonly spanGaps?: boolean;
}

export interface ScatterPoint {
  readonly id: PointId;
  readonly x: number;
  readonly y: number | null;
  readonly label?: string;
}

export interface ScatterSeries {
  readonly id: SeriesId;
  readonly label: string;
  readonly points: readonly ScatterPoint[];
  readonly unit?: string;
  readonly colorToken?: ChartSeriesTokenName;
  readonly marker?: MarkerShape;
}

export type ChartCommand =
  | {
      readonly type: 'hoverPoint';
      readonly seriesId: SeriesId;
      readonly pointId: PointId;
      readonly index: number;
      readonly x: number;
      readonly y: number | null;
      readonly label?: string;
    }
  | {
      readonly type: 'clearHover';
    }
  | {
      readonly type: 'focusPoint';
      readonly seriesId: SeriesId;
      readonly pointId: PointId;
      readonly index: number;
      readonly x: number;
      readonly y: number | null;
      readonly label?: string;
    }
  | {
      readonly type: 'selectPoint';
      readonly seriesId: SeriesId;
      readonly pointId: PointId;
      readonly index: number;
      readonly x: number;
      readonly y: number | null;
      readonly additive?: boolean;
    }
  | {
      readonly type: 'zoomChange';
      readonly xRange: ChartDomainRange | null;
      readonly yRange?: ChartDomainRange | null;
      readonly cause: 'wheel' | 'keyboard' | 'toolbar' | 'brush' | 'reset';
    }
  | {
      readonly type: 'panChange';
      readonly xRange: ChartDomainRange;
      readonly yRange?: ChartDomainRange | null;
      readonly scrollOffset: number;
    }
  | {
      readonly type: 'brushChange';
      readonly selection: ChartBrushSelection | null;
    }
  | {
      readonly type: 'toggleSeries';
      readonly seriesId: SeriesId;
      readonly visible: boolean;
      readonly hiddenSeriesIds: readonly SeriesId[];
    }
  | {
      readonly type: 'retry';
    };

export interface BaseChartProps {
  readonly title: string;
  readonly summary?: string;
  readonly status?: ChartStatus;
  readonly renderer?: ChartRendererMode;
  readonly engine?: EChartsRuntime;
  readonly errorMessage?: string;
  readonly emptyMessage?: string;
  readonly loadingMessage?: string;
  readonly xLabel?: string;
  readonly yLabel?: string;
  readonly xUnit?: string;
  readonly yUnit?: string;
  readonly zoomRange?: ChartDomainRange | null;
  readonly yZoomRange?: ChartDomainRange | null;
  readonly scrollOffset?: number;
  readonly brushRange?: ChartBrushSelection | null;
  readonly hiddenSeriesIds?: readonly SeriesId[];
  readonly selectedPointIds?: readonly PointId[];
  readonly activePointId?: PointId | null;
  readonly activeSeriesId?: SeriesId | null;
  readonly enablePan?: boolean;
  readonly enableZoom?: boolean;
  readonly enableBrush?: boolean;
  readonly enableCrosshair?: boolean;
  readonly showToolbar?: boolean;
  readonly showLegend?: boolean;
  readonly defaultShowTable?: boolean;
  readonly maxRenderPoints?: number;
  readonly height?: number;
  readonly tokensHref?: string;
  readonly headerActions?: ReactNode;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly onCommand?: (command: ChartCommand) => void;
}

export interface AlignedCartesianChartProps extends BaseChartProps {
  readonly x: ReadonlyArray<number> | Float64Array;
  readonly xCategories?: readonly string[];
  readonly pointIds?: readonly PointId[];
  readonly series: readonly ChartSeries[];
}

export interface LineChartProps extends AlignedCartesianChartProps {
  readonly curve?: 'linear' | 'stepped' | 'spline';
  readonly showPoints?: 'auto' | 'always' | 'never';
}

export interface AreaChartProps extends AlignedCartesianChartProps {
  readonly stacked?: boolean;
  readonly curve?: 'linear' | 'stepped' | 'spline';
  readonly fillAlpha?: number;
}

export interface BarChartProps extends AlignedCartesianChartProps {
  readonly categories?: readonly string[];
  readonly stacked?: boolean;
}

export interface ScatterChartProps extends BaseChartProps {
  readonly series: readonly ScatterSeries[];
}

export interface HeatmapProps extends BaseChartProps {
  readonly rows: readonly string[];
  readonly columns: readonly string[];
  readonly values: ReadonlyArray<ReadonlyArray<number | null | undefined>>;
  readonly cellIds?: ReadonlyArray<ReadonlyArray<PointId>>;
  readonly valueUnit?: string;
  readonly min?: number;
  readonly max?: number;
  readonly showCellValues?: 'auto' | 'always' | 'never';
}

export interface SparklineProps {
  readonly label: string;
  readonly seriesId?: SeriesId;
  readonly values: ReadonlyArray<number | null | undefined> | Float64Array;
  readonly x?: ReadonlyArray<number> | Float64Array;
  readonly pointIds?: readonly PointId[];
  readonly unit?: string;
  readonly colorToken?: ChartSeriesTokenName;
  readonly pattern?: SeriesPattern;
  readonly variant?: 'line' | 'area' | 'bar';
  readonly renderer?: ChartRendererMode;
  readonly engine?: EChartsRuntime;
  readonly width?: number;
  readonly height?: number;
  readonly showEndpoints?: boolean;
  readonly showBaseline?: boolean;
  readonly interactive?: boolean;
  readonly activePointId?: PointId | null;
  readonly selectedPointIds?: readonly PointId[];
  readonly tokensHref?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly onCommand?: (command: ChartCommand) => void;
}

export interface ChartThemeRamp {
  readonly signature: string;
  readonly themeAttr: string;
  readonly densityAttr: string;
  readonly forcedColors: boolean;
  readonly reducedMotion: boolean;
  readonly motionFastMs: number;
  readonly editorBg: string;
  readonly editorFg: string;
  readonly mutedFg: string;
  readonly axisStroke: string;
  readonly gridStroke: string;
  readonly focusRing: string;
  readonly widgetBg: string;
  readonly widgetFg: string;
  readonly widgetBorder: string;
  readonly selectionBg: string;
  readonly selectionFg: string;
  readonly hoverBg: string;
  readonly errorFg: string;
  readonly warningFg: string;
  readonly infoFg: string;
  readonly successFg: string;
  readonly fontUi: string;
  readonly fontMono: string;
  readonly fontSizePx: number;
  readonly fontSizeSmallPx: number;
  readonly controlHeightPx: number;
  readonly actionTargetPx: number;
  readonly toolbarHeightPx: number;
  readonly seriesColors: Readonly<Record<ChartSeriesTokenName, string>>;
  readonly orderedSeriesColors: readonly string[];
}
