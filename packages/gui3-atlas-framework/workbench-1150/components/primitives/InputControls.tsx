import React, { useState } from 'react';
import { Codicon } from '../../tokens';
import { CodiconName } from '../../types';

/**
 * UIC-CTL-007: InputBox with live anchored validation error/warning popup
 */
export const VscInputBox: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  validate?: (val: string) => string | null;
  autoFocus?: boolean;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  className?: string;
}> = ({ value, onChange, placeholder, validate, autoFocus, onKeyDown, onBlur, className = '' }) => {
  const [focused, setFocused] = useState(false);
  const errorMsg = validate ? validate(value) : null;

  return (
    <div className={`relative flex flex-col ${className}`}>
      <input aria-label="Workbench input control"
        type="text"
        autoFocus={autoFocus}
        value={value}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onBlur?.();
        }}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="w-full h-[24px] px-2 text-[12px] rounded-[2px] outline-none"
        style={{
          backgroundColor: 'var(--gui3-wb-input-background)',
          color: 'var(--gui3-wb-input-foreground)',
          border: `1px solid ${
            errorMsg
              ? 'var(--gui3-wb-inputValidation-errorBorder)'
              : focused
              ? 'var(--gui3-wb-focusBorder)'
              : 'var(--gui3-wb-input-border)'
          }`,
        }}
      />
      {errorMsg && (
        <div
          className="absolute left-0 right-0 top-full z-50 px-2 py-1 text-[11px] border border-t-0 leading-snug"
          style={{
            backgroundColor: 'var(--gui3-wb-inputValidation-errorBackground)',
            borderColor: 'var(--gui3-wb-inputValidation-errorBorder)',
            color: 'var(--gui3-wb-foreground)',
          }}
        >
          {errorMsg}
        </div>
      )}
    </div>
  );
};

/**
 * UIC-CTL-009 & UIC-CTL-011: FindInput with Codicon CaseSensitive, WholeWord, and Regex toggles
 */
export const VscFindInput: React.FC<{
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  matchCase: boolean;
  wholeWord: boolean;
  regex: boolean;
  onToggleCase: () => void;
  onToggleWord: () => void;
  onToggleRegex: () => void;
}> = ({
  value,
  onChange,
  placeholder = 'Search',
  matchCase,
  wholeWord,
  regex,
  onToggleCase,
  onToggleWord,
  onToggleRegex,
}) => {
  const [focused, setFocused] = useState(false);

  const renderToggle = (active: boolean, icon: CodiconName, title: string, onClick: () => void) => (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="w-[20px] h-[18px] flex items-center justify-center rounded-[2px]"
      style={{
        backgroundColor: active ? 'var(--gui3-wb-inputOption-activeBackground)' : 'transparent',
        border: `1px solid ${active ? 'var(--gui3-wb-inputOption-activeBorder)' : 'transparent'}`,
        color: active ? 'var(--gui3-wb-inputOption-activeForeground)' : 'var(--gui3-wb-foreground)',
      }}
    >
      <Codicon name={icon} size={14} />
    </button>
  );

  return (
    <div
      className="flex items-center h-[24px] px-1.5 rounded-[2px]"
      style={{
        backgroundColor: 'var(--gui3-wb-input-background)',
        border: `1px solid ${focused ? 'var(--gui3-wb-focusBorder)' : 'var(--gui3-wb-input-border)'}`,
      }}
    >
      <input aria-label="Workbench input control"
        type="text"
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-w-0 bg-transparent outline-none text-[12px]"
        style={{ color: 'var(--gui3-wb-input-foreground)' }}
      />
      <div className="flex items-center gap-0.5 ml-1 shrink-0">
        {renderToggle(matchCase, 'case-sensitive', 'Match Case (Alt+C)', onToggleCase)}
        {renderToggle(wholeWord, 'whole-word', 'Match Whole Word (Alt+W)', onToggleWord)}
        {renderToggle(regex, 'regex', 'Use Regular Expression (Alt+R)', onToggleRegex)}
      </div>
    </div>
  );
};

