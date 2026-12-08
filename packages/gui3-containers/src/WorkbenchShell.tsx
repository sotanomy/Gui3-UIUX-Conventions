import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { shellLayout, shellParts, type ShellLayout } from './workbench-model.js';
import { useHostLayoutEffect } from './useHostLayoutEffect.js';

export interface WorkbenchShellProps {
  /** Accessible name of the application region. */
  readonly label: string;
  readonly titleBar?: ReactNode;
  readonly activityBar?: ReactNode;
  readonly primarySidebar?: ReactNode;
  readonly secondarySidebar?: ReactNode;
  readonly editor: ReactNode;
  readonly panel?: ReactNode;
  readonly statusBar?: ReactNode;
  readonly primarySidebarVisible?: boolean;
  readonly secondarySidebarVisible?: boolean;
  readonly panelVisible?: boolean;
  /** Fixed layout for hosts and tests; otherwise measured from the shell's own width. */
  readonly layout?: ShellLayout;
  readonly onLayoutChange?: (layout: ShellLayout) => void;
  /** Called on Escape inside the shell while the compact overlay side bar is open; focus returns to its opener. */
  readonly onDismissSidebar?: () => void;
  readonly className?: string;
  readonly style?: CSSProperties;
}

const partSelector = '[data-workbench-part]';

/**
 * N07 WorkbenchShell: Title + Activity + Primary/Secondary sidebars + Editor + Panel + Status slots.
 * The shell owns slot geometry and the responsive collapse at 320 / 960 / 1440 CSS px; parts own their content.
 * F6 / Shift+F6 cycle focus between visible parts, matching the workbench part navigation convention. The scrollable
 * side bars are keyboard-focusable regions (tab stop) so their overflow stays reachable without a pointer.
 */
export function WorkbenchShell({label, titleBar, activityBar, primarySidebar, secondarySidebar, editor, panel, statusBar,
  primarySidebarVisible = true, secondarySidebarVisible = false, panelVisible = true, layout, onLayoutChange,
  onDismissSidebar, className, style}: WorkbenchShellProps) {
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [measured, setMeasured] = useState<ShellLayout>(layout ?? 'wide');
  const current = layout ?? measured;
  const latest = useRef(onLayoutChange);
  latest.current = onLayoutChange;

  useHostLayoutEffect(() => {
    if (layout) return;
    const element = root.current!;
    const view = element.ownerDocument.defaultView;
    const measure = () => {
      const next = shellLayout(element.getBoundingClientRect().width);
      setMeasured(previous => {
        if (previous !== next) latest.current?.(next);
        return next;
      });
    };
    measure();
    const observer = view?.ResizeObserver && new view.ResizeObserver(measure);
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [layout]);

  const parts = shellParts(current, {
    primary: primarySidebar != null && primarySidebarVisible,
    secondary: secondarySidebar != null && secondarySidebarVisible,
    panel: panel != null && panelVisible,
  });
  const overlay = current === 'compact' && primarySidebar != null && primarySidebarVisible;

  useHostLayoutEffect(() => {
    if (!overlay) return;
    const doc = root.current!.ownerDocument;
    opener.current = doc.activeElement instanceof doc.defaultView!.HTMLElement ? doc.activeElement : null;
  }, [overlay]);

  function cycle(event: KeyboardEvent<HTMLDivElement>) {
    // Escape inside the shell's own DOM (not a portaled overlay such as a menu or picker) closes the overlay side bar.
    if (event.key === 'Escape' && overlay && onDismissSidebar && !event.defaultPrevented &&
      event.currentTarget.contains(event.target as Node)) {
      event.preventDefault();
      onDismissSidebar();
      const target = opener.current;
      opener.current = null;
      if (target?.isConnected) target.focus({preventScroll: true});
      else root.current?.querySelector<HTMLElement>('[data-workbench-part="editor"]')?.focus({preventScroll: true});
      return;
    }
    if (event.key !== 'F6' || event.altKey || event.ctrlKey || event.metaKey) return;
    const regions = [...event.currentTarget.querySelectorAll<HTMLElement>(partSelector)]
      .filter(part => part.closest('.g3-workbench') === event.currentTarget && !part.hidden);
    if (!regions.length) return;
    event.preventDefault();
    const index = regions.findIndex(part => part.contains(event.target as Node));
    const next = regions[(index + (event.shiftKey ? -1 : 1) + regions.length) % regions.length];
    next.focus({preventScroll: true});
  }

  return <div className={['g3-workbench', className].filter(Boolean).join(' ')} style={style} ref={root}
    role="group" aria-label={label} aria-roledescription="workbench" data-layout={current}
    data-primary={parts.primary ? 'docked' : overlay ? 'overlay' : 'hidden'} data-secondary={parts.secondary}
    data-panel={parts.panel} onKeyDown={cycle}>
    {titleBar != null && <div className="g3-workbench-title" data-workbench-part="title" tabIndex={-1}>{titleBar}</div>}
    {activityBar != null && <div className="g3-workbench-activity" data-workbench-part="activity" tabIndex={-1}>{activityBar}</div>}
    {primarySidebar != null && <div className="g3-workbench-primary" data-workbench-part="primary" tabIndex={0}
      role="complementary" aria-label="Primary side bar" hidden={!parts.primary && !overlay}>{primarySidebar}</div>}
    <div className="g3-workbench-editor" data-workbench-part="editor" tabIndex={-1} role="main">{editor}</div>
    {secondarySidebar != null && <div className="g3-workbench-secondary" data-workbench-part="secondary" tabIndex={0}
      role="complementary" aria-label="Secondary side bar" hidden={!parts.secondary}>{secondarySidebar}</div>}
    {panel != null && <div className="g3-workbench-panel" data-workbench-part="panel" tabIndex={-1}
      hidden={!parts.panel}>{panel}</div>}
    {statusBar != null && <div className="g3-workbench-status" data-workbench-part="status" tabIndex={-1}>{statusBar}</div>}
  </div>;
}
