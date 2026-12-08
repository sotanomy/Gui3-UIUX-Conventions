// WCAG 2.2 contrast over the N03 token registry: 64 declared pairs (46 text + 18 indicator) x 4 modes = 256 checks.
import registry from "./data/tokens-registry.json" with { type: "json" };

export type Mode = "light" | "dark" | "hcLight" | "hcDark";
export const MODES: readonly Mode[] = Object.freeze(["light", "dark", "hcLight", "hcDark"]);
interface TokenRecord { name: string; css: string; type: string; fallback: string; host: string[]; modes?: Partial<Record<Mode, string>>; group: string; description: string }
interface PairRecord { foreground: string; background: string; usage: string; minimum?: number }
interface Registry { version: string; contrastPolicy: { minimum: number }; textPairs: PairRecord[]; indicatorPairs: PairRecord[]; tokens: TokenRecord[] }
const data = registry as unknown as Registry;

export const TOKENS: readonly TokenRecord[] = data.tokens;
export const TOKENS_VERSION = data.version;

/** The token's value in a mode: the mode override or the light fallback. */
export function tokenValue(name: string, mode: Mode): string | null {
  const token = data.tokens.find(t => t.name === name);
  if (!token) return null;
  return (mode !== "light" && token.modes?.[mode]) || token.fallback;
}

export function parseHex(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})([0-9a-f]{2})?$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split("").map(c => c + c).join("") : m[1];
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

export function relativeLuminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(a: string, b: string): number | null {
  const x = parseHex(a), y = parseHex(b);
  if (!x || !y) return null;
  const [hi, lo] = [relativeLuminance(x), relativeLuminance(y)].sort((p, q) => q - p);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

export interface PairResult { mode: Mode; kind: "text" | "indicator"; foreground: string; background: string; usage: string; ratio: number | null; minimum: number; pass: boolean }

/** Every declared pair in every mode (256 results). A pair passes when both values are opaque hex and ratio >= minimum. */
export function evaluateContrast(): PairResult[] {
  const out: PairResult[] = [];
  for (const mode of MODES) {
    for (const [kind, list] of [["text", data.textPairs], ["indicator", data.indicatorPairs]] as const) {
      for (const pair of list) {
        const fg = tokenValue(pair.foreground, mode), bg = tokenValue(pair.background, mode);
        const ratio = fg && bg ? contrastRatio(fg, bg) : null;
        const minimum = pair.minimum ?? data.contrastPolicy.minimum;
        out.push({ mode, kind, foreground: pair.foreground, background: pair.background, usage: pair.usage, ratio, minimum, pass: ratio !== null && ratio >= minimum });
      }
    }
  }
  return out;
}
