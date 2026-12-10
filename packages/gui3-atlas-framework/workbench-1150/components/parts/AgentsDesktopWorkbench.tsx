import React, { useState } from 'react';
import { Codicon, FileIcon, VSCODE_THEMES } from '../../tokens';
import { ShellLayoutState } from '../../types';
import { UicTag, VscIconButton } from '../primitives';
import { TerminalSplitPanelView } from '../views/panel';
import { DesktopWindowControls } from './DesktopWindowControls';

export interface AgentsDesktopWorkbenchProps {
  layout: ShellLayoutState;
  anyDirty: boolean;
  onReturnToIde: () => void;
  onOpenQuickInput: () => void;
  onOpenCustomizeLayout: () => void;
  onMinimizeWindow: () => void;
  onToggleMaximizeWindow: () => void;
  onRequestCloseWindow: () => void;
}

/**
 * VS Code `1.150.0` `DesktopWorkbench` Agents Window (`src/vs/sessions/DESKTOP.md` & `LAYOUT.md`):
 * - Fixed desktop topology omitting standard Activity Bar, Status Bar, and Banner (`LAYOUT.md`).
 * - Parts:
 *   1. Title Bar (Window navigation, Session search pill, `IDE Workbench` mode switch, Desktop Window Controls)
 *   2. Sessions Sidebar (Active & historical workspace agent sessions list)
 *   3. Sessions Part (Focused agent session chat surface + mode/model composer)
 *   4. 3-Region Desktop Detail Card (`DESKTOP.md` §1):
 *      - Single-group full-width Connected Tab Bar (`Changes`, `desktop.main.ts`, `Browser` + `+`; multi-group split disabled!)
 *      - Editor Content (`div.editor-container > div` strictly left empty per scope boundary!)
 *      - Collapsible Docked Detail Panel (`Changed Files` Seti file tree)
 *      + Optional bottom Terminal Panel
 *   5. Session Activity Bar column (rightmost desktop rail)
 */
