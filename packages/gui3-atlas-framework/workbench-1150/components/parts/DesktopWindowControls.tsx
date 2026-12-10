import React, { useState } from 'react';
import { Codicon } from '../../tokens';
import { DesktopPlatform } from '../../types';

export interface DesktopWindowControlsProps {
  platform: DesktopPlatform;
  slot: 'left' | 'right';
  maximized: boolean;
  anyDirty?: boolean;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onCloseWindow: () => void;
}

/**
 * UXB-TTL-005 & UXB-WIN-016 (`titlebarpart.css` lines 250..325):
 * - macOS (`slot="left"`): `70px` traffic lights (`12x12px` circles: `#ff5f57` Close with `#4d0000` dirty dot when `anyDirty`,
 *   `#febc2e` Minimize, `#28c840` Zoom/Fullscreen).
 * - Windows / Linux (`slot="right"`): `138px` (`3 x 46px`) full-height caption buttons (`codicon-chrome-minimize`,
 *   `codicon-chrome-maximize` / `codicon-chrome-restore`, `codicon-chrome-close` with `rgba(232,17,35,0.9)` red hover).
 */
export const DesktopWindowControls: React.FC<DesktopWindowControlsProps> = ({
  platform,
  slot,
  maximized,
  anyDirty = false,
  onMinimize,
  onToggleMaximize,
  onCloseWindow,
}) => {
  const [trafficHover, setTrafficHover] = useState(false);

  if (platform === 'web') return null;

  if (slot === 'left') {
    if (platform !== 'mac') return null;
    return (
      <div
        onMouseEnter={() => setTrafficHover(true)}
        onMouseLeave={() => setTrafficHover(false)}
        onDoubleClick={(e) => e.stopPropagation()}
        className="window-controls-container mac-traffic"
        aria-label="macOS Window Controls"
      >
        <button
          type="button"
          title={anyDirty ? 'Close Window (Edited — Unsaved Changes)' : 'Close Window'}
          onClick={onCloseWindow}
          className="w-[12px] h-[12px] rounded-full flex items-center justify-center border border-black/15"
          style={{ backgroundColor: '#ff5f57', color: '#4d0000' }}
        >
          {trafficHover ? (
            <span className="text-[9px] font-bold leading-none">×</span>
          ) : anyDirty ? (
            /* UXB-WIN-016: macOS close-button document-edited dot */
            <span className="w-[4px] h-[4px] rounded-full bg-[#4d0000]" />
          ) : null}
        </button>
        <button
          type="button"
          title="Minimize Window"
          onClick={onMinimize}
          className="w-[12px] h-[12px] rounded-full flex items-center justify-center border border-black/15"
          style={{ backgroundColor: '#febc2e', color: '#995700' }}
        >
          {trafficHover && <span className="text-[9px] font-bold leading-none">−</span>}
        </button>
        <button
          type="button"
          title={maximized ? 'Restore Window' : 'Zoom / Full Screen'}
          onClick={onToggleMaximize}
          className="w-[12px] h-[12px] rounded-full flex items-center justify-center border border-black/15"
          style={{ backgroundColor: '#28c840', color: '#006500' }}
        >
          {trafficHover && <span className="text-[9px] font-bold leading-none">+</span>}
        </button>
      </div>
    );
  }

  if (platform === 'mac') return null;

  return (
    <div
      onDoubleClick={(e) => e.stopPropagation()}
      className="window-controls-container win-linux"
      aria-label="Desktop Window Caption Controls"
    >
      <button
        type="button"
        title="Minimize"
        onClick={onMinimize}
        className="window-icon window-minimize"
      >
        <Codicon name="chrome-minimize" size={16} />
      </button>
      <button
        type="button"
        title={maximized ? 'Restore Down' : 'Maximize'}
        onClick={onToggleMaximize}
        className="window-icon window-max-restore"
      >
        <Codicon name={maximized ? 'chrome-restore' : 'chrome-maximize'} size={16} />
      </button>
      <button
        type="button"
        title="Close"
        onClick={onCloseWindow}
        className="window-icon window-close"
      >
        <Codicon name="chrome-close" size={16} />
      </button>
    </div>
  );
};
