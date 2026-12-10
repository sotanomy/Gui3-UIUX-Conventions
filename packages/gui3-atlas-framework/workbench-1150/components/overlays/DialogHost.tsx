import React, { useEffect, useState } from 'react';
import { CODEOSS_MECHANICS, Codicon } from '../../tokens';
import { DialogRequest } from '../../types';
import { UicTag, VscButton, VscIconButton, VscInputBox } from '../primitives';

export const DialogHost: React.FC<{
  dialog: DialogRequest | null;
  showUicIds?: boolean;
  onAction: (action: string, inputValue?: string) => void;
  onClose: () => void;
}> = ({ dialog, showUicIds, onAction, onClose }) => {
  const [dontAsk, setDontAsk] = useState(false);
  const [inputVal, setInputVal] = useState('');

  useEffect(() => {
    setDontAsk(false);
    setInputVal(dialog?.initialInputValue || '');
  }, [dialog]);

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, onClose]);

  if (!dialog) return null;

  const sevIcon =
    dialog.severity === 'error' ? 'error' : dialog.severity === 'warning' ? 'warning' : 'info';
  const sevColor =
    dialog.severity === 'error'
      ? 'var(--gui3-wb-problemsErrorIcon-foreground)'
      : dialog.severity === 'warning'
      ? 'var(--gui3-wb-problemsWarningIcon-foreground)'
      : 'var(--gui3-wb-problemsInfoIcon-foreground)';

  return (
    <div
      style={{
        zIndex: CODEOSS_MECHANICS.dialogModalZIndex,
        backgroundColor: CODEOSS_MECHANICS.dialogBackdropColor,
      }}
      className="fixed inset-0 flex items-center justify-center p-4 select-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={dialog.title || "Workbench Dialog"}
        className="vsc-frosted-overlay vsc-frosted-dialog w-full max-w-[520px] rounded-[var(--gui3-wb-cornerRadius-large,8px)] border overflow-hidden"
        style={{
          minWidth: `min(${CODEOSS_MECHANICS.dialogMinWidthPx}px, calc(100vw - 32px))`,
          backgroundColor: 'var(--gui3-wb-editorWidget-background)',
          color: 'var(--gui3-wb-foreground)',
          borderColor: 'var(--gui3-wb-editorWidget-border)',
          boxShadow: 'var(--gui3-wb-shadow-xl)',
        }}
      >
        <div className="flex items-center justify-between px-3 pt-2">
          <UicTag id="UIC-MDL-001" show={showUicIds ?? true} />
          <VscIconButton icon="close" title="Close Dialog (Escape)" onClick={onClose} />
        </div>

        <div className="px-5 pb-4 pt-1 flex items-start gap-3.5">
          <Codicon name={sevIcon} size={26} style={{ color: sevColor }} className="mt-0.5" />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="text-[14px] font-semibold leading-snug">{dialog.title}</div>
            <div className="text-[12px] leading-relaxed" style={{ color: 'var(--gui3-wb-descriptionForeground)' }}>
              {dialog.detail}
            </div>

            {dialog.inputPlaceholder && (
              <div className="pt-1 pb-2">
                <VscInputBox
                  autoFocus
                  value={inputVal}
                  onChange={setInputVal}
                  placeholder={dialog.inputPlaceholder}
                  validate={(v) => (!v.trim() ? 'Value cannot be empty.' : null)}
                />
              </div>
            )}

            {dialog.checkboxLabel && (
              <label className="inline-flex items-center gap-2 pt-1 text-[12px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={dontAsk}
                  onChange={(e) => setDontAsk(e.target.checked)}
                />
                <span>{dialog.checkboxLabel}</span>
              </label>
            )}
          </div>
        </div>

        <div
          className="px-5 py-3 flex items-center justify-end gap-2 border-t"
          style={{ borderColor: 'var(--gui3-wb-widget-border)' }}
        >
          {dialog.buttons.map((b) => (
            <VscButton
              key={b.label}
              secondary={!b.primary}
              onClick={() => onAction(b.action, inputVal)}
            >
              {b.label}
            </VscButton>
          ))}
        </div>
      </div>
    </div>
  );
};
