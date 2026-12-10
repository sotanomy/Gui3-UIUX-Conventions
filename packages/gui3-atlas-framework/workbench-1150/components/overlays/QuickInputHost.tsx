import React, { useEffect, useMemo, useRef, useState } from 'react';
import { computeQuickInputSnap } from '../../behaviors';
import { CODEOSS_MECHANICS, Codicon, FileIcon, VSCODE_THEMES } from '../../tokens';
import {
  FileIconThemeId,
  QuickInputAlignment,
  QuickInputPrefix,
  QuickPickEntry,
  ThemeId,
  ViewContainerDescriptor,
} from '../../types';
import { UicTag, VscCountBadge, VscIconButton, VscKeybindingLabel } from '../primitives';

export interface QuickInputHostProps {
  open: boolean;
  initialPrefix: QuickInputPrefix;
  alignment?: QuickInputAlignment;
  currentTheme: ThemeId;
  fileIconTheme?: FileIconThemeId;
  fileEntries: QuickPickEntry[];
  commandEntries: QuickPickEntry[];
  viewContainers: ViewContainerDescriptor[];
  showUicIds?: boolean;
  onPreviewTheme: (theme: ThemeId) => void;
  onCommitTheme: (theme: ThemeId) => void;
  onRunAction: (action: string) => void;
  onClose: () => void;
}

/**
 * UIC-QCK-001..013, UXB-QIK-001..023, UXB-THM-002 (`CodeOSS-UIUX-Cores.xml`) & VS Code `1.150.0`:
 * - Supports `Quick Input Position`: `'top'` (`6px` over Title Bar Command Center) vs `'center'` (`24vh` center line)
 *   from `Customize Layout` (`UXB-SHL-021`).
 * - Draggable header frame with `20px` snap threshold to horizontal center / top anchor & double-click reset (`UXB-QIK-005`).
 * - Grouped 8-theme Color Theme picker (`UXB-THM-002`) with `light themes`, `dark themes`, and `high contrast themes`
 *   separators, pinning `Light 2026` (`Default Light`) and `Dark 2026` (`Default Dark`) at the top of their groups
 *   with 200ms debounced live preview + Escape revert!
 */
