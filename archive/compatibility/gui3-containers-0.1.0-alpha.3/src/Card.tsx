import { useId, type CSSProperties, type ReactNode } from 'react';

export interface CardProps {
  readonly title?: string;
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function Card({title, actions, children, className, style}: CardProps) {
  const id = useId();
  const Element = title ? 'section' : 'div';
  return <Element className={['g3-card', className].filter(Boolean).join(' ')} style={style}
    aria-labelledby={title ? id : undefined}>
    {(title || actions) && <header className="g3-card-header">
      {title && <h3 id={id}>{title}</h3>}{actions}
    </header>}
    <div className="g3-card-body">{children}</div>
  </Element>;
}
