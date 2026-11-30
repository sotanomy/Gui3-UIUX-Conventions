export const TEXT_CONTRAST_MIN = 4.5;
export const NON_TEXT_CONTRAST_MIN = 3.0;
export const PALETTE_MODES = ['light', 'dark', 'hcDark', 'hcLight'] as const;
export type PaletteMode = (typeof PALETTE_MODES)[number];
export type ContrastStatus = 'pass' | 'watch' | 'fail' | 'unscored';

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface TokenRegistryEntry {
  name: string;
  fallback?: string;
  modes?: Partial<Record<PaletteMode, string>>;
}

export interface TokenContrastPairSpec {
  foreground: string;
  background: string;
  usage: string;
  minimum?: number;
}

export interface TokensRegistryInput {
  contrastPolicy?: { minimum?: number };
  tokens: readonly TokenRegistryEntry[];
  textPairs: readonly TokenContrastPairSpec[];
  indicatorPairs: readonly TokenContrastPairSpec[];
}

export interface RenderedContrastInput {
  id: string;
  kind: 'text' | 'indicator';
  foreground: string;
  background: string;
  disabled?: boolean;
  theme?: string;
}

export function parseCssColor(value: string | null | undefined): RgbaColor | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) {
    let hex = trimmed.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = [...hex].map((ch) => ch + ch).join('');
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }
  const rgbMatch = trimmed.match(/^rgba?\(([^)]+)\)$/i);
  if (rgbMatch) {
    const nums = rgbMatch[1].match(/[\d.]+/g)?.map(Number);
    if (!nums || nums.length < 3) return null;
    return {
      r: nums[0],
      g: nums[1],
      b: nums[2],
      a: nums.length >= 4 ? nums[3] : 1
    };
  }
  return null;
}

export function compositeOver(fg: RgbaColor | null, bg: RgbaColor | null): RgbaColor | null {
  if (!fg || !bg || bg.a < 1) return null;
  if (fg.a >= 1) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
  const a = Math.max(0, Math.min(1, fg.a));
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1
  };
}