export const QuickInputHost: React.FC<QuickInputHostProps> = ({
  open,
  initialPrefix,
  alignment = 'top',
  currentTheme,
  fileIconTheme = 'vs-seti',
  fileEntries,
  commandEntries,
  viewContainers,
  showUicIds,
  onPreviewTheme,
  onCommitTheme,
  onRunAction,
  onClose,
}) => {
  const [value, setValue] = useState<string>(initialPrefix);
  const [focusedIdx, setFocusedIdx] = useState<number>(0);
  const [multiSelect] = useState<boolean>(false);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [dragOffset, setDragOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const dragOriginRef = useRef<{ startX: number; startY: number; origDx: number; origDy: number } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const themeBeforeOpenRef = useRef<ThemeId>(currentTheme);
  const previewTimerRef = useRef<number | null>(null);

  const isLightTheme = VSCODE_THEMES[currentTheme].isLight;

  const clearPreviewTimer = () => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
  };

  const scheduleThemePreview = (theme: ThemeId) => {
    clearPreviewTimer();
    previewTimerRef.current = window.setTimeout(() => {
      onPreviewTheme(theme);
    }, CODEOSS_MECHANICS.themePreviewDebounceMs);
  };

  useEffect(() => {
    if (open) {
      setValue(initialPrefix);
      setFocusedIdx(0);
      setCheckedIds([]);
      setDragOffset({ dx: 0, dy: 0 });
      themeBeforeOpenRef.current = currentTheme;
      requestAnimationFrame(() => inputRef.current?.focus());
    }
    return () => clearPreviewTimer();
  }, [open, initialPrefix]);

  // UXB-THM-002: Grouped by kind (light themes, dark themes, high contrast themes) with 2026 defaults pinned first
  const themeEntries: QuickPickEntry[] = useMemo(
    () => [
      { id: 'th-l26', label: 'Light 2026', description: 'Default Light', groupLabel: 'light themes', themePreviewId: 'light-2026', action: 'set-theme:light-2026', icon: 'symbol-color' },
      { id: 'th-lm', label: 'Light Modern', description: 'Light Modern', themePreviewId: 'light-modern', action: 'set-theme:light-modern', icon: 'symbol-color' },
      { id: 'th-lp', label: 'Light+', description: 'default light', themePreviewId: 'light-plus', action: 'set-theme:light-plus', icon: 'symbol-color' },
      { id: 'th-d26', label: 'Dark 2026', description: 'Default Dark', groupLabel: 'dark themes', themePreviewId: 'dark-2026', action: 'set-theme:dark-2026', icon: 'symbol-color' },
      { id: 'th-dm', label: 'Dark Modern', description: 'Dark Modern', themePreviewId: 'dark-modern', action: 'set-theme:dark-modern', icon: 'symbol-color' },
      { id: 'th-dp', label: 'Dark+', description: 'default dark', themePreviewId: 'dark-plus', action: 'set-theme:dark-plus', icon: 'symbol-color' },
      { id: 'th-hc', label: 'Default High Contrast', description: 'high contrast dark', groupLabel: 'high contrast themes', themePreviewId: 'hc-dark', action: 'set-theme:hc-dark', icon: 'symbol-color' },
      { id: 'th-hcl', label: 'Default High Contrast Light', description: 'high contrast light', themePreviewId: 'hc-light', action: 'set-theme:hc-light', icon: 'symbol-color' },
    ],
    []
  );

  const helpEntries: QuickPickEntry[] = useMemo(
    () => [
      { id: 'hlp-file', label: 'Go to File', description: 'Search files by name', shortcut: ['Ctrl', 'P'], action: 'prefix:' },
      { id: 'hlp-cmd', label: 'Show and Run Commands', description: '>', shortcut: ['F1'], action: 'prefix:>' },
      { id: 'hlp-view', label: 'Open View', description: 'view ', action: 'prefix:view ' },
      { id: 'hlp-ws-sym', label: 'Go to Symbol in Workspace', description: '#', shortcut: ['Ctrl', 'T'], action: 'prefix:#' },
      { id: 'hlp-sym', label: 'Go to Symbol in Editor', description: '@', action: 'prefix:@' },
      { id: 'hlp-line', label: 'Go to Line/Column', description: ':', shortcut: ['Ctrl', 'G'], action: 'prefix::' },
      { id: 'hlp-theme', label: 'Select Color Theme', description: 'theme:', shortcut: ['Ctrl+K', 'Ctrl+T'], action: 'prefix:theme:' },
    ],
    []
  );

  const symbolEntries: QuickPickEntry[] = useMemo(
    () => [
      { id: 'sym-wb', label: 'Workbench', description: 'src/vs/workbench/browser/workbench.ts', icon: 'symbol-class', action: 'focus-part:workbench.parts.editor' },
      { id: 'sym-grid', label: 'SerializableGrid', description: 'src/vs/base/browser/ui/grid/grid.ts', icon: 'symbol-class', action: 'focus-part:workbench.parts.editor' },
      { id: 'sym-tabs', label: 'MultiEditorTabsControl', description: 'src/vs/workbench/browser/parts/editor/multiEditorTabsControl.ts', icon: 'symbol-method', action: 'focus-part:workbench.parts.editor' },
      { id: 'sym-tree', label: 'CompressibleObjectTree', description: 'src/vs/base/browser/ui/tree/objectTree.ts', icon: 'symbol-property', action: 'focus-part:workbench.parts.sidebar' },
    ],
    []
  );

  const viewPickerEntries: QuickPickEntry[] = useMemo(
    () =>
      viewContainers.map((vc) => ({
        id: `vp-qik-${vc.id}`,
        label: vc.title,
        description:
          vc.region === 'sidebar'
            ? 'Primary Side Bar'
            : vc.region === 'panel'
            ? 'Panel'
            : 'Secondary Side Bar',
        icon: vc.icon,
        action: `open-vc:${vc.region}:${vc.id}`,
      })),
    [viewContainers]
  );

  const { activePool, queryTerm, isThemePicker, isFilePicker } = useMemo(() => {
    const raw = value;
    if (raw.startsWith('theme:')) {
      return { activePool: themeEntries, queryTerm: raw.slice(6).trim(), isThemePicker: true, isFilePicker: false };
    }
    if (raw.startsWith('>')) {
      return { activePool: commandEntries, queryTerm: raw.slice(1).trim(), isThemePicker: false, isFilePicker: false };
    }
    if (raw.startsWith('?')) {
      return { activePool: helpEntries, queryTerm: raw.slice(1).trim(), isThemePicker: false, isFilePicker: false };
    }
    if (raw.startsWith('view ')) {
      return { activePool: viewPickerEntries, queryTerm: raw.slice(5).trim(), isThemePicker: false, isFilePicker: false };
    }
    if (raw.startsWith('@') || raw.startsWith('#')) {
      return { activePool: symbolEntries, queryTerm: raw.slice(1).trim(), isThemePicker: false, isFilePicker: false };
    }
    if (raw.startsWith(':')) {
      const lineNum = parseInt(raw.slice(1).trim(), 10) || 1;
      return {
        activePool: [
          {
            id: 'goto-ln',
            label: `Go to line ${lineNum} and character 1`,
            description: 'Press Enter to jump',
            icon: 'arrow-right',
            action: `goto-line:${lineNum}`,
          },
        ],
        queryTerm: '',
        isThemePicker: false,
        isFilePicker: false,
      };
    }

    const trimmed = raw.trim();
    const combinedFiles = trimmed
      ? fileEntries
      : [
          {
            id: 'hlp-quick-cmd',
            label: 'Show and Run Commands >',
            shortcut: ['F1'],
            icon: 'terminal-cmd',
            action: 'prefix:>',
          },
          ...fileEntries,
        ];
    return { activePool: combinedFiles, queryTerm: trimmed, isThemePicker: false, isFilePicker: true };
  }, [value, themeEntries, commandEntries, helpEntries, viewPickerEntries, symbolEntries, fileEntries]);

  const filtered = useMemo(() => {
    if (!queryTerm) return activePool;
    const q = queryTerm.toLowerCase();
    return activePool.filter(
      (it) =>
        it.label.toLowerCase().includes(q) ||
        (it.description && it.description.toLowerCase().includes(q))
    );
  }, [activePool, queryTerm]);

  const handleDismiss = () => {
    clearPreviewTimer();
    if (isThemePicker) {
      onPreviewTheme(themeBeforeOpenRef.current);
    }
    onClose();
  };

  const executeItem = (item: QuickPickEntry) => {
    clearPreviewTimer();
    if (item.action.startsWith('prefix:')) {
      setValue(item.action.slice(7));
      setFocusedIdx(0);
      return;
    }
    if (item.themePreviewId) {
      onCommitTheme(item.themePreviewId);
      onClose();
      return;
    }
    if (multiSelect) {
      setCheckedIds((prev) =>
        prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
      );
      return;
    }
    onClose();
    onRunAction(item.action);
  };

  if (!open) return null;

  const renderHighlighted = (text: string, focused: boolean) => {
    if (!queryTerm) return text;
    const idx = text.toLowerCase().indexOf(queryTerm.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span
          className="font-semibold"
          style={{
            color: focused
              ? 'var(--gui3-wb-quickInputList-focusHighlightForeground, var(--gui3-wb-list-highlightForeground))'
              : 'var(--gui3-wb-list-highlightForeground)',
          }}
        >
          {text.slice(idx, idx + queryTerm.length)}
        </span>
        {text.slice(idx + queryTerm.length)}
      </>
    );
  };

  const baseTop = alignment === 'center' ? '22vh' : '6px';

  return (
    <div
      style={{ zIndex: CODEOSS_MECHANICS.quickInputZIndex, paddingTop: baseTop }}
      className="fixed inset-0 flex justify-center items-start px-3 select-none"
    >
      <div className="fixed inset-0" onClick={handleDismiss} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Input"
        className="vsc-frosted-overlay vsc-frosted-quickinput relative z-10 rounded-[var(--gui3-wb-cornerRadius-large,8px)] border overflow-hidden"
        style={{
          width: `min(${Math.round(CODEOSS_MECHANICS.quickInputWidthRatio * 100)}vw, ${CODEOSS_MECHANICS.quickInputMaxWidthPx}px)`,
          transform:
            dragOffset.dx !== 0 || dragOffset.dy !== 0
              ? `translate(${dragOffset.dx}px, ${dragOffset.dy}px)`
              : undefined,
          backgroundColor: 'var(--gui3-wb-quickInput-background)',
          color: 'var(--gui3-wb-quickInput-foreground)',
          borderColor: 'var(--gui3-wb-widget-border, var(--gui3-wb-surface-border))',
          boxShadow: 'var(--gui3-wb-shadow-xl)',
        }}
      >
        {/* Top Input Row + UXB-QIK-005 Draggable Handle (20px snap & double-click reset) */}
        <div
          onDoubleClick={() => setDragOffset({ dx: 0, dy: 0 })}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'BUTTON') {
              return;
            }
            e.currentTarget.setPointerCapture(e.pointerId);
            dragOriginRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              origDx: dragOffset.dx,
              origDy: dragOffset.dy,
            };
          }}
          onPointerMove={(e) => {
            if (!dragOriginRef.current) return;
            const rawDx = dragOriginRef.current.origDx + (e.clientX - dragOriginRef.current.startX);
            const rawDy = dragOriginRef.current.origDy + (e.clientY - dragOriginRef.current.startY);
            const snapped = computeQuickInputSnap(
              Math.max(-360, Math.min(360, rawDx)),
              Math.max(-180, Math.min(360, rawDy))
            );
            setDragOffset(snapped);
          }}
          onPointerUp={() => {
            dragOriginRef.current = null;
          }}
          title="Drag Quick Input (Snaps within 20px; double-click to reset position)"
          className="p-[6px] pb-[4px] flex items-center gap-1.5 cursor-grab active:cursor-grabbing"
        >
          <div
            className="flex-1 flex items-center h-[26px] px-[6px] rounded-[var(--gui3-wb-cornerRadius-small,4px)] cursor-text"
            style={{
              backgroundColor: 'var(--gui3-wb-input-background)',
              border: '1px solid var(--gui3-wb-focusBorder)',
            }}
          >
            <input
              ref={inputRef}
              type="text"
              aria-label="Quick Open Search"
              autoFocus
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setFocusedIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  handleDismiss();
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  const next = (focusedIdx + 1) % Math.max(1, filtered.length);
                  setFocusedIdx(next);
                  const previewTh = filtered[next]?.themePreviewId;
                  if (previewTh) scheduleThemePreview(previewTh);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  const prev =
                    (focusedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
                  setFocusedIdx(prev);
                  const previewTh = filtered[prev]?.themePreviewId;
                  if (previewTh) scheduleThemePreview(previewTh);
                } else if (e.key === 'Enter' && filtered[focusedIdx]) {
                  e.preventDefault();
                  executeItem(filtered[focusedIdx]);
                }
              }}
              placeholder={
                isThemePicker
                  ? 'Select Color Theme (Up/Down keys live-preview, Esc reverts)'
                  : 'Search files by name (append : to go to line or @ to go to symbol)'
              }
              className="flex-1 min-w-0 bg-transparent outline-none text-[13px]"
              style={{ color: 'var(--gui3-wb-input-foreground)' }}
            />
            {multiSelect && checkedIds.length > 0 && <VscCountBadge count={checkedIds.length} />}
          </div>

          <UicTag id="UIC-QCK-001" show={showUicIds} />
        </div>

        {/* List Rows (22px pitch, 4px inset, max-height 440px) */}
        <div
          role="listbox"
          aria-label="Quick Input Results"
          tabIndex={0}
          style={{ maxHeight: `${CODEOSS_MECHANICS.quickInputListMaxHeightPx}px` }}
          className="overflow-y-auto py-[4px]"
        >
          {filtered.length === 0 ? (
            <div className="px-3 py-1.5 text-[13px]" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
              No matching results
            </div>
          ) : (
            filtered.map((item, idx) => {
              const focused = idx === focusedIdx;
              const isChecked = checkedIds.includes(item.id);
              const rowHeight = item.detail
                ? CODEOSS_MECHANICS.quickInputDetailRowHeightPx
                : CODEOSS_MECHANICS.quickInputRowHeightPx;
              const isActualFileRow = isFilePicker && item.action.startsWith('open-file:');
              const showGroupDivider = Boolean(item.groupLabel && idx > 0);

              return (
                <React.Fragment key={item.id}>
                  {showGroupDivider && (
                    <div
                      role="none"
                      aria-hidden="true"
                      className="mx-[8px] my-[3px] h-px"
                      style={{ backgroundColor: 'var(--gui3-wb-pickerGroup-border)' }}
                    />
                  )}
                  <div
                    role="option"
                    aria-selected={focused}
                    onMouseEnter={() => {
                      setFocusedIdx(idx);
                      if (item.themePreviewId) scheduleThemePreview(item.themePreviewId);
                    }}
                    onClick={() => executeItem(item)}
                    className="group mx-[4px] px-2 rounded-[var(--gui3-wb-cornerRadius-small,4px)] flex items-center justify-between text-[13px] leading-[22px] cursor-pointer"
                    style={{
                      minHeight: `${rowHeight}px`,
                      backgroundColor: focused ? 'var(--gui3-wb-quickInputList-focusBackground)' : 'transparent',
                      color: focused ? 'var(--gui3-wb-quickInputList-focusForeground)' : 'var(--gui3-wb-quickInput-foreground)',
                    }}
                  >
                    <div className="flex items-center gap-[6px] min-w-0 truncate">
                      {multiSelect && (
                        <input aria-label="Workbench input control"
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className="pointer-events-none"
                        />
                      )}
                      {isActualFileRow ? (
                        <FileIcon
                          fileName={item.label}
                          isLightTheme={isLightTheme}
                          iconTheme={fileIconTheme}
                        />
                      ) : (
                        item.icon && <Codicon name={item.icon} size={15} />
                      )}
                      <span className="truncate">{renderHighlighted(item.label, focused)}</span>
                      {item.description && (
                        <span
                          className="text-[11px] truncate opacity-80"
                          style={{
                            color: focused ? 'inherit' : 'var(--gui3-wb-descriptionForeground)',
                          }}
                        >
                          {renderHighlighted(item.description, focused)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 ml-3 shrink-0">
                      {item.groupLabel && (
                        <span
                          className="text-[11px] font-medium"
                          style={{
                            color: focused
                              ? 'var(--gui3-wb-quickInputList-focusForeground)'
                              : 'var(--gui3-wb-pickerGroup-foreground)',
                          }}
                        >
                          {item.groupLabel}
                        </span>
                      )}
                      {item.buttons && (
                        <div
                          className="hidden group-hover:flex items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {item.buttons.map((btn) => (
                            <VscIconButton
                              key={btn.tooltip}
                              icon={btn.icon}
                              title={btn.tooltip}
                              size={14}
                              onClick={() => {
                                onClose();
                                onRunAction(btn.action);
                              }}
                            />
                          ))}
                        </div>
                      )}
                      {item.shortcut && <VscKeybindingLabel chords={item.shortcut} />}
                    </div>
                  </div>
                </React.Fragment>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
