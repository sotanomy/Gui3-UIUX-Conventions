import type {
  ChartSeries,
  PointId,
  ScatterSeries,
  SeriesId,
} from '@gui3/charts';

export interface DecisionOption {
  readonly id: 'trend' | 'comparison' | 'magnitude' | 'correlation' | 'matrix' | 'sparkline';
  readonly question: string;
  readonly promptDetail: string;
  readonly componentName: 'LineChart' | 'BarChart' | 'AreaChart' | 'ScatterChart' | 'Heatmap' | 'Sparkline';
  readonly whenToUse: string;
  readonly avoidWhen: string;
}

export const DECISION_OPTIONS: readonly DecisionOption[] = [
  {
    id: 'trend',
    question: 'Trend over time or sample order',
    promptDetail: 'Inspect continuous voltage, clock, or latency traces up to 50,000+ samples.',
    componentName: 'LineChart',
    whenToUse: 'Continuous ordered domain where slope, transients, and missing-sample breaks matter.',
    avoidWhen: 'Unordered discrete categories (use BarChart) or 2D density grids (use Heatmap).',
  },
  {
    id: 'comparison',
    question: 'Category comparison',
    promptDetail: 'Compare discrete subsystems, IRQ banks, or firmware builds side by side.',
    componentName: 'BarChart',
    whenToUse: 'Discrete named categories compared against a zero baseline.',
    avoidWhen: 'High-frequency continuous time series (use LineChart).',
  },
  {
    id: 'magnitude',
    question: 'Accumulated magnitude',
    promptDetail: 'Track stacked DMA throughput or cumulative memory budget across channels.',
    componentName: 'AreaChart',
    whenToUse: 'Part-to-whole stacked totals or cumulative resource consumption over time.',
    avoidWhen: 'Non-additive ratios where filled areas obscure crossings (use LineChart).',
  },
  {
    id: 'correlation',
    question: 'Two-variable correlation',
    promptDetail: 'Examine clusters and outliers between package power and junction temperature.',
    componentName: 'ScatterChart',
    whenToUse: 'Paired (X, Y) measurements across operating regimes without sequential ordering.',
    avoidWhen: 'Uniformly sampled time-domain waveforms (use LineChart).',
  },
  {
    id: 'matrix',
    question: 'Matrix intensity',
    promptDetail: 'Locate hotspots and missing readings across cores × C-states or register banks.',
    componentName: 'Heatmap',
    whenToUse: 'Two categorical axes (rows × columns) with scalar intensity and missing-cell cues.',
    avoidWhen: 'Precise slope comparison of 2–4 series (use LineChart or BarChart).',
  },
  {
    id: 'sparkline',
    question: 'Inline trend in a compact host cell',
    promptDetail: 'Embed a 22px micro-chart inside a 32px table row or inspector summary.',
    componentName: 'Sparkline',
    whenToUse: 'High-density host cells needing immediate directional context linked by stable IDs.',
    avoidWhen: 'Standalone analytical views needing multi-axis zoom and brush (use LineChart).',
  },
];

// Deterministic PRNG so 50k telemetry traces are 100% reproducible across test runs
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Telemetry50kDataset {
  readonly x: Float64Array;
  readonly pointIds: readonly PointId[];
  readonly series: readonly ChartSeries[];
}

let cached50k: Telemetry50kDataset | null = null;

export function getTelemetry50k(): Telemetry50kDataset {
  if (cached50k) return cached50k;
  const N = 50_000;
  const rand = mulberry32(0x67756933);
  const x = new Float64Array(N);
  const pointIds = new Array<PointId>(N);
  const vcore = new Array<number | null>(N);
  const vsoc = new Array<number | null>(N);
  const vddq = new Array<number | null>(N);

  for (let i = 0; i < N; i++) {
    const tMs = i * 0.2;
    x[i] = tMs;
    pointIds[i] = `tel-${i}`;

    // Inject deterministic missing telemetry window [12400..12418] and exact 0.00 calibration pulse at 25000
    if (i >= 12400 && i <= 12418) {
      vcore[i] = null;
      vsoc[i] = i % 2 === 0 ? null : 0.88;
      vddq[i] = 1.1;
      continue;
    }
    if (i === 25000) {
      vcore[i] = 0;
      vsoc[i] = 0;
      vddq[i] = 0;
      continue;
    }

    const burst = i > 31200 && i < 31650 ? 0.16 * Math.sin((i - 31200) * 0.09) : 0;
    vcore[i] = Number((0.92 + 0.07 * Math.sin(i * 0.0045) + burst + (rand() - 0.5) * 0.014).toFixed(4));
    vsoc[i] = Number((0.84 + 0.04 * Math.cos(i * 0.0031) + (rand() - 0.5) * 0.01).toFixed(4));
    vddq[i] = Number((1.12 + 0.03 * Math.sin(i * 0.0019 + 0.8) + (rand() - 0.5) * 0.008).toFixed(4));
  }

  cached50k = {
    x,
    pointIds,
    series: [
      { id: 'vcore', label: 'VDD_CORE', values: vcore, unit: 'V', colorToken: 'info-fg', pattern: 'solid', marker: 'circle' },
      { id: 'vsoc', label: 'VDD_SOC', values: vsoc, unit: 'V', colorToken: 'success-fg', pattern: 'dashed', marker: 'square' },
      { id: 'vddq', label: 'VDDQ_MEM', values: vddq, unit: 'V', colorToken: 'warning-fg', pattern: 'dotted', marker: 'diamond' },
    ],
  };
  return cached50k;
}

