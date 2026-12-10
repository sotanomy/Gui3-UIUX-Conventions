import React, { useEffect, useRef, useState } from 'react';
import { CODEOSS_MECHANICS, Codicon } from '../../tokens';
import { ContextMenuRequest, MenuEntry } from '../../types';
import { UicTag } from '../primitives';

export interface ContextMenuHostProps {
  request: ContextMenuRequest | null;
  showAltMnemonics?: boolean;
  showUicIds?: boolean;
  onSelectAction: (action: string) => void;
  onClose: () => void;
}

const renderLabelWithMnemonic = (label: string, mnemonic?: string, showUnderline?: boolean) => {
  if (!mnemonic || !showUnderline) return label;
  const idx = label.toLowerCase().indexOf(mnemonic.toLowerCase());
  if (idx === -1) return label;
  return (
    <>
      {label.slice(0, idx)}
      <span className="underline">{label[idx]}</span>
      {label.slice(idx + 1)}
    </>
  );
};

const MenuPanelLevel: React.FC<{
  entries: MenuEntry[];
  showAltMnemonics: boolean;
  flipLeft: boolean;
  onSelectAction: (action: string) => void;
  onClose: () => void;
}> = ({ entries, showAltMnemonics, flipLeft, onSelectAction, onClose }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const [openSubIdx, setOpenSubIdx] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  return (
    <>
      {entries.map((entry, idx) => {
        if (entry.separator) {
          return (
            <div
              key={entry.id}
              role="separator"
              className="my-[5px] mx-0 h-px"
              style={{ backgroundColor: 'var(--gui3-wb-menu-separatorBackground)' }}
            />
          );
        }

        const isHighlighted = hoveredIdx === idx || openSubIdx === idx;

        return (
          <div
            key={entry.id}
            className="relative px-[4px]"
            onMouseEnter={() => {
              setHoveredIdx(idx);
              clearTimer();
              if (entry.submenu && !entry.disabled) {
                timerRef.current = window.setTimeout(() => {
                  setOpenSubIdx(idx);
                }, CODEOSS_MECHANICS.submenuHoverOpenDelayMs);
              } else {
                setOpenSubIdx(null);
              }
            }}
            onMouseLeave={() => {
              if (openSubIdx !== idx) {
                setHoveredIdx(-1);
              }
            }}
          >
            <button
              type="button"
              role="menuitem"
              disabled={entry.disabled}
              onClick={() => {
                if (entry.disabled) return;
                if (entry.submenu) {
                  clearTimer();
                  setOpenSubIdx(idx);
                  return;
                }
                onClose();
                if (entry.action) onSelectAction(entry.action);
              }}
              className="w-full h-[24px] px-[10px] flex items-center justify-between text-[13px] leading-[24px] rounded-[var(--gui3-wb-cornerRadius-medium,6px)] cursor-pointer disabled:cursor-default disabled:opacity-45"
              style={{
                backgroundColor:
                  isHighlighted && !entry.disabled
                    ? 'var(--gui3-wb-menu-selectionBackground, var(--gui3-wb-list-hoverBackground))'
                    : 'transparent',
                color:
                  isHighlighted && !entry.disabled
                    ? 'var(--gui3-wb-menu-selectionForeground, #ffffff)'
                    : 'var(--gui3-wb-menu-foreground)',
                outline:
                  isHighlighted && !entry.disabled
                    ? '1px solid var(--gui3-wb-menu-selectionBorder, transparent)'
                    : undefined,
                outlineOffset: '-1px',
              }}
            >
              <div className="flex items-center gap-[8px] min-w-0 truncate">
                <span className="w-[14px] flex items-center justify-center shrink-0">
                  {entry.checked && <Codicon name="check" size={14} />}
                </span>
                <span className="truncate">
                  {renderLabelWithMnemonic(entry.label, entry.mnemonic, showAltMnemonics)}
                </span>
              </div>

              <div className="flex items-center gap-2 ml-6 shrink-0">
                {entry.shortcut && (
                  <span className="text-[12px] opacity-70">{entry.shortcut.join(' ')}</span>
                )}
                {entry.submenu && <Codicon name="chevron-right" size={14} />}
              </div>
            </button>

            {entry.submenu && openSubIdx === idx && (
              <div
                role="menu"
                style={{
                  backgroundColor: 'var(--gui3-wb-menu-background)',
                  color: 'var(--gui3-wb-menu-foreground)',
                  borderColor: 'var(--gui3-wb-menu-border)',
                  boxShadow: 'var(--gui3-wb-shadow-lg)',
                  [flipLeft ? 'right' : 'left']: 'calc(100% - 4px)',
                  top: '-4px',
                }}
                className="vsc-frosted-overlay vsc-frosted-menu absolute z-50 min-w-[210px] py-[4px] rounded-[var(--gui3-wb-cornerRadius-large,8px)] border select-none"
              >
                <MenuPanelLevel
                  entries={entry.submenu}
                  showAltMnemonics={showAltMnemonics}
                  flipLeft={flipLeft}
                  onSelectAction={onSelectAction}
                  onClose={onClose}
                />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

export const ContextMenuHost: React.FC<ContextMenuHostProps> = ({
  request,
  showAltMnemonics = false,
  showUicIds,
  onSelectAction,
  onClose,
}) => {
  useEffect(() => {
    if (!request) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [request, onClose]);

  if (!request) return null;

  const menuWidth = 246;
  const approxHeight =
    request.entries.reduce((acc, e) => acc + (e.separator ? 11 : 24), 0) + 10;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const left = Math.max(6, Math.min(request.x, vw - menuWidth - 8));
  const maxAllowedBottom = vh - CODEOSS_MECHANICS.menuBottomMarginPx;
  const top = Math.max(
    6,
    request.y + approxHeight > maxAllowedBottom
      ? Math.max(6, request.y - approxHeight)
      : request.y
  );
  const flipSubmenuLeft = left + menuWidth * 2 > vw;

  return (
    <>
      <div
        style={{ zIndex: CODEOSS_MECHANICS.contextViewZIndex - 1 }}
        className="fixed inset-0"
        onClick={onClose}
        onContextMenu={(e) => {
          e.preventDefault();
          onClose();
        }}
      />
      <div
        role="menu"
        aria-label={request.ariaLabel || 'Context Menu'}
        style={{
          left: `${left}px`,
          top: `${top}px`,
          minWidth: `${menuWidth}px`,
          zIndex: CODEOSS_MECHANICS.contextViewZIndex,
          backgroundColor: 'var(--gui3-wb-menu-background)',
          color: 'var(--gui3-wb-menu-foreground)',
          borderColor: 'var(--gui3-wb-menu-border)',
          boxShadow: 'var(--gui3-wb-shadow-lg)',
        }}
        className="vsc-frosted-overlay vsc-frosted-menu fixed py-[4px] rounded-[var(--gui3-wb-cornerRadius-large,8px)] border select-none"
      >
        {showUicIds && (
          <div className="px-2 pb-0.5 flex justify-end">
            <UicTag id="UIC-OVL-002" show />
          </div>
        )}
        <MenuPanelLevel
          entries={request.entries}
          showAltMnemonics={showAltMnemonics}
          flipLeft={flipSubmenuLeft}
          onSelectAction={onSelectAction}
          onClose={onClose}
        />
      </div>
    </>
  );
};
