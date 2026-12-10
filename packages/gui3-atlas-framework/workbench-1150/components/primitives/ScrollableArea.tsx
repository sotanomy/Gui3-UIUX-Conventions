import React, { useState } from 'react';

export interface ScrollableAreaProps {
  children: React.ReactNode;
  className?: string;
  onScrollTopChange?: (scrollTop: number) => void;
  style?: React.CSSProperties;
}

/**
 * UIC-LAY-011 & UIC-COD-010: DomScrollableElement with dynamic top scroll shadow (--gui3-wb-scrollbar-shadow)
 */
export const ScrollableArea: React.FC<ScrollableAreaProps> = ({
  children,
  className = '',
  onScrollTopChange,
  style,
}) => {
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className={`relative flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden ${className}`} style={style}>
      {scrolled && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] z-20"
          style={{
            boxShadow: 'inset 0 3px 4px -2px var(--gui3-wb-scrollbar-shadow)',
          }}
        />
      )}
      <div
        onScroll={(e) => {
          const top = e.currentTarget.scrollTop;
          setScrolled(top > 2);
          onScrollTopChange?.(top);
        }}
        className="flex-1 overflow-auto min-h-0 min-w-0"
      >
        {children}
      </div>
    </div>
  );
};
