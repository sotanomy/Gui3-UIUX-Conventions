import React, { useState } from 'react';
import {
  CODEOSS_BEHAVIOR_DOMAINS,
  CODEOSS_MECHANICS,
  CODEOSS_PINNED_COMMIT,
  Codicon,
  VSCODE_BASE_SIZE_TOKENS,
  VSCODE_RELEASE_COMMIT,
  VSCODE_RELEASE_TAG,
} from '../../tokens';
import { UicTag, VscButton, VscKeybindingLabel, VscSplitButton } from './ButtonsAndBadges';
import { VscFindInput, VscInputBox, VscSelectBox, VscTriStateCheckbox } from './InputControls';

const FEATURED_CODICONS: Array<{ name: string; hex: string }> = [
  { name: 'code', hex: '0xEAC4' },
  { name: 'files', hex: '0xEAF0' },
  { name: 'search', hex: '0xEA6D' },
  { name: 'source-control', hex: '0xEA68' },
  { name: 'debug-alt', hex: '0xEB91' },
  { name: 'debug-console', hex: '0xEB9B' },
  { name: 'extensions', hex: '0xEAE6' },
  { name: 'beaker', hex: '0xEA79' },
  { name: 'remote-explorer', hex: '0xEB39' },
  { name: 'plug', hex: '0xEB2D' },
  { name: 'chat-sparkle', hex: '0xEC1A' },
  { name: 'comment-discussion', hex: '0xEAC7' },
  { name: 'account', hex: '0xEB99' },
  { name: 'settings-gear', hex: '0xEB51' },
  { name: 'layout', hex: '0xEBEB' },
  { name: 'layout-sidebar-left', hex: '0xEBF3' },
  { name: 'layout-panel', hex: '0xEBF2' },
  { name: 'layout-sidebar-right', hex: '0xEBF4' },
  { name: 'split-horizontal', hex: '0xEB56' },
  { name: 'split-vertical', hex: '0xEB57' },
  { name: 'terminal', hex: '0xEA85' },
  { name: 'output', hex: '0xEB9D' },
  { name: 'git-commit', hex: '0xEAFC' },
  { name: 'sparkle', hex: '0xEC10' },
  { name: 'pinned', hex: '0xEBA0' },
  { name: 'bell-dot', hex: '0xEB9A' },
  { name: 'case-sensitive', hex: '0xEAB1' },
  { name: 'whole-word', hex: '0xEA7E' },
  { name: 'regex', hex: '0xEB38' },
  { name: 'symbol-class', hex: '0xEB5B' },
  { name: 'symbol-method', hex: '0xEA8C' },
  { name: 'file-code', hex: '0xEAE9' },
];

const DESKTOP_EVIDENCE_DOSSIER = [
  { id: 'ev_dsk_01', tool: 'REA analyze_javascript_application', claim: 'Desktop entrypoint ./out/main.js + Node 24.22.3 + 13 native .node addons (node-pty, @parcel/watcher, @vscode/sqlite3)' },
  { id: 'ev_dsk_02', tool: 'Craft Anything runtime_ui_read', claim: 'Desktop default theme Dark 2026 (#191A1B shell, #121314 editor), classic menubar, 138px (3x46px) Win/Linux & 70px macOS controls' },
  { id: 'ev_dsk_03', tool: 'REA inspect_artifact (sessions)', claim: 'VS Code 1.150.0 DesktopWorkbench Agents Window (src/vs/sessions/DESKTOP.md) omits Activity/Status Bar & locks 1 editor group' },
  { id: 'ev_dsk_04', tool: 'Craft Anything js_electron_page_show', claim: 'Detachable Auxiliary Editor Windows (UXB-WIN-001..006) with Always-on-Top pin, Compact mode & merge-on-close' },
  { id: 'ev_dsk_05', tool: 'Craft Anything + frostedGlass.css', claim: 'Desktop Modern UI frosted glass overlays (92% color-mix + 12px backdrop-filter) on Quick Input, menus, dialogs & notifications' },
];

