// Reads the real N03 geometry tokens so every page measures itself against
// @gui3/tokens instead of copies. Density modes become attribute selectors.
import geometry from '../../../../packages/gui3-tokens/tokens/geometry.dtcg.json';

export type Density = 'default' | 'dense' | 'comfortable' | 'touch';
export const DENSITIES: readonly Density[] = ['dense', 'default', 'comfortable', 'touch'];

interface DimValue {
  value: number;
  unit: string;
}

interface TokenLeaf {
  $value: unknown;
  $extensions?: { 'org.gui3'?: { modes?: Record<string, unknown> } };
}

/** N03 geometry groups the pages read. Exported so the atlas test reads the same list. */
export const GROUPS = ['layout', 'icon', 'type', 'density', 'motion', 'layer'] as const;

const formatValue = (v: unknown): string | null => {
  if (typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map((f) => (/\s/.test(String(f)) ? `"${f}"` : String(f))).join(', ');
  if (v && typeof v === 'object' && 'value' in v && 'unit' in v) {
    const d = v as DimValue;
    return `${d.value}${d.unit}`;
  }
  // DTCG shadow: the color reference becomes the theme's widget shadow, so it follows the host theme.
  if (v && typeof v === 'object' && 'offsetX' in v && 'blur' in v) {
    const sh = v as Record<'offsetX' | 'offsetY' | 'blur' | 'spread', DimValue>;
    const px = (d: DimValue) => `${d.value}${d.unit}`;
    return `${px(sh.offsetX)} ${px(sh.offsetY)} ${px(sh.blur)} ${px(sh.spread)} var(--gui3-wb-widget-shadow)`;
  }
  return null;
};

/** Token name to default value, plus per-mode overrides, for the groups pages use. */
export const TOKEN_TABLE: { name: string; value: string; modes: Partial<Record<Density, string>> }[] = [];

for (const group of GROUPS) {
  const entries = (geometry as unknown as Record<string, Record<string, TokenLeaf>>)[group] ?? {};
  for (const [key, leaf] of Object.entries(entries)) {
    if (key.startsWith('$') || !leaf || typeof leaf !== 'object' || !('$value' in leaf)) continue;
    const value = formatValue(leaf.$value);
    if (value === null) continue;
    const modes: Partial<Record<Density, string>> = {};
    const raw = leaf.$extensions?.['org.gui3']?.modes ?? {};
    for (const m of ['dense', 'comfortable', 'touch'] as const) {
      const mv = raw[m] === undefined ? null : formatValue(raw[m]);
      if (mv) modes[m] = mv;
    }
    TOKEN_TABLE.push({ name: `--ip-${group}-${key}`, value, modes });
  }
}

export const tokenValue = (name: string, density: Density): string => {
  const row = TOKEN_TABLE.find((t) => t.name === name);
  if (!row) return '';
  return (density !== 'default' && row.modes[density]) || row.value;
};

export const TOKEN_CSS = [
  `.ip-page, .ip-tokens {\n${TOKEN_TABLE.map((t) => `  ${t.name}: ${t.value};`).join('\n')}\n}`,
  ...(['dense', 'comfortable', 'touch'] as const).map((m) => {
    const rows = TOKEN_TABLE.filter((t) => t.modes[m]);
    return `.ip-page[data-gui3-density="${m}"], .ip-tokens[data-gui3-density="${m}"] {\n${rows.map((t) => `  ${t.name}: ${t.modes[m]};`).join('\n')}\n}`;
  }),
].join('\n');
