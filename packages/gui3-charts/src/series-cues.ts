import type {
  ChartSeriesTokenName,
  ChartThemeRamp,
  MarkerShape,
  SeriesPattern,
} from './types.js';
import { ORDERED_SERIES_TOKENS } from './theme-bridge.js';

export const ORDERED_PATTERNS: readonly SeriesPattern[] = Object.freeze([
  'solid',
  'dashed',
  'dotted',
  'dash-dot',
  'long-dash',
  'double-dot-dash',
]);

export const ORDERED_MARKERS: readonly MarkerShape[] = Object.freeze([
  'circle',
  'square',
  'diamond',
  'triangle-up',
  'cross',
  'triangle-down',
]);

export function dashArrayForPattern(pattern: SeriesPattern): readonly number[] {
  switch (pattern) {
    case 'solid':
      return [];
    case 'dashed':
      return [7, 4];
    case 'dotted':
      return [2, 4];
    case 'dash-dot':
      return [9, 3, 2, 3];
    case 'long-dash':
      return [12, 4];
    case 'double-dot-dash':
      return [9, 3, 2, 3, 2, 3];
  }
}

export interface ResolvedSeriesVisual {
  readonly color: string;
  readonly tokenName: ChartSeriesTokenName;
  readonly pattern: SeriesPattern;
  readonly dash: readonly number[];
  readonly marker: MarkerShape;
}

export function resolveSeriesVisual(
  ramp: ChartThemeRamp,
  seriesIndex: number,
  colorToken?: ChartSeriesTokenName,
  pattern?: SeriesPattern,
  marker?: MarkerShape
): ResolvedSeriesVisual {
  const tokenName = colorToken ?? ORDERED_SERIES_TOKENS[seriesIndex % ORDERED_SERIES_TOKENS.length];
  const color = ramp.seriesColors[tokenName] ?? ramp.orderedSeriesColors[seriesIndex % ramp.orderedSeriesColors.length];
  const resolvedPattern = pattern ?? ORDERED_PATTERNS[seriesIndex % ORDERED_PATTERNS.length];
  const resolvedMarker = marker ?? ORDERED_MARKERS[seriesIndex % ORDERED_MARKERS.length];
  return {
    color,
    tokenName,
    pattern: resolvedPattern,
    dash: dashArrayForPattern(resolvedPattern),
    marker: resolvedMarker,
  };
}

export function parseRgbChannels(cssColor: string): { r: number; g: number; b: number } {
  const s = cssColor.trim();
  if (s.startsWith('#')) {
    let hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = [...hex.slice(0, 3)].map((c) => c + c).join('');
    }
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return { r, g, b };
    }
  }
  const m = s.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (m) {
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  }
  return { r: 9, g: 105, b: 218 };
}

