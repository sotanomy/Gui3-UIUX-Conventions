import { useCallback, useRef, useState } from 'react';
import { CODEOSS_MECHANICS } from '../tokens';
import { HoverRequest } from '../types';

/**
 * UXB-HOV-001 & UXB-HOV-002: 500ms hover delay + 200ms instant-hover neighbour window
 */
export function useDelayedHover() {
  const [activeHover, setActiveHover] = useState<HoverRequest | null>(null);
  const hoverDelayTimerRef = useRef<number | null>(null);
  const lastHoverClosedAtRef = useRef<number>(0);

  const requestHover = useCallback(
    (req: HoverRequest) => {
      if (hoverDelayTimerRef.current !== null) {
        window.clearTimeout(hoverDelayTimerRef.current);
      }
      const elapsedSinceClose = Date.now() - lastHoverClosedAtRef.current;
      const delay =
        activeHover || elapsedSinceClose <= CODEOSS_MECHANICS.instantHoverWindowMs
          ? 0
          : CODEOSS_MECHANICS.hoverDelayMs;
      hoverDelayTimerRef.current = window.setTimeout(() => {
        setActiveHover(req);
      }, delay);
    },
    [activeHover]
  );

  const dismissHover = useCallback(() => {
    if (hoverDelayTimerRef.current !== null) {
      window.clearTimeout(hoverDelayTimerRef.current);
      hoverDelayTimerRef.current = null;
    }
    if (activeHover) {
      lastHoverClosedAtRef.current = Date.now();
      setActiveHover(null);
    }
  }, [activeHover]);

  return { activeHover, requestHover, dismissHover };
}
