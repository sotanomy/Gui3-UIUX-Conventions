import { forwardRef, type HTMLAttributes } from 'react';

export interface ScrollAreaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'aria-label'> {
  readonly label: string;
  readonly axis?: 'vertical' | 'horizontal' | 'both';
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  {label, axis = 'vertical', className, tabIndex = 0, ...attributes}, ref
) {
  return <div {...attributes} className={['g3-scroll-area', className].filter(Boolean).join(' ')}
    data-axis={axis} role="region" aria-label={label} tabIndex={tabIndex} ref={ref}/>;
});