export function relativeLuminance(color: string | RgbaColor | null | undefined): number | null {
  if (!color) return null;
  const c = typeof color === 'string' ? parseCssColor(color) : color;
  if (!c || c.a < 1) return null;
  const linear = [c.r, c.g, c.b].map((channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(
  foreground: string | RgbaColor | null | undefined,
  background: string | RgbaColor | null | undefined
): number | null {
  if (!foreground || !background) return null;
  const bg = typeof background === 'string' ? parseCssColor(background) : background;
  const fgRaw = typeof foreground === 'string' ? parseCssColor(foreground) : foreground;
  if (!fgRaw || !bg || bg.a < 1) return null;
  const fg = fgRaw.a < 1 ? compositeOver(fgRaw, bg) : fgRaw;
  const lumA = relativeLuminance(fg);
  const lumB = relativeLuminance(bg);
  if (lumA === null || lumB === null) return null;
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

export function classifyContrast(ratio: number | null, minimum: number = TEXT_CONTRAST_MIN): ContrastStatus {
  if (ratio === null || !Number.isFinite(ratio)) return 'unscored';
  if (ratio < minimum) return 'fail';
  if (minimum === TEXT_CONTRAST_MIN && ratio < 5.0) return 'watch';
  return 'pass';
}

function resolvePaletteToken(tokenEntry: TokenRegistryEntry | undefined, mode: PaletteMode): string | null {
  if (!tokenEntry) return null;
  if (mode === 'light') return tokenEntry.fallback ?? null;
  return tokenEntry.modes?.[mode] ?? tokenEntry.fallback ?? null;
}

export function evaluateRegistryContrast(tokensRegistry: TokensRegistryInput) {
  if (!tokensRegistry?.tokens || !tokensRegistry?.textPairs || !tokensRegistry?.indicatorPairs) {
    throw new TypeError('tokensRegistry must contain tokens, textPairs, and indicatorPairs');
  }
  const byName = new Map<string, TokenRegistryEntry>(tokensRegistry.tokens.map((t) => [t.name, t]));
  const textMin = tokensRegistry.contrastPolicy?.minimum ?? TEXT_CONTRAST_MIN;
  const evaluations: Array<{
    kind: 'text' | 'indicator';
    palette: PaletteMode;
    foreground: string;
    background: string;
    fgValue: string | null;
    bgValue: string | null;
    minimum: number;
    ratio: number | null;
    status: ContrastStatus;
    usage: string;
  }> = [];
  const violations: typeof evaluations = [];
  let minTextRatio = Infinity;
  let minIndicatorRatio = Infinity;

  const allSpecs: Array<TokenContrastPairSpec & { kind: 'text' | 'indicator'; minimum: number }> = [
    ...tokensRegistry.textPairs.map((p) => ({ ...p, kind: 'text' as const, minimum: p.minimum ?? textMin })),
    ...tokensRegistry.indicatorPairs.map((p) => ({ ...p, kind: 'indicator' as const, minimum: p.minimum ?? NON_TEXT_CONTRAST_MIN }))
  ];

  for (const spec of allSpecs) {
    for (const palette of PALETTE_MODES) {
      const fgHex = resolvePaletteToken(byName.get(spec.foreground), palette);
      const bgHex = resolvePaletteToken(byName.get(spec.background), palette);
      const ratio = contrastRatio(fgHex, bgHex);
      const status = classifyContrast(ratio, spec.minimum);
      if (ratio !== null) {
        if (spec.kind === 'text' && ratio < minTextRatio) minTextRatio = ratio;
        if (spec.kind === 'indicator' && ratio < minIndicatorRatio) minIndicatorRatio = ratio;
      }
      const record = {
        kind: spec.kind,
        palette,
        foreground: spec.foreground,
        background: spec.background,
        fgValue: fgHex,
        bgValue: bgHex,
        minimum: spec.minimum,
        ratio: ratio === null ? null : Number(ratio.toFixed(4)),
        status,
        usage: spec.usage
      };
      evaluations.push(record);
      if (status === 'fail' || status === 'unscored') {
        violations.push(record);
      }
    }
  }

  const disabledReadings: Record<string, {
    fgValue: string | null;
    bgValue: string | null;
    ratio: number | null;
    meetsWaveTarget45: boolean;
    wcag22AaInactiveExempt: boolean;
  }> = {};
  for (const palette of PALETTE_MODES) {
    const fgHex = resolvePaletteToken(byName.get('disabled-fg'), palette);
    const bgHex = resolvePaletteToken(byName.get('editor-bg'), palette);
    const ratio = contrastRatio(fgHex, bgHex);
    disabledReadings[palette] = {
      fgValue: fgHex,
      bgValue: bgHex,
      ratio: ratio === null ? null : Number(ratio.toFixed(2)),
      meetsWaveTarget45: ratio !== null && ratio >= TEXT_CONTRAST_MIN,
      wcag22AaInactiveExempt: true
    };
  }

  return {
    ok: violations.length === 0,
    totalChecks: evaluations.length,
    textPairCount: tokensRegistry.textPairs.length,
    indicatorPairCount: tokensRegistry.indicatorPairs.length,
    minTextRatio: Number.isFinite(minTextRatio) ? Number(minTextRatio.toFixed(4)) : null,
    minIndicatorRatio: Number.isFinite(minIndicatorRatio) ? Number(minIndicatorRatio.toFixed(4)) : null,
    violations,
    openPolicyFindings: [
      {
        id: 'PRM-REQ-004',
        node: 'N06',
        status: 'open_wave_policy',
        summary: 'N03 disabled-fg on editor-bg measures below 4.5:1 in light and dark standalone profiles; WCAG 2.2 SC 1.4.3 exempts inactive controls while Wave M3 policy reconciliation remains open.',
        readings: disabledReadings
      }
    ],
    evaluations
  };
}

export function auditRenderedContrast(pairs: readonly RenderedContrastInput[]) {
  const results: Array<RenderedContrastInput & { minimum: number; ratio: number | null; status: ContrastStatus }> = [];
  const violations: typeof results = [];
  for (const pair of pairs) {
    if (pair.disabled) continue;
    const minimum = pair.kind === 'indicator' ? NON_TEXT_CONTRAST_MIN : TEXT_CONTRAST_MIN;
    const ratio = contrastRatio(pair.foreground, pair.background);
    const status = classifyContrast(ratio, minimum);
    const entry = {
      ...pair,
      minimum,
      ratio: ratio === null ? null : Number(ratio.toFixed(4)),
      status
    };
    results.push(entry);
    if (status === 'fail' || status === 'unscored') {
      violations.push(entry);
    }
  }
  return {
    ok: violations.length === 0,
    checkedCount: results.length,
    violations,
    results
  };
}
