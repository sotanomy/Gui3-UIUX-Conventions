import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CODEOSS_MECHANICS } from '../../tokens';

export interface SashProps {
  orientation: 'vertical' | 'horizontal';
  gapPx?: number;
  showGripper?: boolean;
  onDragStart?: () => void;
  onDragDelta: (deltaFromStart: number) => void;
  onDragEnd?: () => void;
  onReset?: () => void;
  className?: string;
}

/**
 * UIC-LAY-003 / UXB-SPL-001..003 & VS Code 1.150.0 `modernUI/browser/media/sashHandles.css`:
 * - Supports zero-gap seams (`gapPx = 0`, 4px overlaid hit target) for Compact density and internal splits,
 *   and customizable inter-panel gutter (`gapPx = panels.spacing`, `0..16px`) for Floating Modern UI cards.
 * - Exact 300ms hover delay (`workbench.sash.hoverDelay = 300`).
 * - Persistent 3-dot grip (`2px` dots at `-5px, 0, +5px` in `--gui3-wb-modernSash-gripForeground`) on top-level
 *   floating part boundaries that fades out on hover/active while the full-length highlight appears.
 * - Double-click resets adjacent views to default dimensions (`UXB-SPL-003`).
 */
export const Sash: React.FC<SashProps> = ({
  orientation,
  gapPx = 0,
  showGripper = false,
  onDragStart,
  onDragDelta,
  onDragEnd,
  onReset,
  className = '',
}) => {
  const [active, setActive] = useState(false);
  const [delayedHover, setDelayedHover] = useState(false);
  const startCoordRef = useRef<number>(0);
  const hoverTimerRef = useRef<number | null>(null);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setDelayedHover(true);
    }, CODEOSS_MECHANICS.sashHoverDelayMs);
  };

  const handleMouseLeave = () => {
    clearHoverTimer();
    setDelayedHover(false);
  };

  useEffect(() => () => clearHoverTimer(), []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      clearHoverTimer();
      startCoordRef.current = orientation === 'vertical' ? e.clientX : e.clientY;
      setActive(true);
      onDragStart?.();
    },
    [orientation, onDragStart]
  );

  useEffect(() => {
    if (!active) return;
    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = orientation === 'vertical' ? 'ew-resize' : 'ns-resize';

    const handleMove = (ev: MouseEvent) => {
      const current = orientation === 'vertical' ? ev.clientX : ev.clientY;
      onDragDelta(current - startCoordRef.current);
    };

    const handleUp = () => {
      setActive(false);
      setDelayedHover(false);
      document.body.style.cursor = prevCursor;
      onDragEnd?.();
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      document.body.style.cursor = prevCursor;
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [active, orientation, onDragDelta, onDragEnd]);

  const effectiveGap = Math.max(0, gapPx);
  const isZeroGap = effectiveGap === 0;

  const containerStyle: React.CSSProperties =
    orientation === 'vertical'
      ? {
          width: `${effectiveGap}px`,
          minWidth: `${effectiveGap}px`,
        }
      : {
          height: `${effectiveGap}px`,
          minHeight: `${effectiveGap}px`,
        };

  // Ensure a comfortable >= 4px pointer hit target even when `gapPx` is 0..3px
  const hitAreaStyle: React.CSSProperties = isZeroGap
    ? orientation === 'vertical'
      ? { position: 'absolute', top: 0, bottom: 0, left: '-2px', width: '4px' }
      : { position: 'absolute', left: 0, right: 0, top: '-2px', height: '4px' }
    : { position: 'absolute', inset: 0 };

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      style={containerStyle}
      className={`monaco-sash ${orientation} ${delayedHover ? 'hover' : ''} ${
        active ? 'active' : ''
      } ${className}`}
    >
      <div
        style={hitAreaStyle}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onDoubleClick={(e) => {
          e.stopPropagation();
          onReset?.();
        }}
        className="z-20 flex items-center justify-center"
      />
      {showGripper && effectiveGap >= 2 && (
        <span
          aria-hidden="true"
          className={`sash-gripper flex ${
            orientation === 'vertical' ? 'flex-col gap-[3px]' : 'flex-row gap-[3px]'
          } z-10`}
        >
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="w-[2px] h-[2px] rounded-full"
              style={{
                backgroundColor:
                  'var(--gui3-wb-modernSash-gripForeground, rgba(160, 160, 160, 0.4))',
              }}
            />
          ))}
        </span>
      )}
    </div>
  );
};