export const SPARSE_X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;
export const SPARSE_IDS: readonly PointId[] = SPARSE_X.map((i) => `win-${i}`);
export const SPARSE_SERIES: readonly ChartSeries[] = [
  {
    id: 'sensor-a',
    label: 'PLL Lock Margin',
    unit: 'ps',
    colorToken: 'info-fg',
    pattern: 'solid',
    marker: 'circle',
    // Explicitly contrasts numeric 0 (index 3) against null missing samples (indices 5, 6, 9) and isolated sample (index 8)
    values: [14.2, 12.8, 6.4, 0, 4.1, null, null, 9.6, null, 11.3, null, 15.0],
  },
  {
    id: 'sensor-b',
    label: 'Deskew Residual',
    unit: 'ps',
    colorToken: 'syntax-keyword-fg',
    pattern: 'dashed',
    marker: 'triangle-up',
    values: [8.5, null, 5.2, 0, 3.8, 4.9, null, 6.1, 7.4, null, 9.2, 10.1],
  },
];

export const BAR_CATEGORIES = ['Bank 0', 'Bank 1', 'Bank 2 (Idle=0)', 'Bank 3 (Offline=null)', 'Bank 4', 'Bank 5'] as const;
export const BAR_X = [0, 1, 2, 3, 4, 5] as const;
export const BAR_IDS: readonly PointId[] = ['bank-0', 'bank-1', 'bank-2', 'bank-3', 'bank-4', 'bank-5'];
export const BAR_SERIES: readonly ChartSeries[] = [
  {
    id: 'irq-p50',
    label: 'p50 Dispatch',
    unit: 'us',
    colorToken: 'info-fg',
    pattern: 'solid',
    marker: 'circle',
    values: [1.85, 2.4, 0, null, 1.95, 2.15],
  },
  {
    id: 'irq-p99',
    label: 'p99 Dispatch',
    unit: 'us',
    colorToken: 'warning-fg',
    pattern: 'dashed',
    marker: 'square',
    values: [4.2, 5.6, 0, null, 4.75, 5.1],
  },
];

export const AREA_X = Array.from({ length: 24 }, (_, i) => i * 5);
export const AREA_IDS: readonly PointId[] = AREA_X.map((_, i) => `frame-${i}`);
export const AREA_SERIES: readonly ChartSeries[] = [
  {
    id: 'dma-compute',
    label: 'Compute Ring',
    unit: 'GB/s',
    colorToken: 'info-fg',
    pattern: 'solid',
    marker: 'circle',
    values: AREA_X.map((_, i) => (i === 14 ? null : Number((18 + 6 * Math.sin(i * 0.35)).toFixed(2)))),
  },
  {
    id: 'dma-pcie',
    label: 'PCIe Ingress',
    unit: 'GB/s',
    colorToken: 'success-fg',
    pattern: 'dashed',
    marker: 'square',
    values: AREA_X.map((_, i) => (i === 14 ? null : Number((9 + 3.5 * Math.cos(i * 0.28)).toFixed(2)))),
  },
  {
    id: 'dma-trace',
    label: 'Trace Sink',
    unit: 'GB/s',
    colorToken: 'warning-fg',
    pattern: 'dotted',
    marker: 'diamond',
    values: AREA_X.map((_, i) => (i === 8 ? 0 : i === 14 ? null : Number((3.2 + 1.1 * Math.sin(i * 0.5)).toFixed(2)))),
  },
];

export const SCATTER_SERIES: readonly ScatterSeries[] = [
  {
    id: 'nominal-regime',
    label: 'Nominal DVFS',
    unit: 'C',
    colorToken: 'info-fg',
    marker: 'circle',
    points: Array.from({ length: 28 }, (_, i) => ({
      id: `nom-${i}`,
      x: Number((18 + i * 1.4).toFixed(1)),
      y: Number((44 + i * 0.95 + Math.sin(i) * 2.1).toFixed(1)),
      label: `Nominal #${i}`,
    })),
  },
  {
    id: 'turbo-regime',
    label: 'Turbo Boost',
    unit: 'C',
    colorToken: 'warning-fg',
    marker: 'triangle-up',
    points: Array.from({ length: 22 }, (_, i) => ({
      id: `trb-${i}`,
      x: Number((48 + i * 1.6).toFixed(1)),
      y: Number((68 + i * 1.15 + Math.cos(i * 1.3) * 2.6).toFixed(1)),
      label: `Turbo #${i}`,
    })),
  },
  {
    id: 'throttle-regime',
    label: 'Thermal Clamp',
    unit: 'C',
    colorToken: 'error-fg',
    marker: 'diamond',
    points: Array.from({ length: 12 }, (_, i) => ({
      id: `thr-${i}`,
      x: Number((76 + i * 1.2).toFixed(1)),
      y: Number((91 + Math.sin(i * 0.8) * 1.8).toFixed(1)),
      label: `Clamp #${i}`,
    })),
  },
];

