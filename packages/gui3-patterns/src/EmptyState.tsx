// N12 EmptyState: a named empty or zero-result view with one primary action. It never replaces an error (see ErrorBoundary)
// and it keeps the view's toolbar in place, so focus returns to a stable control.
import type { ReactNode } from 'react';
import { Button } from '@gui3/primitives';

export interface EmptyStateProps {
  readonly title: string;
  readonly glyph?: string;
  readonly children?: ReactNode;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly kind?: 'empty' | 'no-results' | 'not-configured';
}

export function EmptyState({ title, glyph = 'inbox', children, actionLabel, onAction, kind = 'empty' }: EmptyStateProps) {
  return (
    <section className="gui3-pattern-empty" data-gui3-pattern="EmptyState" data-kind={kind} role="status" aria-label={title}>
      <span aria-hidden="true" data-g3i={glyph} className="gui3-pattern-empty__glyph" />
      <h2>{title}</h2>
      {children ? <div className="gui3-pattern-empty__body">{children}</div> : null}
      {actionLabel && onAction ? <Button variant="primary" onCommand={onAction}>{actionLabel}</Button> : null}
    </section>
  );
}
