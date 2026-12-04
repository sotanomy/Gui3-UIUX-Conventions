import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface CollapsibleSectionProps {
  readonly title: string;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function CollapsibleSection({title, open, defaultOpen = true, onOpenChange,
  actions, children, className, style}: CollapsibleSectionProps) {
  const id = useId();
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const expanded = open ?? localOpen;
  const button = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const hadContentFocus = useRef(false);

  useHostLayoutEffect(() => {
    const panel = content.current;
    if (!expanded && panel) {
      const doc = panel.ownerDocument;
      if (panel.contains(doc.activeElement) || (doc.activeElement === doc.body && hadContentFocus.current)) {
        button.current?.focus({preventScroll: true});
      }
      hadContentFocus.current = false;
    }
  }, [expanded]);

  function toggle() {
    if (open === undefined) setLocalOpen(!expanded);
    onOpenChange?.(!expanded);
  }

  return <section className={['g3-section', className].filter(Boolean).join(' ')} style={style}>
    <header className="g3-section-header">
      <h3><Button ref={button} className="g3-disclosure" aria-expanded={expanded} aria-controls={id}
        onCommand={toggle}><span className="g3-disclosure-mark" aria-hidden="true"/>{title}</Button></h3>
      {actions}
    </header>
    <div className="g3-section-content" ref={content} id={id} hidden={!expanded}
      onFocusCapture={() => { hadContentFocus.current = true; }}
      onBlurCapture={event => {
        if (!event.currentTarget.hidden && !event.currentTarget.contains(event.relatedTarget)) {
          hadContentFocus.current = false;
        }
      }}>{children}</div>
  </section>;
}
