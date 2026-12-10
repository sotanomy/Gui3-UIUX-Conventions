import React, { useState } from 'react';
import { Codicon } from '../../tokens';
import { CodiconName } from '../../types';

/**
 * UIC-ID subtle overlay badge (only shown when showUicIds is active)
 */
export const UicTag: React.FC<{ id: string; show?: boolean; className?: string }> = ({
  id,
  show,
  className = '',
}) => {
  if (!show) return null;
  return (
    <span
      className={`monaco-monospace inline-flex items-center px-1 py-0 text-[9px] leading-[14px] rounded-[2px] border pointer-events-none shrink-0 ${className}`}
      style={{
        borderColor: 'var(--gui3-wb-focusBorder)',
        backgroundColor: 'var(--gui3-wb-inputOption-activeBackground)',
        color: 'var(--gui3-wb-foreground)',
      }}
    >
      {id}
    </span>
  );
};

/**
 * UIC-CTL-002: Themed VS Code Button
 */
export const VscButton: React.FC<{
  children: React.ReactNode;
  secondary?: boolean;
  icon?: CodiconName;
  onClick?: (e: React.MouseEvent) => void;
  title?: string;
  disabled?: boolean;
  className?: string;
}> = ({ children, secondary = false, icon, onClick, title, disabled, className = '' }) => {
  const [hover, setHover] = useState(false);
  const bg = secondary
    ? hover
      ? 'var(--gui3-wb-button-secondaryHoverBackground)'
      : 'var(--gui3-wb-button-secondaryBackground)'
    : hover
    ? 'var(--gui3-wb-button-hoverBackground)'
    : 'var(--gui3-wb-button-background)';
  const fg = secondary ? 'var(--gui3-wb-button-secondaryForeground)' : 'var(--gui3-wb-button-foreground)';

  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        backgroundColor: bg,
        color: fg,
        border: '1px solid var(--gui3-wb-contrastBorder)',
      }}
      className={`monaco-focus-outline inline-flex items-center justify-center gap-1.5 px-2.5 h-[26px] text-[12px] rounded-[2px] disabled:opacity-45 ${className}`}
    >
      {icon && <Codicon name={icon} size={14} />}
      <span className="truncate">{children}</span>
    </button>
  );
};

/**
 * UIC-CTL-003: Split Button (ButtonWithDropdown)
 */
export const VscSplitButton: React.FC<{
  label: string;
  icon?: CodiconName;
  options: string[];
  onPrimary: () => void;
  onSelectOption: (opt: string) => void;
}> = ({ label, icon, options, onPrimary, onSelectOption }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex items-stretch">
      <button
        type="button"
        onClick={onPrimary}
        className="monaco-focus-outline inline-flex items-center gap-1.5 px-2.5 h-[26px] text-[12px] rounded-l-[2px]"
        style={{
          backgroundColor: 'var(--gui3-wb-button-background)',
          color: 'var(--gui3-wb-button-foreground)',
        }}
      >
        {icon && <Codicon name={icon} size={14} />}
        <span>{label}</span>
      </button>
      <button
        type="button"
        title="More Actions..."
        onClick={() => setOpen((o) => !o)}
        className="monaco-focus-outline px-1.5 h-[26px] border-l border-white/20 rounded-r-[2px] flex items-center"
        style={{
          backgroundColor: 'var(--gui3-wb-button-background)',
          color: 'var(--gui3-wb-button-foreground)',
        }}
      >
        <Codicon name="chevron-down" size={14} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute left-0 top-full mt-0.5 z-50 min-w-[180px] py-1 rounded-[3px] border text-[12px]"
            style={{
              backgroundColor: 'var(--gui3-wb-menu-background)',
              color: 'var(--gui3-wb-menu-foreground)',
              borderColor: 'var(--gui3-wb-menu-border)',
              boxShadow: '0 4px 12px var(--gui3-wb-widget-shadow)',
            }}
          >
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSelectOption(opt);
                }}
                className="w-full text-left px-3 py-1 hover:bg-[var(--gui3-wb-menu-selectionBackground)] hover:text-[var(--gui3-wb-menu-selectionForeground)]"
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};


/**
 * UIC-CTL-017: CountBadge
 */
export const VscCountBadge: React.FC<{ count?: number | string }> = ({ count }) => {
  if (count === undefined || count === 0) return null;
  return (
    <span
      className="inline-flex items-center justify-center min-w-[18px] h-[16px] px-1.5 text-[10px] font-semibold rounded-full leading-none shrink-0"
      style={{
        backgroundColor: 'var(--gui3-wb-badge-background)',
        color: 'var(--gui3-wb-badge-foreground)',
      }}
    >
      {count}
    </span>
  );
};

/**
 * UIC-CTL-018: KeybindingLabel (3D keycap chip styled with --gui3-wb-keybindingLabel-*)
 */
export const VscKeybindingLabel: React.FC<{ chords: string[] }> = ({ chords }) => (
  <span className="inline-flex items-center gap-1 shrink-0">
    {chords.map((key, idx) => (
      <React.Fragment key={`${key}-${idx}`}>
        <kbd
          className="monaco-monospace px-1.5 py-0.5 text-[11px] leading-none rounded-[3px]"
          style={{
            backgroundColor: 'var(--gui3-wb-keybindingLabel-background)',
            color: 'var(--gui3-wb-keybindingLabel-foreground)',
            border: '1px solid var(--gui3-wb-keybindingLabel-border)',
            borderBottomColor: 'var(--gui3-wb-keybindingLabel-bottomBorder)',
            boxShadow: 'inset 0 -1px 0 var(--gui3-wb-keybindingLabel-bottomBorder)',
          }}
        >
          {key}
        </kbd>
        {idx < chords.length - 1 && <span className="text-[10px] opacity-60">+</span>}
      </React.Fragment>
    ))}
  </span>
);


/**
 * UIC-CTL-022..024: IconButton / ActionViewItem used inside ToolBar and ViewPane headers
 */
export const VscIconButton: React.FC<{
  icon: CodiconName;
  title: string;
  active?: boolean;
  spin?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  size?: number;
}> = ({ icon, title, active = false, spin = false, onClick, size = 16 }) => {
  const [hover, setHover] = useState(false);
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="monaco-focus-outline w-[22px] h-[22px] rounded-[3px] inline-flex items-center justify-center shrink-0"
      style={{
        backgroundColor: active
          ? 'var(--gui3-wb-inputOption-activeBackground)'
          : hover
          ? 'var(--gui3-wb-toolbar-hoverBackground)'
          : 'transparent',
        border: active ? '1px solid var(--gui3-wb-inputOption-activeBorder)' : '1px solid transparent',
        color: 'inherit',
      }}
    >
      <Codicon name={icon} size={size} spin={spin} />
    </button>
  );
};