/**
 * UIC-CTL-016 & UIC-OVL-012: Custom Themed SelectBox with bottom description footer
 */
export const VscSelectBox: React.FC<{
  options: Array<{ value: string; label: string; description: string }>;
  value: string;
  onChange: (val: string) => void;
}> = ({ options, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(
    Math.max(0, options.findIndex((o) => o.value === value))
  );
  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <div className="relative inline-block min-w-[200px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full h-[24px] px-2 text-[12px] rounded-[2px] flex items-center justify-between"
        style={{
          backgroundColor: 'var(--gui3-wb-dropdown-background)',
          color: 'var(--gui3-wb-dropdown-foreground)',
          border: `1px solid ${open ? 'var(--gui3-wb-focusBorder)' : 'var(--gui3-wb-dropdown-border)'}`,
        }}
      >
        <span className="truncate">{selected?.label}</span>
        <Codicon name="chevron-down" size={14} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute left-0 right-0 top-full mt-0.5 z-50 rounded-[2px] border overflow-hidden text-[12px]"
            style={{
              backgroundColor: 'var(--gui3-wb-dropdown-background)',
              borderColor: 'var(--gui3-wb-focusBorder)',
              boxShadow: '0 4px 12px var(--gui3-wb-widget-shadow)',
            }}
          >
            <div className="max-h-40 overflow-y-auto py-0.5">
              {options.map((opt, idx) => {
                const active = idx === hoveredIdx;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className="w-full text-left px-2 py-1 truncate"
                    style={{
                      backgroundColor: active ? 'var(--gui3-wb-list-activeSelectionBackground)' : 'transparent',
                      color: active ? 'var(--gui3-wb-list-activeSelectionForeground)' : 'var(--gui3-wb-dropdown-foreground)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {options[hoveredIdx] && (
              <div
                className="px-2 py-1 text-[11px] border-t"
                style={{
                  borderColor: 'var(--gui3-wb-widget-border)',
                  color: 'var(--gui3-wb-descriptionForeground)',
                }}
              >
                {options[hoveredIdx].description}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/**
 * UIC-CTL-012..013: Themed Checkbox / TriStateCheckbox ('checked' | 'unchecked' | 'mixed')
 */
export const VscTriStateCheckbox: React.FC<{
  state: 'checked' | 'unchecked' | 'mixed';
  onChange: (next: 'checked' | 'unchecked' | 'mixed') => void;
  label?: string;
}> = ({ state, onChange, label }) => {
  const cycle = () => {
    onChange(state === 'unchecked' ? 'checked' : state === 'checked' ? 'mixed' : 'unchecked');
  };

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === 'mixed' ? 'mixed' : state === 'checked'}
      onClick={cycle}
      className="inline-flex items-center gap-2 text-[12px]"
    >
      <span
        className="w-[16px] h-[16px] rounded-[3px] flex items-center justify-center shrink-0"
        style={{
          backgroundColor: 'var(--gui3-wb-checkbox-background)',
          border: '1px solid var(--gui3-wb-checkbox-border)',
          color: 'var(--gui3-wb-foreground)',
        }}
      >
        {state === 'checked' && <Codicon name="check" size={13} />}
        {state === 'mixed' && <span className="w-2.5 h-[2px] bg-current" />}
      </span>
      {label && <span>{label}</span>}
    </button>
  );
};


/**
 * UIC-NTF-006: Thin 2px ProgressBar anchored at top of any composite/editor/quickinput container
 */
export const VscProgressBar: React.FC<{ active: boolean; percent?: number }> = ({ active, percent }) => {
  if (!active) return null;
  return (
    <div className="relative w-full h-[2px] overflow-hidden shrink-0">
      <div
        className={`h-full ${percent === undefined ? 'animate-pulse w-2/5' : ''}`}
        style={{
          width: percent !== undefined ? `${percent}%` : '100%',
          backgroundColor: 'var(--gui3-wb-progressBar-background)',
        }}
      />
    </div>
  );
};
