import React, { useMemo } from 'react';
import {
  GLYPH_BY_ID,
  GLYPH_BY_SLUG,
  ICONS_1300,
  ICON_SLUGS,
  type IconId,
} from '../data/icons1300Data';

export type Gui3IconSlot = 'standard' | 'compact' | 'status' | 'activity';
export type Gui3IconSizePx = 12 | 14 | 16 | 20 | 24 | 28 | 36 | 48;
export type Gui3IconTone = 'inherit' | 'accent' | 'marvell' | 'muted' | 'success' | 'warning';

export type Gui3IconCommand =
  | { readonly type: 'selectIcon'; readonly iconId: IconId }
  | { readonly type: 'hoverIcon'; readonly iconId: IconId };

export interface Gui3IconProps {
  readonly iconId: IconId;
  readonly slot?: Gui3IconSlot;
  readonly disabled?: boolean;
  readonly sizePx?: number;
  readonly spin?: boolean;
  readonly decorative?: boolean;
  readonly label?: string | null;
  readonly tone?: Gui3IconTone;
  readonly className?: string;
  readonly onCommand?: (cmd: Gui3IconCommand) => void;
}

/**
 * Emits all 2,311+ `.codicon-<slug>::before` and `.icon-<slug>::before` CSS rules
 * directly from the lossless 1,300-glyph catalog (including every alias in `g.a`).
 */
export function Gui3IconFontStylesheet({ fontUrl = './fonts/custom-icons.woff2' }: { fontUrl?: string }) {
  const cssText = useMemo(() => {
    const lines: string[] = [];
    // Only inject @font-face if an embedded font-face isn't already declared in <head>
    if (typeof document === 'undefined' || !document.getElementById('gui3-embedded-woff2')) {
      lines.push(
        `@font-face{font-family:"AtlasCustomIcons";font-display:block;src:url("${fontUrl}") format("woff2");font-weight:normal;font-style:normal;}`,
        `@font-face{font-family:"codicon";font-display:block;src:url("${fontUrl}") format("woff2");font-weight:normal;font-style:normal;}`
      );
    }
    const seen = new Set<string>();
    for (const g of ICONS_1300) {
      const hex = g.cp.toString(16);
      const sels: string[] = [];
      for (const slug of g.a) {
        if (!seen.has(slug)) {
          seen.add(slug);
          sels.push(`.codicon-${slug}::before`, `.icon-${slug}::before`);
        }
      }
      if (sels.length > 0) {
        lines.push(`${sels.join(',')}{content:"\\${hex}";}`);
      }
    }
    return lines.join('\n');
  }, [fontUrl]);

  return <style id="gui3-codicon-rules" dangerouslySetInnerHTML={{ __html: cssText }} />;
}

/**
 * Sovereign `@gui3/icons@6.5.2` branded `u32` `<Gui3Icon iconId={ICON_ID.*} />` component.
 */
export function Gui3Icon({
  iconId,
  slot = 'standard',
  sizePx,
  disabled = false,
  spin = false,
  decorative = true,
  label = null,
  tone = 'inherit',
  className = '',
  onCommand,
}: Gui3IconProps): React.ReactElement {
  const safeIdx = Number.isInteger(iconId) && iconId >= 0 && iconId < ICON_SLUGS.length ? iconId : 0;
  const glyph = GLYPH_BY_ID.get(safeIdx) ?? ICONS_1300[0];
  const slug = glyph.n;
  const spinCls = spin ? ' codicon-modifier-spin' : '';
  const toneCls = tone !== 'inherit' ? ` gui3-tone-${tone}` : '';
  const extraCls = className ? ` ${className}` : '';
  const fullClass = `codicon codicon-${slug} gui3-icon${spinCls}${toneCls}${extraCls}`;
  const cssVars = sizePx !== undefined ? ({ '--gui3-icon-px': `${sizePx}px` } as React.CSSProperties) : undefined;

  if (onCommand !== undefined) {
    return (
      <button
        type="button"
        disabled={disabled}
        className="gui3-icon-btn"
        aria-label={label?.trim() || slug}
        onClick={() => onCommand({ type: 'selectIcon', iconId: glyph.id })}
        onMouseEnter={() => {
          if (!disabled) onCommand({ type: 'hoverIcon', iconId: glyph.id });
        }}
        onFocus={() => onCommand({ type: 'hoverIcon', iconId: glyph.id })}
      >
        <i aria-hidden="true" className={fullClass} data-gui3-icon-slot={slot} style={cssVars} />
        {label !== null && <span>{label}</span>}
      </button>
    );
  }

  if (!decorative) {
    return (
      <span role="img" aria-label={label?.trim() || slug} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <i aria-hidden="true" className={fullClass} data-gui3-icon-slot={slot} style={cssVars} />
        {label !== null && <span>{label}</span>}
      </span>
    );
  }

  return <i aria-hidden="true" className={fullClass} data-gui3-icon-slot={slot} style={cssVars} />;
}

/**
 * Ergonomic slug/alias `<Icon name="register-database" />` wrapper resolving any of the 2,311 slugs/aliases.
 */
export function Icon({
  name,
  slot = 'standard',
  size,
  tone = 'inherit',
  spin = false,
  className = '',
  title,
}: {
  name: string;
  slot?: Gui3IconSlot;
  size?: number;
  tone?: Gui3IconTone;
  spin?: boolean;
  className?: string;
  title?: string;
}): React.ReactElement {
  const glyph = GLYPH_BY_SLUG.get(name) ?? GLYPH_BY_SLUG.get('symbol-misc') ?? ICONS_1300[0];
  const spinCls = spin ? ' codicon-modifier-spin' : '';
  const toneCls = tone !== 'inherit' ? ` gui3-tone-${tone}` : '';
  const extraCls = className ? ` ${className}` : '';
  const style = size !== undefined ? ({ '--gui3-icon-px': `${size}px` } as React.CSSProperties) : undefined;
  return (
    <i
      aria-hidden="true"
      title={title}
      className={`codicon codicon-${glyph.n} gui3-icon${spinCls}${toneCls}${extraCls}`}
      data-gui3-icon-slot={slot}
      style={style}
    />
  );
}