export const BaseControlsShowcase: React.FC<{ onTriggerToast: (msg: string) => void }> = ({
  onTriggerToast,
}) => {
  const [iconFilter, setIconFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<{ name: string; hex: string }>(FEATURED_CODICONS[1]);
  const [inputVal, setInputVal] = useState('valid-folder-name');
  const [findVal, setFindVal] = useState('SplitView');
  const [matchCase, setMatchCase] = useState(true);
  const [wholeWord, setWholeWord] = useState(false);
  const [regex, setRegex] = useState(false);
  const [selectVal, setSelectVal] = useState('multiple');
  const [triState, setTriState] = useState<'checked' | 'unchecked' | 'mixed'>('mixed');
  const [segRadio, setSegRadio] = useState<'center' | 'justify' | 'left' | 'right'>('center');

  const visibleIcons = FEATURED_CODICONS.filter(
    (ic) => !iconFilter.trim() || ic.name.includes(iconFilter.trim().toLowerCase())
  );

  const visibleDomains = CODEOSS_BEHAVIOR_DOMAINS.filter(
    (d) =>
      !domainFilter.trim() ||
      d.code.toLowerCase().includes(domainFilter.trim().toLowerCase()) ||
      d.title.toLowerCase().includes(domainFilter.trim().toLowerCase())
  );

  return (
    <div className="p-3.5 space-y-4 text-[12px]">
      <div
        className="flex items-center justify-between border-b pb-2"
        style={{ borderColor: 'var(--gui3-wb-widget-border)' }}
      >
        <div>
          <div className="font-semibold text-[13px]">
            Desktop VS Code {VSCODE_RELEASE_TAG} (Craft Anything + REA)
          </div>
          <div className="text-[11px]" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
            583 behaviours • 919 mechanics • 36 size/spacing tokens • {VSCODE_RELEASE_COMMIT.slice(0, 7)} / {CODEOSS_PINNED_COMMIT.slice(0, 7)}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <UicTag id="UIC-TOK-004" show />
          <UicTag id="UIC-TOK-007" show />
          <UicTag id="UIC-TOK-018" show />
        </div>
      </div>

      {/* Craft Anything & REA Desktop VS Code 1.150.0 Evidence Ledger */}
      <div
        className="rounded-[var(--gui3-wb-cornerRadius-small,4px)] border p-2.5 space-y-1.5 text-[11px]"
        style={{
          borderColor: 'var(--gui3-wb-widget-border)',
          backgroundColor: 'var(--gui3-wb-editorWidget-background)',
        }}
      >
        <div className="font-semibold flex items-center justify-between">
          <span>Craft Anything + REA Desktop 1.150.0 Evidence Ledger</span>
          <span className="monaco-monospace text-[10px] opacity-70">Observed + Derived</span>
        </div>
        <div className="divide-y space-y-1" style={{ borderColor: 'var(--gui3-wb-widget-border)' }}>
          {DESKTOP_EVIDENCE_DOSSIER.map((ev) => (
            <div key={ev.id} className="pt-1">
              <div className="flex items-center justify-between monaco-monospace text-[10px] opacity-80">
                <span>{ev.id}</span>
                <span>{ev.tool}</span>
              </div>
              <div className="text-[11px] leading-snug pt-0.5">{ev.claim}</div>
            </div>
          ))}
        </div>
      </div>

      {/* VS Code 1.150.0 Base & Semantic Size/Spacing/Corner-Radius CSS Tokens */}
      <div
        className="rounded-[var(--gui3-wb-cornerRadius-small,4px)] border p-2.5 space-y-1.5 text-[11px]"
        style={{
          borderColor: 'var(--gui3-wb-widget-border)',
          backgroundColor: 'var(--gui3-wb-editorWidget-background)',
        }}
      >
        <div className="font-semibold flex items-center justify-between">
          <span>VS Code 1.150.0 Registered Size &amp; Position Tokens</span>
          <span className="monaco-monospace text-[10px] opacity-70">baseSizes.ts + semanticSizes.ts</span>
        </div>
        <div className="max-h-[112px] overflow-y-auto divide-y monaco-monospace text-[10.5px]" style={{ borderColor: 'var(--gui3-wb-widget-border)' }}>
          {Object.entries(VSCODE_BASE_SIZE_TOKENS).map(([tokenName, tokenValue]) => (
            <div key={tokenName} className="py-0.5 px-1 flex items-center justify-between">
              <span className="truncate">{tokenName}</span>
              <span className="opacity-75 ml-2 shrink-0">{tokenValue}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CodeOSS-UIUX-Cores 29-Domain Catalog & Pinned Mechanics Browser */}
      <div
        className="rounded-[var(--gui3-wb-cornerRadius-small,4px)] border p-2.5 space-y-2 text-[11px]"
        style={{
          borderColor: 'var(--gui3-wb-widget-border)',
          backgroundColor: 'var(--gui3-wb-editorWidget-background)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold flex items-center gap-1.5">
            <Codicon name="verified-filled" size={14} />
            <span>CodeOSS-UIUX-Cores (29 Domains • 583 Behaviours)</span>
          </span>
          <span className="monaco-monospace text-[10px] opacity-70">
            Sash {CODEOSS_MECHANICS.sashHoverDelayMs}ms • Hover {CODEOSS_MECHANICS.hoverDelayMs}ms
          </span>
        </div>

        <input aria-label="Workbench input control"
          type="text"
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          placeholder="Filter 29 UXB domains (e.g. WIN, TTL, SPL, TAB, QIK, FOC, CHT)..."
          className="w-full h-[22px] px-2 text-[11px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] outline-none"
          style={{
            backgroundColor: 'var(--gui3-wb-input-background)',
            color: 'var(--gui3-wb-input-foreground)',
            border: '1px solid var(--gui3-wb-input-border)',
          }}
        />

        <div className="max-h-[132px] overflow-y-auto divide-y" style={{ borderColor: 'var(--gui3-wb-widget-border)' }}>
          {visibleDomains.map((dom) => (
            <button
              key={dom.code}
              type="button"
              onClick={() =>
                onTriggerToast(
                  `Domain ${String(dom.order).padStart(3, '0')} (${dom.code}): ${dom.title} — ${dom.behaviors} behaviours (${dom.sampleId})`
                )
              }
              className="w-full h-[22px] px-1.5 flex items-center justify-between text-left hover:bg-[var(--gui3-wb-list-hoverBackground)]"
            >
              <span className="truncate">
                <strong className="monaco-monospace mr-1.5">{dom.code}</strong>
                {dom.title}
              </span>
              <span className="monaco-monospace text-[10px] opacity-70 ml-2 shrink-0">
                {dom.behaviors} UXB
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* UIC-CTL-021: Official @vscode/codicons IconSelectBox Font Inspector */}
      <div
        className="rounded-[var(--gui3-wb-cornerRadius-small,4px)] border p-2.5 space-y-2"
        style={{
          borderColor: 'var(--gui3-wb-widget-border)',
          backgroundColor: 'var(--gui3-wb-editorWidget-background)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider opacity-85">
            IconSelectBox — Official @vscode/codicons Font
          </span>
          <span className="monaco-monospace text-[10px] opacity-70">
            .codicon-{selectedIcon.name} ({selectedIcon.hex})
          </span>
        </div>

        <input aria-label="Workbench input control"
          type="text"
          value={iconFilter}
          onChange={(e) => setIconFilter(e.target.value)}
          placeholder="Filter codicon class (e.g. layout, plug, chat, debug)..."
          className="w-full h-[22px] px-2 text-[11px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] outline-none"
          style={{
            backgroundColor: 'var(--gui3-wb-input-background)',
            color: 'var(--gui3-wb-input-foreground)',
            border: '1px solid var(--gui3-wb-input-border)',
          }}
        />

        <div className="grid grid-cols-8 gap-1 pt-0.5">
          {visibleIcons.map((ic) => {
            const active = selectedIcon.name === ic.name;
            return (
              <button
                key={ic.name}
                type="button"
                title={`codicon codicon-${ic.name} (${ic.hex})`}
                onClick={() => {
                  setSelectedIcon(ic);
                  onTriggerToast(`Selected official @vscode/codicons class: "codicon codicon-${ic.name}" (${ic.hex})`);
                }}
                className="h-[28px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-center hover:bg-[var(--gui3-wb-toolbar-hoverBackground)]"
                style={{
                  border: active
                    ? '1px solid var(--gui3-wb-focusBorder)'
                    : '1px solid transparent',
                  backgroundColor: active
                    ? 'var(--gui3-wb-inputOption-activeBackground)'
                    : undefined,
                }}
              >
                <Codicon name={ic.name} size={16} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Button & SplitButton */}
      <div className="space-y-1.5">
        <div className="text-[11px] uppercase tracking-wider opacity-75">
          Button &amp; ButtonWithDropdown (UIC-CTL-002..005)
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <VscButton icon="check" onClick={() => onTriggerToast('Primary Button clicked (UIC-CTL-002)')}>
            Primary
          </VscButton>
          <VscButton secondary icon="refresh" onClick={() => onTriggerToast('Secondary Button clicked')}>
            Secondary
          </VscButton>
          <VscSplitButton
            label="Commit"
            icon="source-control"
            options={['Commit Staged', 'Commit All', 'Commit (Amend)']}
            onPrimary={() => onTriggerToast('SplitButton primary action executed')}
            onSelectOption={(opt) => onTriggerToast(`SplitButton dropdown selected: ${opt}`)}
          />
        </div>
      </div>

      {/* InputBox with live validation popup */}
      <div className="space-y-1.5 pb-2">
        <div className="text-[11px] uppercase tracking-wider opacity-75">
          InputBox with Validation Popup (UXB-CTL-001 — type &quot;/&quot; to trigger error)
        </div>
        <VscInputBox
          value={inputVal}
          onChange={setInputVal}
          placeholder="Enter resource identifier..."
          validate={(v) => {
            if (!v.trim()) return 'A value must be provided.';
            if (v.includes('/') || v.includes('\\')) return 'Identifier cannot contain path separators.';
            return null;
          }}
        />
      </div>

      {/* FindInput */}
      <div className="space-y-1.5">
        <div className="text-[11px] uppercase tracking-wider opacity-75">
          FindInput Option Toggles (UXB-CTL-004 — 22px reserved toggle width)
        </div>
        <VscFindInput
          value={findVal}
          onChange={setFindVal}
          matchCase={matchCase}
          wholeWord={wholeWord}
          regex={regex}
          onToggleCase={() => setMatchCase((c) => !c)}
          onToggleWord={() => setWholeWord((w) => !w)}
          onToggleRegex={() => setRegex((r) => !r)}
        />
      </div>

      {/* Custom SelectBox & Tri-State Checkbox */}
      <div className="space-y-2.5 pt-1">
        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-wider opacity-75">SelectBoxList (UXB-CTL-010 — 22px rows)</div>
          <VscSelectBox
            value={selectVal}
            onChange={setSelectVal}
            options={[
              { value: 'multiple', label: 'multiple (Scrollable Tabs)', description: 'Each editor opens in its own tab along a scrollable tab strip.' },
              { value: 'wrap', label: 'wrap (Multi-Line Wrapped)', description: 'Tabs wrap onto additional rows instead of scrolling horizontally.' },
              { value: 'single', label: 'single (Active Label Only)', description: 'Shows only the active editor title and action bar.' },
            ]}
          />
        </div>

        <div className="space-y-1">
          <div className="text-[11px] uppercase tracking-wider opacity-75">TriStateCheckbox (UXB-CTL-006 — 18px box)</div>
          <VscTriStateCheckbox
            state={triState}
            onChange={setTriState}
            label={`Selection state: ${triState}`}
          />
        </div>
      </div>

      {/* Segmented Radio & Keybinding Labels */}
      <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
        <div
          className="inline-flex rounded-[var(--gui3-wb-cornerRadius-small,4px)] p-0.5 border"
          style={{
            backgroundColor: 'var(--gui3-wb-input-background)',
            borderColor: 'var(--gui3-wb-input-border)',
          }}
        >
          {(['left', 'center', 'right', 'justify'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSegRadio(opt)}
              className="px-2 py-0.5 text-[11px] capitalize rounded-[var(--gui3-wb-cornerRadius-xSmall,2px)]"
              style={{
                backgroundColor: segRadio === opt ? 'var(--gui3-wb-button-background)' : 'transparent',
                color: segRadio === opt ? 'var(--gui3-wb-button-foreground)' : 'var(--gui3-wb-foreground)',
              }}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <VscKeybindingLabel chords={['Ctrl+K', 'Z']} />
          <VscKeybindingLabel chords={['F6']} />
        </div>
      </div>
    </div>
  );
};
