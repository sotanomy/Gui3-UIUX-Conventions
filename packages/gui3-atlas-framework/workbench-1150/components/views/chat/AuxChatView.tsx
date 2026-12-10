import React, { useState } from 'react';
import { Codicon } from '../../../tokens';
import { VscButton, VscIconButton } from '../../primitives';
import { ScrollableArea } from '../../primitives';

/**
 * UIC-CHT-001..040: Authentic VS Code Secondary Side Bar ChatWidget
 * - Welcome prompt pills, collapsible Used References, Thinking disclosure, Tool Confirmation card,
 *   and bottom ChatInputPart composer with context attachment chips, Mode & Model pickers!
 */
export const AuxChatView: React.FC<{ activeFileName: string }> = ({ activeFileName }) => {
  const [refsOpen, setRefsOpen] = useState(false);
  const [thinkingOpen, setThinkingOpen] = useState(false);
  const [toolState, setToolState] = useState<'pending' | 'allowed' | 'skipped'>('pending');
  const [implicitFile, setImplicitFile] = useState(true);
  const [attachments, setAttachments] = useState<string[]>(['layout.ts']);
  const [mode, setMode] = useState<'Ask' | 'Edit' | 'Agent'>('Agent');
  const [model, setModel] = useState('Claude 3.7 Sonnet');
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<Array<{ q: string; a: string }>>([
    {
      q: 'Verify SerializableGrid & MultiEditorTabsControl layout contracts',
      a: 'Checked all 8 workbench parts and sash resize thresholds. Inner div.editor-container > div remains decoupled as an external EditorPane mount.',
    },
  ]);

  const submitPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const q = input.trim();
    setTurns((prev) => [
      ...prev,
      {
        q,
        a: `Processed in ${mode} mode (${model}) with ${attachments.length + (implicitFile ? 1 : 0)} context attachment(s).`,
      },
    ]);
    setInput('');
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Top Chat Sub-Toolbar */}
      <div
        className="px-2.5 h-[26px] border-b flex items-center justify-between text-[11px] shrink-0"
        style={{ borderColor: 'var(--gui3-wb-sideBarSectionHeader-border)' }}
      >
        <span className="truncate opacity-80">Copilot Chat</span>
        <div className="flex items-center gap-0.5">
          <VscIconButton
            icon="add"
            title="New Chat"
            size={13}
            onClick={() => setTurns([])}
          />
          <VscIconButton
            icon="history"
            title="Show Chats..."
            size={13}
            onClick={() =>
              setTurns([
                {
                  q: 'Verify SerializableGrid & MultiEditorTabsControl layout contracts',
                  a: 'Restored recent session from history.',
                },
              ])
            }
          />
        </div>
      </div>

      {/* Chat List / Welcome Surface */}
      <ScrollableArea>
        {turns.length === 0 ? (
          /* UIC-CHT-014: ChatViewWelcomePart */
          <div className="p-5 flex flex-col items-center justify-center text-center gap-3 h-full">
            <Codicon name="sparkle" size={28} style={{ color: 'var(--gui3-wb-focusBorder)' }} />
            <div className="font-semibold text-[13px]">Ask Copilot or run an Agent</div>
            <div className="text-[11px] max-w-xs" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
              Attach workspace files with <code>#file</code>, mention participants with <code>@workspace</code>, or switch between Ask, Edit, and Agent modes.
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              {['/explain layout grid', '@workspace list parts'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setInput(s)}
                  className="px-2 py-1 rounded-[3px] border text-[11px] hover:bg-[var(--gui3-wb-list-hoverBackground)]"
                  style={{ borderColor: 'var(--gui3-wb-widget-border)' }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-3 space-y-3 text-[12px]">
            {turns.map((turn, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className="p-2 rounded-[3px] border"
                  style={{
                    backgroundColor: 'var(--gui3-wb-editor-background)',
                    borderColor: 'var(--gui3-wb-widget-border)',
                  }}
                >
                  {turn.q}
                </div>

                {/* Collapsible Used References & Thinking Sections */}
                <div className="space-y-1.5 pl-1">
                  <button
                    type="button"
                    onClick={() => setRefsOpen((r) => !r)}
                    style={{ minHeight: 24 }}
                    className="flex items-center gap-1 text-[11px] opacity-75 hover:opacity-100"
                  >
                    <Codicon name={refsOpen ? 'chevron-down' : 'chevron-right'} size={13} />
                    <span>Used 2 references</span>
                  </button>
                  {refsOpen && (
                    <div className="pl-4 space-y-0.5 text-[11px] monaco-monospace opacity-75">
                      <div className="flex items-center gap-1"><Codicon name="file-code" size={12} /> {activeFileName}</div>
                      <div className="flex items-center gap-1"><Codicon name="file-code" size={12} /> layout.ts</div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setThinkingOpen((t) => !t)}
                    style={{ minHeight: 24 }}
                    className="flex items-center gap-1 text-[11px] opacity-75 hover:opacity-100"
                  >
                    <Codicon name={thinkingOpen ? 'chevron-down' : 'chevron-right'} size={13} />
                    <span>Thought for 1.2s</span>
                  </button>
                  {thinkingOpen && (
                    <div
                      className="pl-4 text-[11px] leading-relaxed"
                      style={{ color: 'var(--gui3-wb-descriptionForeground)' }}
                    >
                      Inspecting SplitView min/max constraints and EditorGroup header tab strip states.
                    </div>
                  )}

                  <p className="leading-relaxed pt-0.5">{turn.a}</p>

                  {/* Tool Confirmation Card (UIC-CHT-024) */}
                  {idx === 0 && (
                    <div
                      className="p-2.5 rounded-[3px] border space-y-2 mt-1"
                      style={{
                        backgroundColor: 'var(--gui3-wb-editor-background)',
                        borderColor: 'var(--gui3-wb-widget-border)',
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-medium">
                        <Codicon name="terminal" size={13} />
                        <span>Run tool: <code>workbench.verifyLayout</code></span>
                      </div>
                      {toolState === 'pending' ? (
                        <div className="flex items-center gap-1.5">
                          <VscButton onClick={() => setToolState('allowed')}>Continue</VscButton>
                          <VscButton secondary onClick={() => setToolState('skipped')}>Cancel</VscButton>
                        </div>
                      ) : (
                        <div className="text-[11px] opacity-75">
                          {toolState === 'allowed' ? '✔ Executed layout check.' : 'Cancelled.'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollableArea>

      {/* UIC-CHT-005: ChatInputPart Composer */}
      <form
        onSubmit={submitPrompt}
        className="p-2.5 border-t shrink-0"
        style={{ borderColor: 'var(--gui3-wb-sideBarSectionHeader-border)' }}
      >
        <div
          className="rounded-[4px] p-2 space-y-2"
          style={{
            backgroundColor: 'var(--gui3-wb-input-background)',
            border: '1px solid var(--gui3-wb-input-border)',
          }}
        >
          {/* Attachment & Implicit Context Chips (UIC-CHT-006..007) */}
          <div className="flex items-center gap-1 flex-wrap text-[11px]">
            <button
              type="button"
              title="Add Context..."
              onClick={() =>
                setAttachments((prev) =>
                  prev.includes('splitview.ts') ? prev : [...prev, 'splitview.ts']
                )
              }
              className="inline-flex items-center gap-1 px-1.5 h-[18px] rounded-[2px] border hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
              style={{ borderColor: 'var(--gui3-wb-widget-border)' }}
            >
              <Codicon name="attach" size={11} />
              <span>Add Context...</span>
            </button>

            <button
              type="button"
              title="Toggle Implicit Active Editor Context"
              onClick={() => setImplicitFile((v) => !v)}
              className={`inline-flex items-center gap-1 px-1.5 h-[18px] rounded-[2px] border ${
                implicitFile ? '' : 'opacity-50 line-through'
              }`}
              style={{ borderColor: 'var(--gui3-wb-widget-border)' }}
            >
              <Codicon name="file-code" size={11} />
              <span>{activeFileName}</span>
            </button>

            {attachments.map((att) => (
              <span
                key={att}
                className="inline-flex items-center gap-1 px-1.5 h-[18px] rounded-[2px] border"
                style={{ borderColor: 'var(--gui3-wb-widget-border)' }}
              >
                <Codicon name="file-code" size={11} />
                <span>{att}</span>
                <button
                  type="button"
                  onClick={() => setAttachments((p) => p.filter((x) => x !== att))}
                  aria-label={`Remove ${att}`}
                  className="hover:opacity-100 opacity-70"
                >
                  <Codicon name="close" size={10} />
                </button>
              </span>
            ))}
          </div>

          <textarea aria-label="Workbench textarea control"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitPrompt(e);
              }
            }}
            placeholder="Ask Copilot or type / for commands"
            className="w-full bg-transparent text-[12px] outline-none resize-none"
            style={{ color: 'var(--gui3-wb-input-foreground)' }}
          />

          {/* Bottom Mode & Model Pickers + Send Button */}
          <div className="flex items-center justify-between gap-1 text-[11px]">
            <div className="flex items-center gap-1 min-w-0">
              <select aria-label="Workbench select control"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'Ask' | 'Edit' | 'Agent')}
                className="bg-transparent rounded-[2px] px-1 h-[20px] outline-none cursor-pointer hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
              >
                <option value="Agent">Agent</option>
                <option value="Edit">Edit</option>
                <option value="Ask">Ask</option>
              </select>

              <select aria-label="Workbench select control"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="bg-transparent rounded-[2px] px-1 h-[20px] outline-none truncate max-w-[130px] cursor-pointer hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                style={{ color: 'var(--gui3-wb-descriptionForeground)' }}
              >
                <option>Claude 3.7 Sonnet</option>
                <option>GPT-4.1</option>
                <option>Gemini 2.5 Pro</option>
              </select>
            </div>

            <VscIconButton
              icon="send"
              title="Send (Enter)"
              size={14}
              onClick={(e) => submitPrompt(e)}
            />
          </div>
        </div>
      </form>
    </div>
  );
};
