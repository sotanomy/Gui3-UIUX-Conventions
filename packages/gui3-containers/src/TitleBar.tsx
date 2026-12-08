import { useRef, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';
import { attachRovingFocus } from '@gui3/ux-core/dom';
import { idKey, type WorkbenchId } from './workbench-model.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface TitleBarLayoutToggle {
  readonly id: WorkbenchId;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly pressed: boolean;
}

export interface TitleBarProps {
  /** Window identity, for example the workspace and active editor. */
  readonly title: string;
  readonly icon?: ReactNode;
  /** Menu bar or other leading content (for example a `MenuBar`). */
  readonly menu?: ReactNode;
  /** Centered command trigger text; omit to hide the trigger. */
  readonly commandLabel?: string;
  readonly onCommandTrigger?: (trigger: HTMLButtonElement) => void;
  readonly layoutToggles?: readonly TitleBarLayoutToggle[];
  readonly onToggleLayout?: (id: WorkbenchId) => void;
}

/** N07 TitleBar: the 35px workbench bar with window identity, command trigger and layout toggles. */
export function TitleBar({title, icon, menu, commandLabel, onCommandTrigger, layoutToggles = [], onToggleLayout}: TitleBarProps) {
  const toggles = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useHostLayoutEffect(() => {
    if (!toggles.current) return;
    const group = attachRovingFocus(toggles.current, {selector: 'button', orientation: 'horizontal'});
    return () => group.dispose();
  }, [layoutToggles.length]);
  return <header className="g3-title-bar" aria-label={title}>
    <div className="g3-title-bar-start">
      {icon != null && <span className="g3-title-bar-icon" aria-hidden="true">{icon}</span>}
      {menu}
    </div>
    <div className="g3-title-bar-center">
      {commandLabel != null ? <Button className="g3-title-bar-command" ref={trigger} aria-haspopup="dialog"
        title={commandLabel} onCommand={() => trigger.current && onCommandTrigger?.(trigger.current)}>
        <span className="g3-title-bar-command-text">{commandLabel}</span>
      </Button> : <span className="g3-title-bar-title">{title}</span>}
    </div>
    <div className="g3-title-bar-end">
      {layoutToggles.length > 0 && <div className="g3-title-bar-toggles" role="toolbar" aria-label="Layout controls" ref={toggles}>
        {layoutToggles.map((toggle, index) => <Button key={idKey(toggle.id)} className="g3-title-bar-toggle"
          aria-label={toggle.label} title={toggle.label} aria-pressed={toggle.pressed} tabIndex={index === 0 ? 0 : -1}
          onCommand={() => onToggleLayout?.(toggle.id)}>
          {toggle.icon != null ? <span aria-hidden="true" className="g3-title-bar-glyph">{toggle.icon}</span>
            : <span aria-hidden="true" className="g3-title-bar-glyph">{toggle.label.slice(0, 1)}</span>}
        </Button>)}
      </div>}
    </div>
  </header>;
}
