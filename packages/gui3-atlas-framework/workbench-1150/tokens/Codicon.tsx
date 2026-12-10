import React from 'react';
import { CORE_GLYPH_HEX } from '../../core/coreGlyphMap';
import { CodiconName } from '../types';

export interface CodiconProps {
  name: CodiconName | string;
  size?: number;
  spin?: boolean;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

const CODICON_ALIASES: Record<string, string> = {
  paperclip: 'attach',
  vscode: 'code',
  'empty-window': 'window',
  'layout-sidebar-left': 'layout-sidebar-left',
  'layout-sidebar-right': 'layout-sidebar-right',
  'layout-panel': 'layout-panel',
};

export const Codicon: React.FC<CodiconProps> = ({
  name,
  size = 16,
  spin = false,
  className = '',
  style,
  title,
}) => {
  const raw = String(name || '').trim().replace(/^\.?codicon-|^\.?icon-/, '');
  const resolved = CODICON_ALIASES[raw] || raw;
  const hex = CORE_GLYPH_HEX[resolved] ?? CORE_GLYPH_HEX['symbol-misc'] ?? 'ea74';
  const ch = String.fromCodePoint(parseInt(hex, 16));
  const classes = [
    'codicon',
    'gui3-icon',
    spin ? 'codicon-modifier-spin' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      style={{
        fontFamily: '"AtlasCustomIcons", "codicon"',
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        lineHeight: `${size}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontStyle: 'normal',
        ...style,
      }}
      title={title}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {ch}
    </span>
  );
};
