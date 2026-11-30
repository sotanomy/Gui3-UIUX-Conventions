import { useId, type ReactNode } from 'react';

export interface SidebarViewFrameProps {
  readonly title: string;
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
}

export function SidebarViewFrame({title, actions, children}: SidebarViewFrameProps) {
  const titleId = useId();
  return <section className="g3-sidebar-view" aria-labelledby={titleId}>
    <header className="g3-sidebar-header">
      <h2 id={titleId} title={title}>{title}</h2>
      {actions}
    </header>
    <div className="g3-sidebar-body">{children}</div>
  </section>;
}
