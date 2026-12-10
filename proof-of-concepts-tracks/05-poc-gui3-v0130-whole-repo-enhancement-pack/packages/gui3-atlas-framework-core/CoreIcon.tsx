import React from 'react';
import { CORE_GLYPH_HEX } from './coreGlyphMap';
import type { IconSlot, IconTone } from './types';

export function CoreIconStylesheet({ fontUrl = './fonts/custom-icons.woff2' }: { fontUrl?: string }) {
  const hasEmbedded = typeof document !== 'undefined' && Boolean(document.getElementById('gui3-embedded-woff2'));
  if (hasEmbedded) return null;
  const css = `@font-face{font-family:"AtlasCustomIcons";font-display:block;src:url("${fontUrl}") format("woff2");font-weight:normal;font-style:normal;}@font-face{font-family:"codicon";font-display:block;src:url("${fontUrl}") format("woff2");font-weight:normal;font-style:normal;}`;
  return <style id="gui3-core-fontface" dangerouslySetInnerHTML={{ __html: css }} />;
}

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
  slot?: IconSlot;
  size?: number;
  tone?: IconTone;
  spin?: boolean;
  className?: string;
  title?: string;
}): React.ReactElement {
  const clean = name.replace(/^\.?codicon-|^\.?icon-/, '');
  const hex = CORE_GLYPH_HEX[clean] ?? CORE_GLYPH_HEX['symbol-misc'] ?? 'ea74';
  const ch = String.fromCodePoint(parseInt(hex, 16));
  const spinCls = spin ? ' codicon-modifier-spin' : '';
  const toneCls = tone !== 'inherit' ? ` gui3-tone-${tone}` : '';
  const extraCls = className ? ` ${className}` : '';
  const style = size !== undefined ? ({ '--gui3-icon-px': `${size}px` } as React.CSSProperties) : undefined;
  return (
    <i
      aria-hidden="true"
      title={title}
      className={`codicon gui3-icon${spinCls}${toneCls}${extraCls}`}
      data-gui3-icon-slot={slot}
      style={style}
    >
      {ch}
    </i>
  );
}

export function copyTextSafe(text: string): boolean {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    return true;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
