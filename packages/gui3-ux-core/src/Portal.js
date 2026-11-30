import {useEffect, useLayoutEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {createPortalHost} from './dom/portal.js';

// Before paint in a browser, passive during server rendering. Document access always uses the trigger.
const useHostEffect = typeof globalThis.HTMLElement === 'undefined' ? useEffect : useLayoutEffect;

export function Portal({trigger, tokensHref, children}) {
  const [host, setHost] = useState(null);
  // During server rendering there is no trigger or host. The client mounts into its owning document.
  useHostEffect(() => {
    if (!trigger) return;
    const portal = createPortalHost(trigger, {tokensHref});
    setHost({trigger, tokensHref, element:portal.element});
    return () => portal.dispose();
  }, [trigger, tokensHref]);
  return host && host.trigger === trigger && host.tokensHref === tokensHref
    ? createPortal(children, host.element)
    : null;
}