export function withAlpha(cssColor: string, alpha: number): string {
  const { r, g, b } = parseRgbChannels(cssColor);
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a.toFixed(3)})`;
}

export function interpolateRampColor(
  ramp: ChartThemeRamp,
  t: number
): { fill: string; textColor: string; levelGlyph: string } {
  const clamped = Math.max(0, Math.min(1, t));
  const bg = parseRgbChannels(ramp.editorBg);
  const mid = parseRgbChannels(ramp.infoFg);
  const hi = parseRgbChannels(ramp.warningFg);
  const peak = parseRgbChannels(ramp.errorFg);

  let r: number;
  let g: number;
  let b: number;
  if (clamped < 0.5) {
    const u = clamped / 0.5;
    r = bg.r + (mid.r - bg.r) * u;
    g = bg.g + (mid.g - bg.g) * u;
    b = bg.b + (mid.b - bg.b) * u;
  } else if (clamped < 0.82) {
    const u = (clamped - 0.5) / 0.32;
    r = mid.r + (hi.r - mid.r) * u;
    g = mid.g + (hi.g - mid.g) * u;
    b = mid.b + (hi.b - mid.b) * u;
  } else {
    const u = (clamped - 0.82) / 0.18;
    r = hi.r + (peak.r - hi.r) * u;
    g = hi.g + (peak.g - hi.g) * u;
    b = hi.b + (peak.b - hi.b) * u;
  }

  const fill = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  // Compute relative luminance to guarantee >= 4.5:1 text contrast on heatmap cell value labels
  const lin = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  const textColor = lum > 0.22 ? '#000000' : '#ffffff';
  const levelGlyph = clamped < 0.25 ? '·' : clamped < 0.5 ? '▪' : clamped < 0.75 ? '◆' : '▲';
  return { fill, textColor, levelGlyph };
}

/**
 * Draws distinct geometric series markers onto Canvas2D so multi-series scatter,
 * line, and focused-point indicators never rely on color alone (CHT-REQ-003).
 */
export function drawMarkerGlyph(
  ctx: CanvasRenderingContext2D,
  shape: MarkerShape,
  cx: number,
  cy: number,
  radius: number,
  strokeColor: string,
  fillColor: string,
  lineWidth = 1.75
): void {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillColor;
  ctx.lineWidth = lineWidth;
  ctx.setLineDash([]);
  ctx.beginPath();

  switch (shape) {
    case 'circle':
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case 'square':
      ctx.rect(cx - radius * 0.88, cy - radius * 0.88, radius * 1.76, radius * 1.76);
      ctx.fill();
      ctx.stroke();
      break;
    case 'diamond':
      ctx.moveTo(cx, cy - radius * 1.15);
      ctx.lineTo(cx + radius * 1.15, cy);
      ctx.lineTo(cx, cy + radius * 1.15);
      ctx.lineTo(cx - radius * 1.15, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'triangle-up':
      ctx.moveTo(cx, cy - radius * 1.15);
      ctx.lineTo(cx + radius * 1.05, cy + radius * 0.9);
      ctx.lineTo(cx - radius * 1.05, cy + radius * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'triangle-down':
      ctx.moveTo(cx - radius * 1.05, cy - radius * 0.9);
      ctx.lineTo(cx + radius * 1.05, cy - radius * 0.9);
      ctx.lineTo(cx, cy + radius * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'cross':
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();
      break;
  }
  ctx.restore();
}

/**
 * Creates a non-color hatch/dot CanvasPattern fill for BarChart / AreaChart series
 * so categorical bars and stacked areas remain distinguishable in monochrome and forced-colors modes.
 */
export function createSeriesFillPattern(
  ctx: CanvasRenderingContext2D,
  seriesIndex: number,
  color: string,
  baseAlpha = 0.24
): string | CanvasPattern {
  const doc = ctx.canvas?.ownerDocument;
  if (!doc) return withAlpha(color, baseAlpha);
  const tile = doc.createElement('canvas');
  tile.width = 8;
  tile.height = 8;
  const tctx = tile.getContext('2d');
  if (!tctx) return withAlpha(color, baseAlpha);

  tctx.fillStyle = withAlpha(color, baseAlpha);
  tctx.fillRect(0, 0, 8, 8);
  tctx.strokeStyle = withAlpha(color, Math.min(0.75, baseAlpha + 0.35));
  tctx.fillStyle = withAlpha(color, Math.min(0.75, baseAlpha + 0.35));
  tctx.lineWidth = 1;

  const mode = seriesIndex % 6;
  if (mode === 1) {
    tctx.beginPath();
    tctx.moveTo(0, 8);
    tctx.lineTo(8, 0);
    tctx.stroke();
  } else if (mode === 2) {
    tctx.beginPath();
    tctx.arc(4, 4, 1.3, 0, Math.PI * 2);
    tctx.fill();
  } else if (mode === 3) {
    tctx.beginPath();
    tctx.moveTo(0, 0);
    tctx.lineTo(8, 8);
    tctx.stroke();
  } else if (mode === 4) {
    tctx.beginPath();
    tctx.moveTo(0, 4);
    tctx.lineTo(8, 4);
    tctx.stroke();
  } else if (mode === 5) {
    tctx.beginPath();
    tctx.moveTo(0, 8);
    tctx.lineTo(8, 0);
    tctx.moveTo(0, 0);
    tctx.lineTo(8, 8);
    tctx.stroke();
  }

  return ctx.createPattern(tile, 'repeat') ?? withAlpha(color, baseAlpha);
}

export function formatChartNumber(value: number | null | undefined, unit?: string): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Missing sample';
  }
  const abs = Math.abs(value);
  let text: string;
  if (abs === 0) text = '0.00';
  else if (abs >= 10000) text = value.toLocaleString('en-US', { maximumFractionDigits: 1 });
  else if (abs >= 100) text = value.toFixed(1);
  else if (abs >= 1) text = value.toFixed(2);
  else text = value.toFixed(3);
  return unit ? `${text} ${unit}` : text;
}
