import type { ChartSeriesTokenName, ChartThemeRamp } from './types.js';

export const ORDERED_SERIES_TOKENS: readonly ChartSeriesTokenName[] = Object.freeze([
  'info-fg',
  'success-fg',
  'warning-fg',
  'syntax-keyword-fg',
  'syntax-string-fg',
  'error-fg',
  'syntax-comment-fg',
  'link-fg',
  'editor-fg',
]);

const SSR_LIGHT_FALLBACK: ChartThemeRamp = Object.freeze({
  signature: 'ssr-light-compact',
  themeAttr: 'light',
  densityAttr: 'compact',
  forcedColors: false,
  reducedMotion: false,
  motionFastMs: 80,
  editorBg: '#ffffff',
  editorFg: '#1f2328',
  mutedFg: '#656d76',
  axisStroke: '#8b9095',
  gridStroke: '#8b9095',
  focusRing: '#0969da',
  widgetBg: '#ffffff',
  widgetFg: '#1f2328',
  widgetBorder: '#8b9095',
  selectionBg: '#eff1f3',
  selectionFg: '#1f2328',
  hoverBg: '#f4f6f8',
  errorFg: '#cf222e',
  warningFg: '#966400',
  infoFg: '#0969da',
  successFg: '#1a7f37',
  fontUi: 'Inter, "Segoe UI", Arial, sans-serif',
  fontMono: 'SFMono-Regular, Consolas, "Liberation Mono", monospace',
  fontSizePx: 13,
  fontSizeSmallPx: 12,
  controlHeightPx: 28,
  actionTargetPx: 24,
  toolbarHeightPx: 40,
  seriesColors: Object.freeze({
    'info-fg': '#0969da',
    'success-fg': '#1a7f37',
    'warning-fg': '#966400',
    'syntax-keyword-fg': '#cf222e',
    'syntax-string-fg': '#0a3069',
    'error-fg': '#cf222e',
    'syntax-comment-fg': '#6e7781',
    'link-fg': '#0969da',
    'editor-fg': '#1f2328',
  }),
  orderedSeriesColors: Object.freeze([
    '#0969da',
    '#1a7f37',
    '#966400',
    '#cf222e',
    '#0a3069',
    '#cf222e',
    '#6e7781',
    '#0969da',
    '#1f2328',
  ]),
});

const rootRampCache = new WeakMap<Element, { sig: string; ramp: ChartThemeRamp }>();