export const AgentsDesktopWorkbench: React.FC<AgentsDesktopWorkbenchProps> = ({
  layout,
  anyDirty,
  onReturnToIde,
  onOpenQuickInput,
  onOpenCustomizeLayout,
  onMinimizeWindow,
  onToggleMaximizeWindow,
  onRequestCloseWindow,
}) => {
  const [sessions, setSessions] = useState([
    { id: 'ses-1', title: 'Audit Electron 1.150.0 Desktop Fuses & Layout', status: 'in-progress', filesChanged: 4, branch: 'feat/desktop-1.150' },
    { id: 'ses-2', title: 'Verify Modern UI Floating Panels & Frosted Glass', status: 'ready', filesChanged: 3, branch: 'main' },
    { id: 'ses-3', title: 'Extract Auxiliary Window State Persistence', status: 'ready', filesChanged: 2, branch: 'feat/aux-windows' },
  ]);
  const [activeSessionId, setActiveSessionId] = useState('ses-1');
  const [activeDetailTab, setActiveDetailTab] = useState<'changes' | 'file' | 'browser'>('changes');
  const [dockedDetailsOpen, setDockedDetailsOpen] = useState(true);
  const [bottomTerminalOpen, setBottomTerminalOpen] = useState(false);
  const [promptText, setPromptText] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'user',
      text: 'Verify Desktop VS Code 1.150.0 window controls, Dark 2026 tokens, and single-group Detail Card geometry.',
    },
    {
      role: 'agent',
      text: 'Verified against src/vs/sessions/DESKTOP.md and titlebarpart.css: standard Activity Bar and Status Bar are omitted in Agents Window mode, and the 3-region Detail Card unifies Changes, File, and Browser tabs over a docked file-diff list.',
    },
  ]);

  const themeMeta = VSCODE_THEMES[layout.theme];
  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const cardRadius =
    layout.layoutDensity === 'compact'
      ? '0px'
      : 'var(--gui3-wb-panels-cornerRadius, var(--gui3-wb-cornerRadius-large, 8px))';
  const gapPx = layout.layoutDensity === 'compact' ? 0 : layout.panelsSpacing;

  const detailChangedFiles = [
    { name: 'desktop.main.ts', dir: 'src/vs/workbench/electron-browser', stats: '+42 −6' },
    { name: 'titlebarPart.ts', dir: 'src/vs/workbench/browser/parts/titlebar', stats: '+28 −4' },
    { name: 'frostedGlass.css', dir: 'src/vs/workbench/contrib/modernUI/browser/media', stats: '+19 −0' },
    { name: '2026-dark.json', dir: 'extensions/theme-defaults/themes', stats: '+14 −2' },
  ];

  return (
    <div className="agent-sessions-workbench flex-1 flex flex-col w-full h-full min-h-0 overflow-hidden">
      {/* 1. Agents Window Title Bar (35px) */}
      <header
        style={{
          height: '35px',
          backgroundColor: 'var(--gui3-wb-titleBar-activeBackground)',
          color: 'var(--gui3-wb-titleBar-activeForeground)',
        }}
        className="part titlebar flex items-center justify-between shrink-0 select-none"
      >
        <div className="flex items-center gap-2 pl-2 h-full min-w-0">
          <DesktopWindowControls
            platform={layout.desktopPlatform}
            slot="left"
            maximized={layout.windowMaximized}
            anyDirty={anyDirty}
            onMinimize={onMinimizeWindow}
            onToggleMaximize={onToggleMaximizeWindow}
            onCloseWindow={onRequestCloseWindow}
          />
          <button
            type="button"
            onClick={onReturnToIde}
            title="Switch back to Standard Desktop IDE Workbench"
            className="h-[23px] px-2.5 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border inline-flex items-center gap-1.5 text-[11.5px] font-medium hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
            style={{
              borderColor: 'var(--gui3-wb-commandCenter-border)',
              color: 'var(--gui3-wb-foreground)',
            }}
          >
            <Codicon name="code" size={14} />
            <span>IDE Workbench</span>
          </button>
          <span
            className="px-2 py-0.5 rounded-[var(--gui3-wb-cornerRadius-circle,9999px)] text-[10.5px] font-semibold"
            style={{
              backgroundColor: 'var(--gui3-wb-badge-background)',
              color: 'var(--gui3-wb-badge-foreground)',
            }}
          >
            Agents Window (1.150.0)
          </span>
          <UicTag id="UIC-SES-001" show={layout.showUicIds} />
        </div>

        {/* Center Session Command Pill */}
        <button
          type="button"
          onClick={onOpenQuickInput}
          className="h-[24px] px-3 w-[34vw] max-w-[380px] rounded-[var(--gui3-wb-cornerRadius-medium,6px)] border flex items-center justify-center gap-1.5 text-[12px] hover:bg-[var(--gui3-wb-commandCenter-activeBackground)]"
          style={{
            borderColor: 'var(--gui3-wb-commandCenter-border)',
            color: 'var(--gui3-wb-commandCenter-foreground)',
          }}
        >
          <Codicon name="sparkle" size={13} />
          <span className="truncate">{activeSession.title}</span>
        </button>

        {/* Right Window Actions + Desktop Caption Controls */}
        <div className="flex items-center h-full gap-1">
          <VscIconButton
            icon="terminal"
            active={bottomTerminalOpen}
            title="Toggle Session Terminal Panel"
            size={15}
            onClick={() => setBottomTerminalOpen((v) => !v)}
          />
          <VscIconButton
            icon="layout-sidebar-right"
            active={dockedDetailsOpen}
            title="Toggle Docked Detail Panel (DESKTOP.md)"
            size={15}
            onClick={() => setDockedDetailsOpen((v) => !v)}
          />
          <VscIconButton
            icon="layout"
            title="Customize Layout..."
            size={15}
            onClick={onOpenCustomizeLayout}
          />
          <div className="mr-1" />
          <DesktopWindowControls
            platform={layout.desktopPlatform}
            slot="right"
            maximized={layout.windowMaximized}
            anyDirty={anyDirty}
            onMinimize={onMinimizeWindow}
            onToggleMaximize={onToggleMaximizeWindow}
            onCloseWindow={onRequestCloseWindow}
          />
        </div>
      </header>

      {/* 2. Agents Window Content Topology (`src/vs/sessions/LAYOUT.md`: Sidebar | Sessions Part | 3-Region Detail Card | Session Activity Column) */}
      <div
        style={{
          padding: layout.layoutDensity === 'compact' ? 0 : '0 4px 4px 4px',
          gap: `${gapPx}px`,
        }}
        className="flex-1 flex min-w-0 min-h-0 overflow-hidden"
      >
        {/* A. Sessions Sidebar */}
        <aside
          style={{
            width: '236px',
            borderRadius: cardRadius,
            backgroundColor: 'var(--gui3-wb-sideBar-background)',
            borderColor: 'var(--gui3-wb-surface-border)',
          }}
          className="border flex flex-col shrink-0 overflow-hidden"
        >
          <div className="h-[34px] px-3 flex items-center justify-between shrink-0">
            <span className="text-[12px] font-semibold">Sessions</span>
            <button
              type="button"
              title="New Agent Session"
              onClick={() => {
                const id = `ses-${Date.now()}`;
                setSessions((p) => [
                  { id, title: `Desktop Session #${p.length + 1}`, status: 'in-progress', filesChanged: 1, branch: 'main' },
                  ...p,
                ]);
                setActiveSessionId(id);
              }}
              className="h-[22px] px-2 rounded-[var(--gui3-wb-cornerRadius-small,4px)] border text-[11px] inline-flex items-center gap-1 hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
              style={{ borderColor: 'var(--gui3-wb-input-border)' }}
            >
              <Codicon name="add" size={12} />
              <span>New</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-1.5 pb-2 space-y-1">
            {sessions.map((s) => {
              const active = s.id === activeSession.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSessionId(s.id)}
                  style={{
                    backgroundColor: active ? 'var(--gui3-wb-list-activeSelectionBackground)' : 'transparent',
                    color: active ? 'var(--gui3-wb-list-activeSelectionForeground)' : 'var(--gui3-wb-sideBar-foreground)',
                  }}
                  className="w-full p-2 rounded-[var(--gui3-wb-cornerRadius-small,4px)] text-left flex flex-col gap-1 hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                >
                  <div className="flex items-center gap-1.5 text-[12px] font-medium">
                    <Codicon
                      name={s.status === 'in-progress' ? 'loading' : 'pass-filled'}
                      spin={s.status === 'in-progress'}
                      size={13}
                    />
                    <span className="truncate">{s.title}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] opacity-75 pl-4">
                    <span className="inline-flex items-center gap-1">
                      <Codicon name="git-branch" size={11} />
                      {s.branch}
                    </span>
                    <span>{s.filesChanged} files</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* B. Main Region: Sessions Chat Part + 3-Region Desktop Detail Card + Optional Bottom Panel */}
        <div
          style={{ gap: `${gapPx}px` }}
          className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden"
        >
          <div
            style={{ gap: `${gapPx}px` }}
            className="flex-1 flex min-w-0 min-h-0 overflow-hidden"
          >
            {/* Sessions Chat Part */}
            <section
              style={{
                width: '340px',
                borderRadius: cardRadius,
                backgroundColor: 'var(--gui3-wb-agentsPanel-background, var(--gui3-wb-sideBar-background))',
                borderColor: 'var(--gui3-wb-agentsPanel-border, var(--gui3-wb-surface-border))',
              }}
              className="border flex flex-col shrink-0 overflow-hidden"
            >
              <div
                className="h-[34px] px-3 border-b flex items-center justify-between text-[12px] font-semibold shrink-0"
                style={{ borderColor: 'var(--gui3-wb-surface-border)' }}
              >
                <span className="truncate">{activeSession.title}</span>
                <span className="text-[10.5px] opacity-65 font-normal shrink-0 ml-2">Agent</span>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-[12.5px]">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      backgroundColor:
                        m.role === 'user'
                          ? 'var(--gui3-wb-chat-requestBubbleBackground, rgba(0, 120, 212, 0.14))'
                          : 'transparent',
                    }}
                    className={`rounded-[var(--gui3-wb-cornerRadius-medium,6px)] ${
                      m.role === 'user' ? 'p-2.5' : 'py-1'
                    }`}
                  >
                    <div className="text-[11px] font-semibold opacity-70 mb-0.5">
                      {m.role === 'user' ? 'You' : 'VS Code Agent (1.150.0)'}
                    </div>
                    <div className="leading-relaxed">{m.text}</div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!promptText.trim()) return;
                  setMessages((p) => [
                    ...p,
                    { role: 'user', text: promptText.trim() },
                    {
                      role: 'agent',
                      text: 'Updated single-group Detail Card working set (sessions.experimental.layoutScope = "chat").',
                    },
                  ]);
                  setPromptText('');
                }}
                className="p-2.5 border-t"
                style={{ borderColor: 'var(--gui3-wb-surface-border)' }}
              >
                <div
                  style={{
                    backgroundColor: 'var(--gui3-wb-agentsChatInput-background, var(--gui3-wb-input-background))',
                    borderColor: 'var(--gui3-wb-agentsChatInput-border, var(--gui3-wb-input-border))',
                  }}
                  className="rounded-[var(--gui3-wb-cornerRadius-medium,6px)] border p-2 flex items-center gap-1.5"
                >
                  <input aria-label="Workbench input control"
                    type="text"
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="Ask Agent or edit workspace files..."
                    className="flex-1 bg-transparent outline-none text-[12.5px]"
                  />
                  <button
                    type="submit"
                    title="Send Request"
                    className="w-[22px] h-[22px] rounded-[4px] flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--gui3-wb-button-background)',
                      color: 'var(--gui3-wb-button-foreground)',
                    }}
                  >
                    <Codicon name="send" size={12} />
                  </button>
                </div>
              </form>
            </section>

            {/* C. 3-Region Desktop Detail Card (`src/vs/sessions/DESKTOP.md` §1: Single-group Tab Bar + Editor Content + Docked Detail Panel) */}
            <main
              style={{
                borderRadius: cardRadius,
                backgroundColor: 'var(--gui3-wb-editor-background)',
                borderColor: 'var(--gui3-wb-editorGroup-border, var(--gui3-wb-surface-border))',
              }}
              className="part editor flex-1 border flex flex-col min-w-0 min-h-0 overflow-hidden"
            >
              {/* Region 1: Single Full-Width Tab Bar (Changes / File / Browser + `+`, no editor splits allowed per DESKTOP.md!) */}
              <div
                style={{
                  backgroundColor:
                    'var(--gui3-wb-editorGroupHeader-connectedTabsBackground, var(--gui3-wb-editorGroupHeader-tabsBackground))',
                  borderBottom: '1px solid var(--gui3-wb-surface-border)',
                }}
                className="h-[35px] flex items-center justify-between px-2 shrink-0"
              >
                <div className="flex items-center gap-1 h-full">
                  {(
                    [
                      { id: 'changes', label: 'Changes (4)', icon: 'diff' },
                      { id: 'file', label: 'desktop.main.ts', icon: 'file-code', isFile: true },
                      { id: 'browser', label: 'Browser Preview', icon: 'globe' },
                    ] as const
                  ).map((t) => {
                    const active = activeDetailTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveDetailTab(t.id)}
                        style={{
                          backgroundColor: active ? 'var(--gui3-wb-editor-background)' : 'transparent',
                          color: active ? 'var(--gui3-wb-tab-activeForeground)' : 'var(--gui3-wb-tab-inactiveForeground)',
                        }}
                        className="h-[29px] px-3 rounded-[var(--gui3-wb-cornerRadius-small,4px)] inline-flex items-center gap-1.5 text-[12.5px]"
                      >
                        {'isFile' in t && t.isFile ? (
                          <FileIcon
                            fileName={t.label}
                            isLightTheme={themeMeta.isLight}
                            iconTheme={layout.fileIconTheme}
                          />
                        ) : (
                          <Codicon name={t.icon} size={14} />
                        )}
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 text-[11px] opacity-75">
                  <span title="DESKTOP.md: Main Editor in Agents Window supports exactly 1 editor group (splits disabled)">
                    Single-Group Detail Card
                  </span>
                  <VscIconButton
                    icon="layout-sidebar-right"
                    active={dockedDetailsOpen}
                    title="Toggle Docked Detail Panel"
                    size={14}
                    onClick={() => setDockedDetailsOpen((v) => !v)}
                  />
                </div>
              </div>

              {/* Region 2 & Region 3: Editor Content (strictly empty inner mount!) + Docked Detail Panel */}
              <div className="content flex-1 flex min-w-0 min-h-0 overflow-hidden">
                <div className="editor-container flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
                  {/* Out-of-scope inner editor mount strictly empty per user requirement */}
                  <div className="w-full h-full flex-1" data-editor-mount="ignored-agents-window" />
                </div>

                {dockedDetailsOpen && (
                  <aside
                    style={{
                      width: '230px',
                      backgroundColor: 'var(--gui3-wb-sideBar-background)',
                      borderColor: 'var(--gui3-wb-surface-border)',
                    }}
                    className="border-l flex flex-col shrink-0 overflow-hidden"
                  >
                    <div
                      className="h-[28px] px-3 border-b flex items-center justify-between text-[11.5px] font-semibold"
                      style={{ borderColor: 'var(--gui3-wb-surface-border)' }}
                    >
                      <span>Changed Files (4)</span>
                      <UicTag id="UIC-SES-003" show={layout.showUicIds} />
                    </div>
                    <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5 text-[12px]">
                      {detailChangedFiles.map((f) => (
                        <button
                          key={f.name}
                          type="button"
                          onClick={() => setActiveDetailTab('file')}
                          className="w-full h-[24px] px-2 rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-between hover:bg-[var(--gui3-wb-list-hoverBackground)] text-left"
                        >
                          <span className="flex items-center gap-1.5 min-w-0 truncate">
                            <FileIcon
                              fileName={f.name}
                              isLightTheme={themeMeta.isLight}
                              iconTheme={layout.fileIconTheme}
                            />
                            <span className="truncate">{f.name}</span>
                          </span>
                          <span className="monaco-monospace text-[10.5px] opacity-75 shrink-0 ml-1.5">
                            {f.stats}
                          </span>
                        </button>
                      ))}
                    </div>
                  </aside>
                )}
              </div>
            </main>
          </div>

          {/* Optional Bottom Terminal Panel in Agents Window */}
          {bottomTerminalOpen && (
            <section
              style={{
                height: '190px',
                borderRadius: cardRadius,
                backgroundColor: 'var(--gui3-wb-panel-background)',
                borderColor: 'var(--gui3-wb-surface-border)',
              }}
              className="border flex flex-col shrink-0 overflow-hidden"
            >
              <div
                className="h-[30px] px-3 border-b flex items-center justify-between text-[12px] font-semibold"
                style={{ borderColor: 'var(--gui3-wb-surface-border)' }}
              >
                <span>Terminal (node-pty Desktop Session)</span>
                <VscIconButton
                  icon="close"
                  title="Close Terminal"
                  size={14}
                  onClick={() => setBottomTerminalOpen(false)}
                />
              </div>
              <TerminalSplitPanelView tabsLocation={layout.terminalTabsLocation} />
            </section>
          )}
        </div>

        {/* D. Session Activity Bar Column (Desktop Right Rail per `src/vs/sessions/LAYOUT.md`) */}
        <aside
          style={{
            width: '40px',
            borderRadius: cardRadius,
            backgroundColor: 'var(--gui3-wb-modernActivityBar-background, var(--gui3-wb-activityBar-background))',
            borderColor: 'var(--gui3-wb-surface-border)',
          }}
          className="border flex flex-col items-center justify-between py-2 shrink-0"
        >
          <div className="flex flex-col items-center gap-2">
            <VscIconButton
              icon="diff"
              active={activeDetailTab === 'changes'}
              title="Session Changes"
              size={18}
              onClick={() => setActiveDetailTab('changes')}
            />
            <VscIconButton
              icon="files"
              active={activeDetailTab === 'file'}
              title="Workspace Files"
              size={18}
              onClick={() => setActiveDetailTab('file')}
            />
            <VscIconButton
              icon="globe"
              active={activeDetailTab === 'browser'}
              title="Embedded Browser"
              size={18}
              onClick={() => setActiveDetailTab('browser')}
            />
          </div>
          <VscIconButton
            icon="code"
            title="Switch to Standard Desktop IDE Workbench"
            size={18}
            onClick={onReturnToIde}
          />
        </aside>
      </div>
    </div>
  );
};
