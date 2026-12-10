import React, { useRef, useState } from 'react';
import { Codicon } from '../../../tokens';
import { ContextMenuRequest, TerminalTabsLocation } from '../../../types';
import { Sash, VscIconButton } from '../../primitives';

export const TerminalSplitPanelView: React.FC<{
  tabsLocation?: TerminalTabsLocation;
  onContextMenu?: (req: ContextMenuRequest) => void;
}> = ({ tabsLocation = 'right', onContextMenu }) => {
  const [instances, setInstances] = useState([
    { id: 't-1', title: 'bash', splitWith: 't-2' },
    { id: 't-2', title: 'node' },
  ]);
  const [activeId, setActiveId] = useState('t-1');
  const [splitMode, setSplitMode] = useState(false);
  const [splitRatio, setSplitRatio] = useState(0.5);
  const ratioRef = useRef(0.5);
  const [cmd, setCmd] = useState('');
  const [history, setHistory] = useState([
    'vscode@web:~/vscode$ git status -sb',
    '## main...origin/main [ahead 2]',
    ' M src/vs/workbench/browser/workbench.ts',
  ]);

  const tabsAside = (
    <aside
      onContextMenu={(e) => {
        if (!onContextMenu) return;
        e.preventDefault();
        onContextMenu({
          x: e.clientX,
          y: e.clientY,
          ariaLabel: 'Terminal Tabs Context Menu',
          entries: [
            {
              id: 'trm-loc-left',
              label: 'Move Terminal Tabs Left',
              checked: tabsLocation === 'left',
              action: 'terminal-tabs-loc:left',
            },
            {
              id: 'trm-loc-right',
              label: 'Move Terminal Tabs Right',
              checked: tabsLocation === 'right',
              action: 'terminal-tabs-loc:right',
            },
          ],
        });
      }}
      className={`w-[152px] shrink-0 ${
        tabsLocation === 'left' ? 'border-r' : 'border-l'
      } p-1 flex flex-col justify-between text-[12px]`}
      style={{ borderColor: 'var(--gui3-wb-panel-border)' }}
    >
      <div className="space-y-0.5">
        {instances.map((inst) => {
          const active = inst.id === activeId;
          return (
            <div
              key={inst.id}
              onClick={() => setActiveId(inst.id)}
              style={{
                backgroundColor: active ? 'var(--gui3-wb-list-activeSelectionBackground)' : undefined,
                color: active ? 'var(--gui3-wb-list-activeSelectionForeground)' : undefined,
              }}
              className="group h-[22px] px-2 rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-between cursor-pointer hover:bg-[var(--gui3-wb-list-hoverBackground)]"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Codicon name="terminal" size={13} />
                <span className="truncate">{inst.title}</span>
              </div>
              <div className="hidden group-hover:flex items-center gap-0.5">
                <button
                  type="button"
                  title="Split Terminal"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSplitMode((s) => !s);
                  }}
                >
                  <Codicon name="split-horizontal" size={12} />
                </button>
                {instances.length > 1 && (
                  <button
                    type="button"
                    title="Kill Terminal"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInstances((p) => p.filter((x) => x.id !== inst.id));
                    }}
                  >
                    <Codicon name="trash" size={12} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="pt-1 border-t flex items-center justify-between px-1"
        style={{ borderColor: 'var(--gui3-wb-panel-border)' }}
      >
        <VscIconButton
          icon="add"
          title="New Terminal"
          size={13}
          onClick={() => setInstances((p) => [...p, { id: `t-${Date.now()}`, title: 'bash' }])}
        />
        <VscIconButton
          icon="split-horizontal"
          active={splitMode}
          title="Toggle Split Terminal"
          size={13}
          onClick={() => setSplitMode((s) => !s)}
        />
      </div>
    </aside>
  );

  return (
    <div className="flex-1 flex min-h-0 overflow-hidden">
      {/* UXB-TRM-003: terminal.integrated.tabs.location === 'left' */}
      {tabsLocation === 'left' && tabsAside}

      {/* Terminal SplitPaneContainer */}
      <div className="flex-1 flex min-w-0 min-h-0 overflow-hidden">
        <div
          style={{ width: splitMode ? `${splitRatio * 100}%` : '100%' }}
          className="flex flex-col min-w-[140px] h-full p-2.5 monaco-monospace text-[12px] overflow-y-auto"
        >
          {history.map((line, i) => (
            <div key={i} className="leading-5">
              {line}
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cmd.trim()) return;
              setHistory((p) => [...p, `vscode@web:~/vscode$ ${cmd.trim()}`]);
              setCmd('');
            }}
            className="flex items-center gap-1.5 pt-0.5"
          >
            <span style={{ color: '#587c0c' }}>vscode@web:~/vscode$</span>
            <input aria-label="Workbench input control"
              type="text"
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              className="flex-1 bg-transparent outline-none"
            />
          </form>
        </div>

        {splitMode && (
          <>
            <Sash
              orientation="vertical"
              onDragStart={() => {
                ratioRef.current = splitRatio;
              }}
              onDragDelta={(dx) =>
                setSplitRatio(Math.min(0.8, Math.max(0.2, ratioRef.current + dx / 600)))
              }
              onReset={() => setSplitRatio(0.5)}
            />
            <div
              className="flex-1 min-w-[140px] h-full p-2.5 monaco-monospace text-[12px] border-l overflow-y-auto"
              style={{ borderColor: 'var(--gui3-wb-panel-border)' }}
            >
              <div className="opacity-75">vscode@web:~/vscode$ npm run watch-web</div>
              <div style={{ color: '#587c0c' }}>[watch] build finished (0 errors)</div>
            </div>
          </>
        )}
      </div>

      {/* UXB-TRM-003: terminal.integrated.tabs.location === 'right' (default) */}
      {tabsLocation === 'right' && tabsAside}
    </div>
  );
};
