import {DialogBody} from './DialogBody.js';
import {useId, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {Portal, attachHoverIntent, registerOverlay} from '@gui3/ux-core';
import {Button, CloseButton} from '@gui3/primitives';
import {containTab, focusIfAvailable} from './DialogSurface.js';
import type {FocusTarget} from './DialogSurface.js';
import {followPreviewTrigger} from './previewPlacement.js';
import {useHostLayoutEffect} from './useHostLayoutEffect.js';

export type PreviewMode = 'closed' | 'preview' | 'pinned' | 'expanded';
export interface PreviewModalProps<T extends string | number> {
  readonly subjectId: T | null;
  readonly title: string;
  readonly triggerRef: FocusTarget;
  readonly returnFocusRef?: FocusTarget;
  readonly renderSubject: (subjectId: T) => ReactNode;
  readonly onModeChange?: (mode: PreviewMode) => void;
}

export function PreviewModal<T extends string | number>({subjectId, title, triggerRef, returnFocusRef,
  renderSubject, onModeChange}: PreviewModalProps<T>) {
  const id = useId();
  const [mode, setMode] = useState<PreviewMode>('closed');
  const [pinnedId, setPinnedId] = useState<T | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDialogElement | null>(null);
  const scrollBody = useRef<HTMLDivElement>(null);
  const savedScroll = useRef<{top: number, left: number} | null>(null);
  const intentHandle = useRef<ReturnType<typeof attachHoverIntent> | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const current = useRef(mode);
  const ignoreFocus = useRef(false);
  const enterOnMount = useRef(false);
  const latest = useRef({subjectId, returnFocusRef, onModeChange});
  useHostLayoutEffect(() => { latest.current = {subjectId, returnFocusRef, onModeChange}; });
  // Keep the original portal (and its mounted child) through selection changes.
  // A virtualized row may disappear while its preview is pinned.
  useHostLayoutEffect(() => { if (mode === 'closed') setTrigger(triggerRef.current); });
  function transition(next: PreviewMode) {
    if (current.current === next) return;
    current.current = next;
    setMode(next);
    latest.current.onModeChange?.(next);
  }
  function dismiss() {
    ignoreFocus.current = true;
    enterOnMount.current = false;
    transition('closed');
  }
  useHostLayoutEffect(() => {
    if (!trigger) return;
    const preview = () => {
      if (current.current === 'closed' && latest.current.subjectId !== null) transition('preview');
    };
    const leave = () => {
      if (current.current === 'preview' && !panelRef.current?.contains(trigger.ownerDocument.activeElement)) dismiss();
    };
    const intent = attachHoverIntent(trigger, {getPanel: () => panelRef.current, onOpen: preview, onClose: leave});
    intentHandle.current = intent;
    const focused = () => { if (!ignoreFocus.current) preview(); };
    const blurred = (event: FocusEvent) => {
      ignoreFocus.current = false;
      if (current.current === 'preview' && event.relatedTarget && !panelRef.current?.contains(event.relatedTarget as Node)) dismiss();
    };
    const activate = () => {
      if (current.current === 'closed') {
        enterOnMount.current = true;
        preview();
      } else if (panelRef.current) {
        panelRef.current.querySelector<HTMLElement>('button')?.focus({preventScroll: true});
      } else {
        enterOnMount.current = true;
      }
    };
    const key = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'ArrowDown') { event.preventDefault(); activate(); }
    };
    trigger.addEventListener('focus', focused);
    trigger.addEventListener('blur', blurred);
    trigger.addEventListener('click', activate);
    trigger.addEventListener('keydown', key);
    return () => {
      intent.dispose();
      intentHandle.current = null;
      trigger.removeEventListener('focus', focused);
      trigger.removeEventListener('blur', blurred);
      trigger.removeEventListener('click', activate);
      trigger.removeEventListener('keydown', key);
    };
  }, [trigger]);
  useHostLayoutEffect(() => {
    if (mode === 'closed') {
      intentHandle.current?.close();
      ignoreFocus.current = false;
    }
  }, [mode]);
  const triggerOpen = mode !== 'closed';
  useHostLayoutEffect(() => {
    if (!trigger) return;
    const attrs = ['aria-haspopup','aria-expanded','aria-controls'] as const;
    const previous = attrs.map(name => trigger.getAttribute(name));
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', String(triggerOpen));
    if (triggerOpen) trigger.setAttribute('aria-controls', id);
    else trigger.removeAttribute('aria-controls');
    return () => attrs.forEach((name, i) => {
      if (previous[i] === null) trigger.removeAttribute(name);
      else trigger.setAttribute(name, previous[i]!);
    });
  }, [triggerOpen, trigger, id]);
  useHostLayoutEffect(() => {
    if (mode === 'preview' && subjectId === null) dismiss();
  }, [mode, subjectId]);
  useHostLayoutEffect(() => {
    panelRef.current = panel;
    if (!panel || !trigger || !panel.isConnected || mode === 'closed') return;
    const doc = panel.ownerDocument;
    const fallback = latest.current.returnFocusRef?.current;
    const anchor = trigger.isConnected ? trigger :
      (fallback?.isConnected && fallback.ownerDocument === doc ? fallback : panel.parentElement!);
    let priorFocus = doc.activeElement as HTMLElement | null;
    const captureFocus = () => { priorFocus = doc.activeElement as HTMLElement | null; };
    if (mode === 'preview') {
      doc.addEventListener('pointerdown', captureFocus, true);
      doc.addEventListener('keydown', captureFocus, true);
    }
    if (mode !== 'expanded') panel.setAttribute('open', '');
    // A pinned inspector is part of the workspace until explicitly closed. Outside
    // pointer events continue selecting editor rows without dismissing its subject.
    const overlay = mode === 'pinned' ? null : registerOverlay({trigger: anchor, element: panel, modal: mode === 'expanded', onDismiss: () => {
      dismiss();
      if (mode === 'preview' && priorFocus && priorFocus !== trigger && !panel.contains(priorFocus) && doc.activeElement === trigger) {
        if (priorFocus === doc.body) trigger.blur();
        else focusIfAvailable(priorFocus, doc);
      }
    }});
    const stopPlacement = mode === 'preview' ? followPreviewTrigger(trigger, panel) : undefined;
    if (mode === 'expanded') closeButton.current?.focus({preventScroll: true});
    if (mode === 'pinned') panel.querySelector<HTMLElement>('[data-preview-expand]')?.focus({preventScroll: true});
    if (savedScroll.current && scrollBody.current) {
      scrollBody.current.scrollTop = savedScroll.current.top;
      scrollBody.current.scrollLeft = savedScroll.current.left;
      savedScroll.current = null;
    }
    if (enterOnMount.current) {
      enterOnMount.current = false;
      panel.querySelector<HTMLElement>('button')?.focus({preventScroll: true});
    }
    return () => {
      const previous = doc.activeElement as HTMLElement | null;
      const owned = previous === trigger || (previous && panel.contains(previous));
      doc.removeEventListener('pointerdown', captureFocus, true);
      doc.removeEventListener('keydown', captureFocus, true);
      stopPlacement?.();
      overlay?.dispose();
      panel.removeAttribute('open');
      if (mode === 'preview' && previous && !owned && doc.activeElement === trigger) {
        if (previous === doc.body) trigger.blur();
        else focusIfAvailable(previous, doc);
      }
      if (current.current === 'closed' && (owned || mode === 'expanded' || mode === 'pinned')) {
        if (!focusIfAvailable(latest.current.returnFocusRef?.current, doc)) focusIfAvailable(trigger, doc);
      }
    };
  }, [mode, panel, trigger]);
  const shownId = mode === 'preview' ? subjectId : pinnedId;
  if (!trigger || !triggerOpen || shownId === null) return null;
  function pinOrExpand(next: 'pinned' | 'expanded') {
    if (scrollBody.current) savedScroll.current = {top: scrollBody.current.scrollTop, left: scrollBody.current.scrollLeft};
    if (mode === 'preview') setPinnedId(subjectId);
    transition(next);
  }
  return <Portal trigger={trigger}><dialog id={id} ref={setPanel} className="g3-dialog g3-preview"
    aria-labelledby={id + '-title'} aria-modal={mode === 'expanded' || undefined} data-preview-mode={mode}
    onKeyDown={event => {
      if (mode === 'expanded') containTab(event);
      if (mode === 'pinned' && event.key === 'Escape' && !event.defaultPrevented &&
          (event.target as HTMLElement).closest('dialog') === panel &&
          (event.target as HTMLElement).closest('[data-gui3-portal]') === panel?.closest('[data-gui3-portal]')) {
        event.preventDefault();
        dismiss();
      }
    }}>
    <header className="g3-dialog-heading"><h2 id={id + '-title'}>{title}</h2>
      {mode === 'preview' && <Button onCommand={() => pinOrExpand('pinned')} aria-label="Pin preview">Pin</Button>}
      {mode !== 'expanded' && <Button data-preview-expand="" onCommand={() => pinOrExpand('expanded')} aria-label="Expand preview">Expand</Button>}
      <CloseButton ref={closeButton} onCommand={dismiss} aria-label="Close preview" />
    </header>
    <DialogBody title={title} previewScrollRef={scrollBody}>{renderSubject(shownId)}</DialogBody>
  </dialog></Portal>;
}
