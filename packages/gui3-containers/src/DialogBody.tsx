import {useRef, useState} from 'react';
import type {ReactNode, RefObject} from 'react';
import {useHostLayoutEffect} from './useHostLayoutEffect.js';

interface DialogBodyProps {
  readonly title: string;
  readonly children?: ReactNode;
  readonly previewScrollRef?: RefObject<HTMLDivElement | null>;
}

export function DialogBody({title, children, previewScrollRef}: DialogBodyProps) {
  const localRef = useRef<HTMLDivElement>(null);
  const ref = previewScrollRef ?? localRef;
  const [overflows, setOverflows] = useState(false);

  useHostLayoutEffect(() => {
    const body = ref.current;
    const win = body?.ownerDocument.defaultView;
    if (!body || !win) return;
    const measure = () => setOverflows(body.clientHeight > 0 && body.clientWidth > 0 &&
      (body.scrollHeight > body.clientHeight || body.scrollWidth > body.clientWidth));
    const resize = new win.ResizeObserver(measure);
    const observeSizes = () => {
      resize.disconnect();
      resize.observe(body);
      for (const child of body.children) resize.observe(child);
      measure();
    };
    // The body can stay the same size while a live result, image or font changes its content.
    const changes = new win.MutationObserver(records => {
      if (records.some(record => record.type === 'childList' && record.target === body)) observeSizes();
      else measure();
    });
    changes.observe(body, {childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open']});
    body.addEventListener('load', measure, true);
    body.ownerDocument.fonts.addEventListener('loadingdone', measure);
    observeSizes();
    return () => {
      resize.disconnect();
      changes.disconnect();
      body.removeEventListener('load', measure, true);
      body.ownerDocument.fonts.removeEventListener('loadingdone', measure);
    };
  }, [ref]);

  return <div className="g3-dialog-body" ref={ref} data-preview-scroll={previewScrollRef ? '' : undefined}
    role={overflows ? 'region' : undefined} aria-label={overflows ? `${title} content` : undefined}
    tabIndex={overflows ? 0 : undefined}>{children}</div>;
}