export const HEATMAP_ROWS = ['Core 0', 'Core 1', 'Core 2', 'Core 3', 'UNCORE', 'DMA_ENG'] as const;
export const HEATMAP_COLS = ['C0 Active', 'C1 Halt', 'C3 ClockGate', 'C6 Deep', 'DVFS Stall', 'Bus Retry'] as const;
export const HEATMAP_VALUES: ReadonlyArray<ReadonlyArray<number | null>> = [
  [84.5, 9.2, 4.1, 2.2, 0.8, 0],
  [76.0, 12.4, 7.8, 3.8, 1.4, 0.2],
  [61.2, 18.0, 14.5, 6.3, null, 0.5],
  [28.4, 24.1, 29.0, 18.5, 0.4, 0],
  [91.8, 5.0, 3.2, null, 4.6, 1.9],
  [49.5, 15.2, 21.3, 14.0, 2.1, null],
];
export const HEATMAP_CELL_IDS: ReadonlyArray<ReadonlyArray<PointId>> = HEATMAP_ROWS.map((r, ri) =>
  HEATMAP_COLS.map((c, ci) => `cell-${ri}-${ci}-${r.toLowerCase().replace(/\s+/g, '')}-${c.split(' ')[0].toLowerCase()}`)
);

export interface HostRailRow {
  readonly seriesId: SeriesId;
  readonly rail: string;
  readonly subsystem: string;
  readonly nominalV: number;
  readonly rippleMv: readonly (number | null)[];
  readonly pointIds: readonly PointId[];
  readonly colorToken: 'info-fg' | 'success-fg' | 'warning-fg' | 'error-fg';
  readonly pattern: 'solid' | 'dashed' | 'dotted' | 'dash-dot';
}

export const HOST_SPARKLINE_X = Array.from({ length: 20 }, (_, i) => i * 10);
export const HOST_SPARKLINE_POINT_IDS: readonly PointId[] = HOST_SPARKLINE_X.map((_, i) => i);

export const HOST_RAIL_ROWS: readonly HostRailRow[] = [
  {
    seriesId: 0,
    rail: 'SYS_CONTROL · VDD_CORE',
    subsystem: 'Row ID 0 · Compute Cluster',
    nominalV: 0.92,
    colorToken: 'info-fg',
    pattern: 'solid',
    pointIds: HOST_SPARKLINE_POINT_IDS,
    rippleMv: [4.2, 4.8, 5.1, 6.9, 8.4, 7.2, 5.0, 0, 4.4, 4.9, 6.1, 9.8, 11.2, 8.0, 5.6, 4.7, 4.3, 4.9, 5.2, 4.6],
  },
  {
    seriesId: 'rail-vsoc',
    rail: 'VDD_SOC',
    subsystem: 'NoC Fabric',
    nominalV: 0.84,
    colorToken: 'success-fg',
    pattern: 'dashed',
    pointIds: HOST_SPARKLINE_POINT_IDS,
    rippleMv: [3.1, 3.4, 3.0, 2.8, null, null, 3.6, 3.9, 4.2, 3.7, 3.3, 3.8, 4.5, 4.1, 3.5, 3.2, 0, 3.4, 3.6, 3.3],
  },
  {
    seriesId: 'rail-vddq',
    rail: 'VDDQ_HBM',
    subsystem: 'Memory PHY',
    nominalV: 1.12,
    colorToken: 'warning-fg',
    pattern: 'dotted',
    pointIds: HOST_SPARKLINE_POINT_IDS,
    rippleMv: [6.0, 6.4, 7.1, 7.8, 8.2, 7.9, 6.8, 6.2, 5.9, 6.5, 7.4, 8.9, 9.4, 10.1, 8.7, 7.3, 6.8, 6.4, 6.9, 6.5],
  },
  {
    seriesId: 'rail-pll',
    rail: 'AVDD_PLL',
    subsystem: 'SerDes Reference',
    nominalV: 1.8,
    colorToken: 'error-fg',
    pattern: 'dash-dot',
    pointIds: HOST_SPARKLINE_POINT_IDS,
    rippleMv: [1.4, 1.5, 1.3, 1.6, 1.8, 1.5, 1.2, 1.4, null, 1.7, 2.9, 3.4, 2.6, 1.8, 1.5, 1.4, 1.3, 1.5, 1.4, 1.2],
  },
];
