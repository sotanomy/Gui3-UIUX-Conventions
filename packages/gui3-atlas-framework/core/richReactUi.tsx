// Canonical `@vscode-rich/react-ui` surface contract mirrored from `https://github.com/sotanomy/vscode-rich`
// (`packages/react-ui/src/primitives.tsx`), routed through GUI3's single `@gui3/icons` glyph authority (`GUI3-LAW-003`)
// and 100% pure upstream `--vscode-*` CSS custom properties (`richTokenManifest.json`, 462 tokens, 0 custom tokens).

import React, { Component, createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './CoreIcon';
import type {
  IDisposableLike,
  IHostBridge,
  IWorkbenchNavigation,
  INativeCodeEditorHandle,
  INativeCodeEditorMountOptions,
  VSCodeThemeKind,
} from './richCoreContract';

export type {
  IDisposableLike,
  IHostBridge,
  IWorkbenchNavigation,
  INativeCodeEditorHandle,
  INativeCodeEditorMountOptions,
  VSCodeThemeKind,
};

export function Codicon(props: { name: string; label?: string }): React.ReactElement {
  return <Icon name={props.name} size={16} title={props.label} />;
}

export const HostBridgeContext = createContext<IHostBridge | undefined>(undefined);

export function useHostBridge(): IHostBridge {
  const bridge = useContext(HostBridgeContext);
  if (!bridge) {
    throw new Error('useHostBridge requires HostBridgeContext.Provider');
  }
  return bridge;
}

export function useThemeTokens(): VSCodeThemeKind {
  const bridge = useHostBridge();
  const [theme, setTheme] = useState<VSCodeThemeKind>(() => bridge.getThemeKind());
  useEffect(() => {
    const sub = bridge.onDidChangeTheme(setTheme);
    return () => sub.dispose();
  }, [bridge]);
  return theme;
}

export function useVSEvent(
  subscribe: (listener: () => void) => IDisposableLike,
  listener: () => void,
): void {
  useEffect(() => {
    const sub = subscribe(listener);
    return () => sub.dispose();
  }, [subscribe, listener]);
}

export function NativeWidgetSlot(props: {
  className?: string;
  mount: (container: HTMLElement, bridge: IHostBridge) => IDisposableLike;
}): React.ReactElement {
  const bridge = useHostBridge();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const mountFnRef = useRef(props.mount);
  mountFnRef.current = props.mount;

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;
    const disposable = mountFnRef.current(el, bridge);
    return () => disposable.dispose();
  }, [bridge]);

  return <div ref={hostRef} className={props.className} />;
}

export function NativeMonacoEditor(props: {
  initialValue: string;
  languageId?: string;
  readOnly?: boolean;
  heightPx?: number;
  onChange?: (nextValue: string) => void;
}): React.ReactElement {
  const bridge = useHostBridge();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onChangeRef = useRef(props.onChange);
  onChangeRef.current = props.onChange;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !bridge.mountCodeEditor) return undefined;
    const handle = bridge.mountCodeEditor(el, {
      initialValue: props.initialValue,
      languageId: props.languageId,
      readOnly: props.readOnly,
      onDidChangeValue: (next) => onChangeRef.current?.(next),
    });
    return () => handle.dispose();
  }, [bridge, props.initialValue, props.languageId, props.readOnly]);

  if (!bridge.mountCodeEditor) {
    return <div role="status">The native editor is unavailable in this host.</div>;
  }

  return (
    <div
      ref={containerRef}
      className="vr-native-editor-slot"
      style={{ blockSize: props.heightPx ? `${props.heightPx}px` : undefined }}
    />
  );
}

export class WorkbenchErrorBoundary extends Component<
  { bridge: IHostBridge; children: React.ReactNode },
  { err?: string }
> {
  override state: { err?: string } = {};

  static getDerivedStateFromError(error: unknown): { err: string } {
    return { err: error instanceof Error ? error.message : String(error) };
  }

  override componentDidCatch(error: unknown): void {
    this.props.bridge.logError('WorkbenchErrorBoundary caught render error', error);
  }

  override render(): React.ReactNode {
    if (this.state.err) {
      return (
        <div className="ip-state ip-error-bar" role="alert">
          <span>
            {this.props.bridge.surfaceId}: {this.state.err}
          </span>
          <WorkbenchButton
            icon="refresh"
            variant="secondary"
            onClick={() => this.setState({ err: undefined })}
          >
            <span>Retry Render</span>
          </WorkbenchButton>
        </div>
      );
    }
    return this.props.children;
  }
}

export function WorkbenchButton(props: {
  children: React.ReactNode;
  icon?: string;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
  title?: string;
}): React.ReactElement {
  return (
    <button
      type="button"
      className={props.variant === 'primary' ? 'ip-btn ip-btn-primary' : 'ip-btn'}
      onClick={props.onClick}
      title={props.title}
    >
      {props.icon ? <Codicon name={props.icon} /> : null}
      {props.children}
    </button>
  );
}

export function WorkbenchBadge(props: { count: number | string }): React.ReactElement {
  return <span className="ip-chip">{props.count}</span>;
}

export function WorkbenchInput(props: {
  value: string;
  placeholder?: string;
  ariaLabel?: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
}): React.ReactElement {
  return (
    <input
      className="ip-field"
      value={props.value}
      placeholder={props.placeholder}
      aria-label={props.ariaLabel ?? props.placeholder ?? 'Filter'}
      onChange={(e) => props.onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && props.onSubmit) {
          props.onSubmit();
        }
      }}
    />
  );
}

export function DataGrid<RowType extends { readonly id: string | number }>(props: {
  rows: readonly RowType[];
  rowHeightPx?: number;
  heightPx?: number;
  ariaLabel?: string;
  renderRow: (row: RowType, index: number) => React.ReactNode;
}): React.ReactElement {
  const rowHeight = props.rowHeightPx ?? 24;
  const height = props.heightPx ?? 280;
  const [scrollTop, setScrollTop] = useState(0);

  const windowSlice = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop / rowHeight) - 4);
    const count = Math.ceil(height / rowHeight) + 8;
    const end = Math.min(props.rows.length, start + count);
    return {
      start,
      end,
      topOffset: start * rowHeight,
      totalHeight: props.rows.length * rowHeight,
    };
  }, [props.rows.length, rowHeight, height, scrollTop]);

  return (
    <div
      className="ip-scroll"
      style={{ blockSize: `${height}px` }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      role="grid"
      aria-label={props.ariaLabel ?? 'Data grid'}
      aria-rowcount={props.rows.length}
    >
      <div style={{ blockSize: `${windowSlice.totalHeight}px`, position: 'relative' }}>
        <div style={{ transform: `translateY(${windowSlice.topOffset}px)` }}>
          {props.rows.slice(windowSlice.start, windowSlice.end).map((row, idx) => (
            <div
              key={String(row.id)}
              className="ip-row"
              style={{ blockSize: `${rowHeight}px` }}
              role="row"
            >
              {props.renderRow(row, windowSlice.start + idx)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
