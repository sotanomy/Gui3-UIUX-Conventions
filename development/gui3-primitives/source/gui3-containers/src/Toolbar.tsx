import { useId, useRef } from 'react';
import { Button } from '@gui3/primitives';
import { attachRovingFocus } from '@gui3/ux-core/dom';
import { Icon, isIconName, type WorkbenchIconName } from '@gui3/ux-core/icons';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface ToolbarAction {
  readonly id: string | number;
  readonly label: string;
  readonly shortLabel?: string;
  readonly icon: WorkbenchIconName;
  readonly badge?: string | number;
  readonly disabled?: boolean;
}
export interface ToolbarCommand {
  readonly type: 'invokeAction';
  readonly id: ToolbarAction['id'];
}
export interface ToolbarProps {
  readonly label: string;
  readonly actions: readonly ToolbarAction[];
  readonly onCommand: (command: ToolbarCommand) => void;
}

export function toolbarMode(width: number) {
  if (width <= 530) return 'icons';
  if (width <= 735) return 'short';
  return 'full';
}

export function Toolbar({label, actions, onCommand}: ToolbarProps) {
  const badgePrefix = useId();
  const container = useRef<HTMLDivElement>(null);
  useHostLayoutEffect(() => {
    const el = container.current!;
    const view = el.ownerDocument.defaultView!;
    const reflow = () => { el.dataset.mode = toolbarMode(el.getBoundingClientRect().width); };
    reflow();
    const observer = new view.ResizeObserver(reflow);
    observer.observe(el);
    const group = attachRovingFocus(el, {selector: 'button'});
    return () => { observer.disconnect(); group.dispose(); };
  }, []);

  return <div className="g3-toolbar" role="toolbar" aria-label={label} ref={container}
    onFocus={event => {
      const bar = event.currentTarget;
      const child = event.target.getBoundingClientRect();
      const frame = bar.getBoundingClientRect();
      if (child.left < frame.left) bar.scrollBy({left: child.left - frame.left});
      else if (child.right > frame.right) bar.scrollBy({left: child.right - frame.right});
    }}>
    {actions.map(action => {
      const icon = action.icon;
      const identity = typeof action.id + ':' + action.id;
      const badgeId = action.badge == null ? undefined : badgePrefix + '-' + encodeURIComponent(identity);
      return <Button key={identity} className="g3-toolbar-action" aria-label={action.label}
        title={action.label} aria-describedby={badgeId} disabled={action.disabled}
        onCommand={() => onCommand({type: 'invokeAction', id: action.id})}>
        {isIconName(icon) && <Icon name={icon}/>}
        <span className="g3-action-full">{action.label}</span>
        <span className="g3-action-short">{action.shortLabel ?? action.label}</span>
        {action.badge != null && <span className="g3-action-badge" id={badgeId}>{action.badge}</span>}
      </Button>;
    })}
  </div>;
}
