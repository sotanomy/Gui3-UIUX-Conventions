// N12 ToastCenter: a bottom-right notification stack (Code-OSS notifications center): severity glyph + word + message,
// at most `max` visible, errors stay until dismissed, others expire. Toast IDs are numeric and 0 is valid.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CloseButton } from '@gui3/primitives';

export type ToastSeverity = 'info' | 'success' | 'warning' | 'error';
export interface Toast { readonly id: number; readonly severity: ToastSeverity; readonly message: string; readonly source?: string }
const WORD: Record<ToastSeverity, string> = { info: 'Info', success: 'Success', warning: 'Warning', error: 'Error' };
const GLYPH: Record<ToastSeverity, string> = { info: 'info', success: 'pass', warning: 'warning', error: 'error' };

/** Queue reducer: newest first, de-duplicated by id, capped; errors are never evicted by the cap before info. */
export function enqueueToast(queue: readonly Toast[], toast: Toast, max = 3): Toast[] {
  const next = [toast, ...queue.filter(t => t.id !== toast.id)];
  while (next.length > max) {
    const at = next.map(t => t.severity).lastIndexOf('info');
    next.splice(at >= 0 ? at : next.length - 1, 1);
  }
  return next;
}

export function useToasts(max = 3) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const push = useCallback((severity: ToastSeverity, message: string, source?: string) => {
    const toast = { id: nextId.current++, severity, message, source };
    setToasts(q => enqueueToast(q, toast, max));
    return toast.id;
  }, [max]);
  const dismiss = useCallback((id: number) => setToasts(q => q.filter(t => t.id !== id)), []);
  return { toasts, push, dismiss };
}

export interface ToastCenterProps { readonly toasts: readonly Toast[]; readonly onDismiss: (id: number) => void; readonly timeoutMs?: number }

export function ToastCenter({ toasts, onDismiss, timeoutMs = 6000 }: ToastCenterProps) {
  useEffect(() => {
    if (timeoutMs <= 0) return;
    const timers = toasts.filter(t => t.severity !== 'error').map(t => setTimeout(() => onDismiss(t.id), timeoutMs));
    return () => timers.forEach(clearTimeout);
  }, [toasts, onDismiss, timeoutMs]);
  return (
    <section className="gui3-pattern-toasts" data-gui3-pattern="ToastCenter" aria-label="Notifications" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} role={t.severity === 'error' ? 'alert' : 'status'} data-severity={t.severity} data-toast-id={t.id} className="gui3-pattern-toast">
          <span aria-hidden="true" data-g3i={GLYPH[t.severity]} />
          <strong>{WORD[t.severity]}</strong>
          <span className="gui3-pattern-toast__message">{t.message}</span>
          {t.source ? <span className="gui3-pattern-toast__source">{t.source}</span> : null}
          <CloseButton aria-label={`Dismiss ${WORD[t.severity].toLowerCase()} notification`} onCommand={() => onDismiss(t.id)} />
        </div>
      ))}
    </section>
  );
}
