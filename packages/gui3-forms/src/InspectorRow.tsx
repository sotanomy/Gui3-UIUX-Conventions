import {useId, useRef, useState, type KeyboardEvent, type ReactNode} from 'react';
import {Portal, attachHoverIntent} from '@gui3/ux-core';
import {useHostLayoutEffect} from './useHostLayoutEffect.js';
import {fieldErrorId, fieldHintId} from './validation.js';

export interface InspectorRowProps {
  readonly controlId: string;
  readonly label: string;
  readonly description?: string;
  readonly unit?: string;
  readonly error?: string;
  readonly dirty?: boolean;
  readonly required?: boolean;
  readonly exposeFullLabel?: boolean;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

function positionTooltip(anchor: HTMLElement, panel: HTMLElement) {
  const doc = anchor.ownerDocument;
  const view = doc.defaultView;
  if (!view) return;
  const rect = anchor.getBoundingClientRect();
  const tipRect = panel.getBoundingClientRect();
  const gap = Number.parseFloat(view.getComputedStyle(panel).getPropertyValue('--gui3-space-1')) || 2;
  const maxX = Math.max(gap, doc.documentElement.clientWidth - tipRect.width - gap);
  const x = Math.max(gap, Math.min(rect.left, maxX));
  const below = rect.bottom + gap;
  const above = rect.top - tipRect.height - gap;
  const y = below + tipRect.height <= doc.documentElement.clientHeight || above < gap ? below : above;
  panel.style.setProperty('--n09-tip-x', `${Math.round(x)}px`);
  panel.style.setProperty('--n09-tip-y', `${Math.round(y)}px`);
}

export function InspectorRow({
  controlId,
  label,
  description,
  unit,
  error,
  dirty = false,
  required = false,
  exposeFullLabel = false,
  actions,
  children,
  className
}: InspectorRowProps) {
  const tipId = useId();
  const labelRef = useRef<HTMLLabelElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissedByKey, setDismissedByKey] = useState(false);

  const fullText = description ? `${label} — ${description}` : label;
  const shouldExpose = exposeFullLabel || overflows || Boolean(description);
  const showTooltip = shouldExpose && !dismissedByKey && (hovered || focused);

  useHostLayoutEffect(() => {
    const el = labelRef.current;
    const view = el?.ownerDocument.defaultView;
    if (!el || !view) return;
    const measure = () => {
      setOverflows(el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1);
    };
    measure();
    const observer = new view.ResizeObserver(measure);
    observer.observe(el);
    if (el.parentElement) observer.observe(el.parentElement);
    const hover = attachHoverIntent(el, {
      getPanel: () => tipRef.current,
      openDelay: 120,
      closeDelay: 80,
      onOpen: () => {
        measure();
        setDismissedByKey(false);
        setHovered(true);
      },
      onClose: () => setHovered(false)
    });
    return () => {
      observer.disconnect();
      hover.dispose();
    };
  }, [label, description]);

  useHostLayoutEffect(() => {
    const anchor = labelRef.current;
    const panel = tipRef.current;
    const view = anchor?.ownerDocument.defaultView;
    if (!showTooltip || !anchor || !panel || !view) return;
    const sync = () => positionTooltip(anchor, panel);
    sync();
    view.addEventListener('resize', sync);
    anchor.ownerDocument.addEventListener('scroll', sync, true);
    return () => {
      view.removeEventListener('resize', sync);
      anchor.ownerDocument.removeEventListener('scroll', sync, true);
    };
  }, [showTooltip, fullText]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && showTooltip) {
      setDismissedByKey(true);
    }
  }

  return (
    <div
      className={['g3-form-row', className].filter(Boolean).join(' ')}
      data-invalid={Boolean(error) || undefined}
      data-dirty={dirty || undefined}
      data-label-truncated={overflows || undefined}
      onFocusCapture={() => {
        if (labelRef.current) {
          setOverflows(labelRef.current.clientWidth > 0 && labelRef.current.scrollWidth > labelRef.current.clientWidth + 1);
        }
        setDismissedByKey(false);
        setFocused(true);
      }}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
          setDismissedByKey(false);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="g3-form-label-cell">
        <label
          ref={labelRef}
          htmlFor={controlId}
          className="g3-form-label"
          title={fullText}
        >
          {label}
          {required ? ' *' : ''}
        </label>
        {dirty && <span className="g3-form-dirty-dot" title="Uncommitted draft" aria-hidden="true" />}
      </div>
      <div className="g3-form-control-cell">
        <div className="g3-form-control-slot">{children}</div>
        {unit !== undefined && unit !== '' && (
          <span className="g3-form-unit" id={fieldHintId(controlId)}>
            {unit}
          </span>
        )}
        {actions !== undefined && <div className="g3-form-row-actions">{actions}</div>}
      </div>
      {error !== undefined && error !== '' && (
        <p id={fieldErrorId(controlId)} className="g3-form-feedback g3-form-error">
          {error}
        </p>
      )}
      {showTooltip && labelRef.current ? (
        <Portal trigger={labelRef.current}>
          <div ref={tipRef} id={tipId} role="tooltip" className="g3-form-label-tooltip">
            {fullText}
          </div>
        </Portal>
      ) : (
        <span id={tipId} hidden>
          {fullText}
        </span>
      )}
    </div>
  );
}
