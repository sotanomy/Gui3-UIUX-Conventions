import React, { useEffect, useRef, useState } from 'react';
import { Codicon } from '../../tokens';
import { UicTag, VscButton } from './ButtonsAndBadges';

export interface ContainerSlotProps {
  containerName: string;
  vscodeClass: string;
  uicId: string;
  subtitle?: string;
  showUicIds?: boolean;
  compact?: boolean;
  actions?: Array<{
    label: string;
    icon?: 'split-horizontal' | 'split-vertical' | 'pin' | 'bell' | 'window' | 'search';
    onClick: () => void;
  }>;
}

export const ContainerSlot: React.FC<ContainerSlotProps> = ({
  containerName,
  vscodeClass,
  uicId,
  subtitle,
  showUicIds,
  compact = false,
  actions,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) {
        setDims({ w: Math.round(rect.width), h: Math.round(rect.height) });
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`w-full h-full flex flex-col items-center justify-center text-center ${
        compact ? 'p-3' : 'p-6'
      }`}
    >
      <div
        className={`w-full max-w-md rounded-[4px] border border-dashed flex flex-col items-center ${
          compact ? 'p-3 gap-1.5' : 'p-5 gap-2.5'
        }`}
        style={{
          borderColor: 'var(--gui3-wb-widget-border)',
          backgroundColor: 'rgba(128, 128, 128, 0.04)',
        }}
      >
        <div className="flex items-center gap-2 flex-wrap justify-center">
          <Codicon name="window" size={15} style={{ color: 'var(--gui3-wb-descriptionForeground)' }} />
          <span className="font-semibold text-[12px]">{containerName}</span>
          <UicTag id={uicId} show={showUicIds ?? true} />
        </div>

        <div
          className="monaco-monospace text-[11px]"
          style={{ color: 'var(--gui3-wb-descriptionForeground)' }}
        >
          {vscodeClass} • IView.layout({dims.w} × {dims.h}px)
        </div>

        {subtitle && (
          <div className="text-[11px] max-w-sm" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
            {subtitle}
          </div>
        )}

        {actions && actions.length > 0 && (
          <div className="flex items-center justify-center gap-1.5 flex-wrap pt-1">
            {actions.map((act) => (
              <VscButton key={act.label} secondary icon={act.icon} onClick={act.onClick}>
                {act.label}
              </VscButton>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
