import {DialogBody} from './DialogBody.js';
import {useId, useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode, RefObject} from 'react';
import {Portal, registerOverlay} from '@gui3/ux-core';
import {CloseButton} from '@gui3/primitives';
import {useHostLayoutEffect} from './useHostLayoutEffect.js';

export type FocusTarget = RefObject<HTMLElement | null>;
export interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly triggerRef: FocusTarget;
  readonly onClose: () => void;
  readonly initialFocusRef?: FocusTarget;
  readonly returnFocusRef?: FocusTarget;
  readonly children?: ReactNode;
}

export function focusIfAvailable(target: HTMLElement | null | undefined, doc: Document) {
  if (!target || target.ownerDocument !== doc || !target.isConnected ||
    target.matches(':disabled') || target.closest('[hidden],[inert]') || !target.getClientRects().length) return false;
  target.focus({preventScroll: true});
  return true;
}

// A native dialog admits browser chrome in its default Tab sequence. Keep Tab within
// the current surface, including when dialogs are nested through a document portal.
export function containTab(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab' || event.defaultPrevented) return;
  const panel = event.currentTarget;
  const target = event.target as HTMLElement;
  if (target.closest('dialog') !== panel || target.closest('[data-gui3-portal]') !== panel.closest('[data-gui3-portal]')) return;
  const members = [...panel.querySelectorAll<HTMLElement>('button,input,select,textarea,a[href],[tabindex]')]
    .filter(node => node.tabIndex >= 0 && !node.matches(':disabled') && !node.closest('[inert],[hidden]') &&
      node.closest('dialog') === panel && node.getClientRects().length);
  const boundary = event.shiftKey ? members[0] : members.at(-1);
  if (!members.length || target === boundary || target === panel) {
    event.preventDefault();
    (event.shiftKey ? members.at(-1) : members[0])?.focus({preventScroll: true});
  }
}

interface DialogSurfaceProps extends DialogProps {
  readonly kind: 'modal' | 'drawer' | 'palette';
  readonly side?: 'start' | 'end';
}

export function DialogSurface({open, title, triggerRef, onClose, initialFocusRef, returnFocusRef,
  kind, side, children}: DialogSurfaceProps) {
  const titleId = useId();
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLDialogElement | null>(null);
  const latest = useRef({onClose, initialFocusRef, returnFocusRef});
  useHostLayoutEffect(() => { latest.current = {onClose, initialFocusRef, returnFocusRef}; });
  useHostLayoutEffect(() => {
    setTrigger(open ? triggerRef.current : null);
  }, [open, triggerRef]);
  useHostLayoutEffect(() => {
    if (!open || !trigger || !panel || !panel.isConnected || !trigger.isConnected) return;
    const doc = trigger.ownerDocument;
    const overlay = registerOverlay({trigger, element: panel, modal: true, onDismiss: () => latest.current.onClose()});
    focusIfAvailable(latest.current.initialFocusRef?.current, doc);
    return () => {
      const active = doc.activeElement;
      const owned = !active || active === doc.body || active === trigger || panel.contains(active);
      overlay.dispose();
      if (owned) focusIfAvailable(latest.current.returnFocusRef?.current, doc);
    };
  }, [open, panel, trigger]);
  if (!open || !trigger) return null;
  return <Portal trigger={trigger}>
    <dialog ref={setPanel} className="g3-dialog" data-surface={kind} data-side={side}
      aria-labelledby={titleId} aria-modal="true" onKeyDown={containTab}>
      <header className="g3-dialog-heading"><h2 id={titleId}>{title}</h2>
        <CloseButton aria-label={`Close ${title}`} onCommand={onClose} /></header>
      <DialogBody title={title}>{children}</DialogBody>
    </dialog>
  </Portal>;
}
