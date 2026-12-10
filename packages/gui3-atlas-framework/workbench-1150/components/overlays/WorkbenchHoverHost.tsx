import React from 'react';
import { CODEOSS_MECHANICS } from '../../tokens';
import { HoverRequest } from '../../types';

/**
 * VSRustium hover.rs & port/results/hover.md:
 * - Compact look: 12px text, 19px line-height, 2px 8px padding
 * - `editorHoverWidget.*` tokens + frosted glass + `--gui3-wb-shadow-lg`
 */
export const WorkbenchHoverHost: React.FC<{ hover: HoverRequest | null }> = ({ hover }) => {
  if (!hover) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const clampedLeft = Math.max(4, Math.min(hover.x, vw - 260));

  return (
    <div
      role="tooltip"
      style={{
        left: `${clampedLeft}px`,
        top: `${Math.max(4, hover.y)}px`,
        maxWidth: `${CODEOSS_MECHANICS.hoverMaxWidthPx}px`,
        zIndex: CODEOSS_MECHANICS.contextViewZIndex,
        backgroundColor: 'var(--gui3-wb-editorHoverWidget-background, var(--gui3-wb-editorWidget-background))',
        color: 'var(--gui3-wb-editorHoverWidget-foreground, var(--gui3-wb-foreground))',
        borderColor: 'var(--gui3-wb-editorHoverWidget-border, var(--gui3-wb-widget-border))',
        boxShadow: '0 4px 14px var(--gui3-wb-widget-shadow)',
      }}
      className="vsc-frosted-overlay pointer-events-none fixed px-[8px] py-[2px] rounded-[6px] border text-[12px] leading-[19px] flex items-center gap-2"
    >
      <span>{hover.text}</span>
      {hover.shortcut && (
        <span className="opacity-75 text-[11px]">({hover.shortcut})</span>
      )}
    </div>
  );
};