function parseRgbTuple(raw: string): [number, number, number] | null {
  const s = raw.trim();
  if (s.startsWith('#')) {
    const h = s.slice(1);
    if (h.length === 3) {
      return [
        Number.parseInt(h[0] + h[0], 16),
        Number.parseInt(h[1] + h[1], 16),
        Number.parseInt(h[2] + h[2], 16),
      ];
    }
    if (h.length >= 6) {
      return [
        Number.parseInt(h.slice(0, 2), 16),
        Number.parseInt(h.slice(2, 4), 16),
        Number.parseInt(h.slice(4, 6), 16),
      ];
    }
  }
  const m = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatioColors(fg: string, bg: string): number {
  const f = parseRgbTuple(fg);
  const b = parseRgbTuple(bg);
  if (!f || !b) return 4.5;
  const l1 = relativeLuminance(f);
  const l2 = relativeLuminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function ensureGraphicalContrast(fg: string, bg: string, fallbackHighContrastFg: string, minRatio = 3.05): string {
  const f = parseRgbTuple(fg);
  const b = parseRgbTuple(bg);
  if (!f || !b) return fg;
  if (contrastRatioColors(fg, bg) >= minRatio) return fg;
  const target = parseRgbTuple(fallbackHighContrastFg) ?? (relativeLuminance(b) > 0.5 ? [0, 0, 0] : [255, 255, 255]);
  for (let step = 1; step <= 20; step++) {
    const t = step / 20;
    const mixed: [number, number, number] = [
      Math.round(f[0] + (target[0] - f[0]) * t),
      Math.round(f[1] + (target[1] - f[1]) * t),
      Math.round(f[2] + (target[2] - f[2]) * t),
    ];
    const hex = '#' + mixed.map((v) => v.toString(16).padStart(2, '0')).join('');
    if (contrastRatioColors(hex, bg) >= minRatio) return hex;
  }
  return fallbackHighContrastFg;
}

export function parseDurationMs(raw: string | null | undefined, fallbackMs = 80): number {
  if (!raw) return fallbackMs;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === '0' || trimmed === '0ms' || trimmed === '0s') return 0;
  if (trimmed.endsWith('ms')) {
    const n = Number.parseFloat(trimmed.slice(0, -2));
    return Number.isFinite(n) ? Math.max(0, n) : fallbackMs;
  }
  if (trimmed.endsWith('s')) {
    const n = Number.parseFloat(trimmed.slice(0, -1));
    return Number.isFinite(n) ? Math.max(0, n * 1000) : fallbackMs;
  }
  const n = Number.parseFloat(trimmed);
  return Number.isFinite(n) ? Math.max(0, n) : fallbackMs;
}

export function parsePixelPx(raw: string | null | undefined, fallbackPx: number): number {
  if (!raw) return fallbackPx;
  const n = Number.parseFloat(raw.trim());
  return Number.isFinite(n) && n > 0 ? n : fallbackPx;
}

export function findGui3Root(anchor: Element | null | undefined): Element | null {
  if (!anchor) return null;
  for (
    let node: Element | null = anchor;
    node;
    node =
      (node as HTMLElement).assignedSlot ||
      node.parentElement ||
      ((node.getRootNode?.() as ShadowRoot | undefined)?.host ?? null)
  ) {
    if (node.classList?.contains('gui3-root')) return node;
  }
  return anchor.ownerDocument?.querySelector('.gui3-root') ?? anchor;
}

/**
 * Reads semantic --gui3-* tokens (honoring mapped Code-OSS --vscode-* host values first)
 * from the mounted .gui3-root and caches the resolved ChartThemeRamp until theme attributes or styles mutate.
 */
export function readChartThemeRamp(anchor?: Element | null): ChartThemeRamp {
  if (!anchor || typeof globalThis.window === 'undefined') {
    return SSR_LIGHT_FALLBACK;
  }
  const doc = anchor.ownerDocument;
  const view = doc?.defaultView;
  if (!view) return SSR_LIGHT_FALLBACK;

  const root = findGui3Root(anchor) ?? anchor;
  const cs = view.getComputedStyle(root);
  const read = (token: string, fallback: string): string => {
    const val = cs.getPropertyValue(`--gui3-${token}`).trim();
    return val || fallback;
  };

  const forcedColors = Boolean(view.matchMedia?.('(forced-colors: active)')?.matches);
  const prefersReduced = Boolean(view.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const motionFastMs = parseDurationMs(cs.getPropertyValue('--gui3-motion-fast'), 80);
  const reducedMotion = prefersReduced || motionFastMs <= 0;

  const resolvedFg = cs.color || read('editor-fg', SSR_LIGHT_FALLBACK.editorFg);
  const resolvedBg =
    cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent'
      ? cs.backgroundColor
      : read('editor-bg', SSR_LIGHT_FALLBACK.editorBg);

  const editorBg = forcedColors ? resolvedBg : read('editor-bg', SSR_LIGHT_FALLBACK.editorBg);
  const editorFg = forcedColors ? resolvedFg : read('editor-fg', SSR_LIGHT_FALLBACK.editorFg);
  const mutedFg = forcedColors ? resolvedFg : read('muted-fg', SSR_LIGHT_FALLBACK.mutedFg);

  const rawAxis = forcedColors ? resolvedFg : read('input-border', SSR_LIGHT_FALLBACK.axisStroke);
  const axisStroke = ensureGraphicalContrast(rawAxis, editorBg, editorFg, 3.05);
  const gridStroke = axisStroke;
  const focusRing = ensureGraphicalContrast(read('focus-ring', SSR_LIGHT_FALLBACK.focusRing), editorBg, editorFg, 3.05);
  const widgetBg = forcedColors ? resolvedBg : read('widget-bg', SSR_LIGHT_FALLBACK.widgetBg);
  const widgetFg = forcedColors ? resolvedFg : read('widget-fg', SSR_LIGHT_FALLBACK.widgetFg);
  const widgetBorder = ensureGraphicalContrast(
    forcedColors ? resolvedFg : read('input-border', SSR_LIGHT_FALLBACK.widgetBorder),
    widgetBg,
    widgetFg,
    3.05
  );
  const selectionBg = read('selection-bg', SSR_LIGHT_FALLBACK.selectionBg);
  const selectionFg = read('selection-fg', SSR_LIGHT_FALLBACK.selectionFg);
  const hoverBg = forcedColors ? resolvedBg : read('hover-bg', SSR_LIGHT_FALLBACK.hoverBg);
  const errorFg = ensureGraphicalContrast(
    forcedColors ? resolvedFg : read('error-fg', SSR_LIGHT_FALLBACK.errorFg),
    editorBg,
    editorFg,
    3.05
  );
  const warningFg = ensureGraphicalContrast(
    forcedColors ? resolvedFg : read('warning-fg', SSR_LIGHT_FALLBACK.warningFg),
    editorBg,
    editorFg,
    3.05
  );
  const infoFg = ensureGraphicalContrast(
    forcedColors ? resolvedFg : read('info-fg', SSR_LIGHT_FALLBACK.infoFg),
    editorBg,
    editorFg,
    3.05
  );
  const successFg = ensureGraphicalContrast(
    forcedColors ? resolvedFg : read('success-fg', SSR_LIGHT_FALLBACK.successFg),
    editorBg,
    editorFg,
    3.05
  );

  const seriesColors: Record<ChartSeriesTokenName, string> = {
    'info-fg': infoFg,
    'success-fg': successFg,
    'warning-fg': warningFg,
    'syntax-keyword-fg': ensureGraphicalContrast(
      forcedColors ? resolvedFg : read('syntax-keyword-fg', SSR_LIGHT_FALLBACK.seriesColors['syntax-keyword-fg']),
      editorBg,
      editorFg,
      3.05
    ),
    'syntax-string-fg': ensureGraphicalContrast(
      forcedColors ? resolvedFg : read('syntax-string-fg', SSR_LIGHT_FALLBACK.seriesColors['syntax-string-fg']),
      editorBg,
      editorFg,
      3.05
    ),
    'error-fg': errorFg,
    'syntax-comment-fg': ensureGraphicalContrast(
      forcedColors ? resolvedFg : read('syntax-comment-fg', SSR_LIGHT_FALLBACK.seriesColors['syntax-comment-fg']),
      editorBg,
      editorFg,
      3.05
    ),
    'link-fg': ensureGraphicalContrast(
      forcedColors ? resolvedFg : read('link-fg', SSR_LIGHT_FALLBACK.seriesColors['link-fg']),
      editorBg,
      editorFg,
      3.05
    ),
    'editor-fg': ensureGraphicalContrast(editorFg, editorBg, editorFg, 3.05),
  };

  const orderedSeriesColors = ORDERED_SERIES_TOKENS.map((k) => seriesColors[k]);
  const fontUi = read('font-ui', SSR_LIGHT_FALLBACK.fontUi);
  const fontMono = read('font-mono', SSR_LIGHT_FALLBACK.fontMono);
  const fontSizePx = parsePixelPx(cs.getPropertyValue('--gui3-font-size'), 13);
  const fontSizeSmallPx = parsePixelPx(cs.getPropertyValue('--gui3-font-size-small'), 12);
  const controlHeightPx = parsePixelPx(cs.getPropertyValue('--gui3-control-height'), 28);
  const actionTargetPx = parsePixelPx(cs.getPropertyValue('--gui3-action-target-size'), 24);
  const toolbarHeightPx = parsePixelPx(cs.getPropertyValue('--gui3-toolbar-height'), 40);

  const themeAttr = root.getAttribute('data-gui3-theme') || 'light';
  const densityAttr = root.getAttribute('data-gui3-density') || 'compact';

  const signature = [
    themeAttr,
    densityAttr,
    forcedColors ? 'fc1' : 'fc0',
    reducedMotion ? 'rm1' : 'rm0',
    editorBg,
    editorFg,
    mutedFg,
    axisStroke,
    focusRing,
    ...orderedSeriesColors,
    fontSizePx,
    controlHeightPx,
    toolbarHeightPx,
  ].join('|');

  const cached = rootRampCache.get(root);
  if (cached && cached.sig === signature) {
    return cached.ramp;
  }

  const ramp: ChartThemeRamp = Object.freeze({
    signature,
    themeAttr,
    densityAttr,
    forcedColors,
    reducedMotion,
    motionFastMs,
    editorBg,
    editorFg,
    mutedFg,
    axisStroke,
    gridStroke,
    focusRing,
    widgetBg,
    widgetFg,
    widgetBorder,
    selectionBg,
    selectionFg,
    hoverBg,
    errorFg,
    warningFg,
    infoFg,
    successFg,
    fontUi,
    fontMono,
    fontSizePx,
    fontSizeSmallPx,
    controlHeightPx,
    actionTargetPx,
    toolbarHeightPx,
    seriesColors: Object.freeze(seriesColors),
    orderedSeriesColors: Object.freeze(orderedSeriesColors),
  });

  rootRampCache.set(root, { sig: signature, ramp });
  return ramp;
}

export function observeChartTheme(
  anchor: Element,
  onThemeChange: (ramp: ChartThemeRamp) => void
): () => void {
  const doc = anchor.ownerDocument;
  const view = doc?.defaultView;
  if (!view) return () => {};

  let lastSig = readChartThemeRamp(anchor).signature;
  const check = () => {
    const next = readChartThemeRamp(anchor);
    if (next.signature !== lastSig) {
      lastSig = next.signature;
      onThemeChange(next);
    }
  };

  const observer = new view.MutationObserver(check);
  const watchAttrs = [
    'data-gui3-theme',
    'data-gui3-density',
    'data-gui3-chrome',
    'data-gui3-tabs',
    'class',
    'style',
  ];

  const targets = new Set<Element>();
  for (
    let node: Element | null = anchor;
    node;
    node =
      (node as HTMLElement).assignedSlot ||
      node.parentElement ||
      ((node.getRootNode?.() as ShadowRoot | undefined)?.host ?? null)
  ) {
    targets.add(node);
  }
  if (doc.documentElement) targets.add(doc.documentElement);
  if (doc.body) targets.add(doc.body);

  for (const t of targets) {
    observer.observe(t, { attributes: true, attributeFilter: watchAttrs });
  }

  const mqMotion = view.matchMedia?.('(prefers-reduced-motion: reduce)');
  const mqForced = view.matchMedia?.('(forced-colors: active)');
  mqMotion?.addEventListener?.('change', check);
  mqForced?.addEventListener?.('change', check);

  return () => {
    observer.disconnect();
    mqMotion?.removeEventListener?.('change', check);
    mqForced?.removeEventListener?.('change', check);
  };
}
