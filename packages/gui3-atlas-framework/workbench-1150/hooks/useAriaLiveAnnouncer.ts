import { useCallback, useRef, useState } from 'react';

/**
 * UXB-A11Y-001 & UXB-A11Y-002: Alternating polite status & urgent alert live-region announcer
 */
export function useAriaLiveAnnouncer() {
  const [politeSlotA, setPoliteSlotA] = useState<string>('');
  const [politeSlotB, setPoliteSlotB] = useState<string>('');
  const [alertLiveMsg, setAlertLiveMsg] = useState<string>('');
  const politeToggleRef = useRef<boolean>(false);

  const announcePolite = useCallback((msg: string) => {
    politeToggleRef.current = !politeToggleRef.current;
    if (politeToggleRef.current) {
      setPoliteSlotA(msg);
      setPoliteSlotB('');
    } else {
      setPoliteSlotB(msg);
      setPoliteSlotA('');
    }
  }, []);

  const announceAlert = useCallback((msg: string) => {
    setAlertLiveMsg(msg);
  }, []);

  return { politeSlotA, politeSlotB, alertLiveMsg, announcePolite, announceAlert };
}
