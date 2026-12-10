import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { VscIconButton } from '../../primitives';

export const DebugLaunchBar: React.FC<{
  floatingBarOpen: boolean;
  dockedDebugToolbar?: boolean;
  onToggleFloatingBar: () => void;
  onOpenLaunchConfig: () => void;
  onTriggerToast?: (msg: string) => void;
}> = ({
  floatingBarOpen,
  dockedDebugToolbar = false,
  onToggleFloatingBar,
  onOpenLaunchConfig,
  onTriggerToast,
}) => {
  const [cfg, setCfg] = useState('Launch vscode.dev Web Host');

  return (
    <div
      className="px-2.5 py-1.5 flex flex-col gap-1.5 border-b"
      style={{ borderColor: 'var(--gui3-wb-sideBarSectionHeader-border)' }}
    >
      <div className="flex items-center gap-1">
        <button
          type="button"
          title={floatingBarOpen ? 'Stop Debugging' : 'Start Debugging (F5)'}
          onClick={onToggleFloatingBar}
          className="w-[24px] h-[24px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-center shrink-0 text-white"
          style={{ backgroundColor: '#16825d' }}
        >
          <Codicon name="play" size={14} />
        </button>
        <select aria-label="Workbench select control"
          value={cfg}
          onChange={(e) => setCfg(e.target.value)}
          className="flex-1 min-w-0 h-[24px] px-1.5 text-[12px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] outline-none"
          style={{
            backgroundColor: 'var(--gui3-wb-dropdown-background)',
            color: 'var(--gui3-wb-dropdown-foreground)',
            border: '1px solid var(--gui3-wb-dropdown-border)',
          }}
        >
          <option>Launch vscode.dev Web Host</option>
          <option>Attach to Extension Worker</option>
          <option>UI Container Layout Suite</option>
        </select>
        <VscIconButton icon="settings-gear" title="Open launch.json" size={14} onClick={onOpenLaunchConfig} />
      </div>

      {/* UXB-DBG-001: Docked Debug Toolbar inside Run and Debug view when debug.toolBarLocation === 'docked' */}
      {floatingBarOpen && dockedDebugToolbar && (
        <div
          className="h-[26px] px-1.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border flex items-center justify-between"
          style={{
            backgroundColor: 'var(--gui3-wb-debugToolBar-background, var(--gui3-wb-editorWidget-background))',
            borderColor: 'var(--gui3-wb-widget-border)',
          }}
        >
          <span className="text-[11px] opacity-75 truncate">Docked Session</span>
          <div className="flex items-center gap-0.5">
            <VscIconButton
              icon="debug-pause"
              title="Pause (F6)"
              size={14}
              onClick={() => onTriggerToast?.('Paused on breakpoint in workbench.ts:139')}
            />
            <VscIconButton
              icon="debug-step-over"
              title="Step Over (F10)"
              size={14}
              onClick={() => onTriggerToast?.('Stepped over statement in workbench.ts')}
            />
            <VscIconButton
              icon="debug-restart"
              title="Restart (Ctrl+Shift+F5)"
              size={14}
              onClick={() => onTriggerToast?.('Restarted Web Extension Host session')}
            />
            <VscIconButton
              icon="debug-stop"
              title="Stop (Shift+F5)"
              size={14}
              onClick={onToggleFloatingBar}
            />
          </div>
        </div>
      )}
    </div>
  );
};
