export const INSPECT_COMMAND_ID = 'ui.inspect';
export const EXECUTE_COMMAND_ID = 'engine.execute';

const TEXT_INPUT_TAGS = new Set(['input', 'textarea']);
const GLOBAL_PASSTHROUGH_KEYS = new Set(['Escape']);

export interface Disposable {
  dispose(): void;
}

export interface OverlayRecord {
  id: string;
  triggerId: string | null;
  modal: boolean;
  documentId: string;
  surfaceId?: string;
}

export interface QaBridgeState {
  hostKind: string;
  theme: string;
  density: string;
  rail: string;
  tabs: string;
  hostVariables: Record<string, string>;
  activeFocusId: string | null;
  focusHistory: string[];
  openOverlays: OverlayRecord[];
  gui3InputFocus: boolean;
}

export interface QaBridgeAdapter {
  hostKind?: string;
  initialTheme?: string;
  initialDensity?: string;
  initialRail?: string;
  initialTabs?: string;
  initialHostVariables?: Record<string, string>;
  initialFocusId?: string | null;
  inspectDom?: (query: Record<string, unknown>, state: QaBridgeState) => Promise<Record<string, unknown>> | Record<string, unknown>;
  executeDom?: (operation: Record<string, unknown>, state: QaBridgeState) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

export interface QaCommandBridge extends Disposable {
  registerCommand<T = any>(id: string, handler: (...args: any[]) => T | Promise<T>): Disposable;
  executeCommand<T = any>(id: string, ...args: any[]): Promise<T>;
  getExecutionLog(): Array<{ id: string; args: unknown[]; durationMs: number }>;
}

export function shouldIsolateKeybinding(
  focusState: { insideGui3Root: boolean; isTextEntry: boolean },
  eventKey: string,
  modifiers: { ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean; shiftKey?: boolean } = {}
): { gui3InputFocus: boolean; suppressWorkbenchSingleKey: boolean } {
  if (!focusState?.insideGui3Root || !focusState?.isTextEntry) {
    return { gui3InputFocus: false, suppressWorkbenchSingleKey: false };
  }
  if (GLOBAL_PASSTHROUGH_KEYS.has(eventKey)) {
    return { gui3InputFocus: true, suppressWorkbenchSingleKey: false };
  }
  if ((modifiers.ctrlKey || modifiers.metaKey) && ['k', 'p', 'K', 'P'].includes(eventKey)) {
    return { gui3InputFocus: true, suppressWorkbenchSingleKey: false };
  }
  const singleKey =
    typeof eventKey === 'string' &&
    eventKey.length === 1 &&
    !modifiers.ctrlKey &&
    !modifiers.metaKey &&
    !modifiers.altKey;
  return {
    gui3InputFocus: true,
    suppressWorkbenchSingleKey: singleKey
  };
}

export function createQaCommandBridge(adapter: QaBridgeAdapter = {}): QaCommandBridge {
  const registry = new Map<string, (...args: any[]) => any>();
  const executionLog: Array<{ id: string; args: unknown[]; durationMs: number }> = [];
  const mountedSurfaces = new Map<string, { surfaceId: string; documentId: string; listeners: Set<string> }>();

  const state: QaBridgeState = {
    hostKind: adapter.hostKind ?? 'mock-codeoss-shim',
    theme: adapter.initialTheme ?? 'light',
    density: adapter.initialDensity ?? 'compact',
    rail: adapter.initialRail ?? 'regular',
    tabs: adapter.initialTabs ?? 'regular',
    hostVariables: { ...(adapter.initialHostVariables ?? {}) },
    activeFocusId: adapter.initialFocusId ?? null,
    focusHistory: [],
    openOverlays: [],
    gui3InputFocus: false
  };

  function registerCommand<T = any>(id: string, handler: (...args: any[]) => T | Promise<T>): Disposable {
    if (typeof id !== 'string' || !id) throw new TypeError('Command id must be a non-empty string');
    if (typeof handler !== 'function') throw new TypeError('Command handler must be a function');
    registry.set(id, handler);
    let disposed = false;
    return {
      dispose() {
        if (!disposed) {
          disposed = true;
          if (registry.get(id) === handler) registry.delete(id);
        }
      }
    };
  }

  async function executeCommand<T = any>(id: string, ...args: any[]): Promise<T> {
    const handler = registry.get(id);
    if (!handler) {
      throw new Error(`Unknown command "${id}" in QA command bridge`);
    }
    const startedAt = Date.now();
    const result = await handler(...args);
    executionLog.push({ id, args, durationMs: Date.now() - startedAt });
    return result as T;
  }

  const inspectDisposable = registerCommand(INSPECT_COMMAND_ID, async (query: Record<string, unknown> = {}) => {
    if (typeof adapter.inspectDom === 'function') {
      const domReport = await adapter.inspectDom(query, state);
      return {
        command: INSPECT_COMMAND_ID,
        hostKind: state.hostKind,
        ...domReport
      };
    }
    return {
      command: INSPECT_COMMAND_ID,
      hostKind: state.hostKind,
      theme: state.theme,
      density: state.density,
      rail: state.rail,
      tabs: state.tabs,
      hostVariables: { ...state.hostVariables },
      activeFocusId: state.activeFocusId,
      focusHistory: [...state.focusHistory],
      openOverlays: state.openOverlays.map((o) => ({
        id: o.id,
        triggerId: o.triggerId,
        modal: o.modal,
        documentId: o.documentId
      })),
      mountedSurfaceCount: mountedSurfaces.size,
      gui3InputFocus: state.gui3InputFocus
    };
  });

  const executeDisposable = registerCommand(EXECUTE_COMMAND_ID, async (operation: Record<string, any>) => {
    if (!operation || typeof operation.action !== 'string') {
      throw new TypeError('engine.execute requires an operation object with a string "action"');
    }
    if (typeof adapter.executeDom === 'function') {
      return adapter.executeDom(operation, state);
    }

    switch (operation.action) {
      case 'setTheme':
        state.theme = String(operation.value);
        return { ok: true, theme: state.theme };
      case 'setDensity':
        state.density = String(operation.value);
        return { ok: true, density: state.density };
      case 'setChrome':
        state.rail = String(operation.value);
        return { ok: true, rail: state.rail };
      case 'setTabs':
        state.tabs = String(operation.value);
        return { ok: true, tabs: state.tabs };
      case 'setHostVariable':
        state.hostVariables[String(operation.name)] = String(operation.value);
        return { ok: true, hostVariables: { ...state.hostVariables } };
      case 'focus': {
        const targetId = String(operation.targetId);
        state.activeFocusId = targetId;
        state.focusHistory.push(targetId);
        const tag = String(operation.tag || '').toLowerCase();
        state.gui3InputFocus = Boolean(operation.isTextEntry || TEXT_INPUT_TAGS.has(tag));
        return { ok: true, activeFocusId: state.activeFocusId, gui3InputFocus: state.gui3InputFocus };
      }
      case 'openOverlay': {
        const entry: OverlayRecord = {
          id: String(operation.overlayId),
          triggerId: operation.triggerId ? String(operation.triggerId) : state.activeFocusId,
          modal: Boolean(operation.modal),
          documentId: operation.documentId ? String(operation.documentId) : 'primary',
          surfaceId: operation.surfaceId ? String(operation.surfaceId) : undefined
        };
        state.openOverlays.push(entry);
        if (operation.initialFocusId) {
          state.activeFocusId = String(operation.initialFocusId);
          state.focusHistory.push(state.activeFocusId);
        }
        return { ok: true, openOverlays: state.openOverlays.length, activeFocusId: state.activeFocusId };
      }
      case 'escape': {
        const targetDoc = operation.documentId ? String(operation.documentId) : 'primary';
        let idx = -1;
        for (let i = state.openOverlays.length - 1; i >= 0; i--) {
          if (state.openOverlays[i].documentId === targetDoc) {
            idx = i;
            break;
          }
        }
        if (idx === -1) {
          return { ok: true, dismissed: null, activeFocusId: state.activeFocusId };
        }
        const [dismissed] = state.openOverlays.splice(idx, 1);
        state.activeFocusId = dismissed.triggerId;
        if (dismissed.triggerId) state.focusHistory.push(dismissed.triggerId);
        state.gui3InputFocus = false;
        return {
          ok: true,
          dismissed: dismissed.id,
          restoredFocusId: dismissed.triggerId,
          remainingOverlays: state.openOverlays.length
        };
      }
      case 'mountSurface': {
        const surfaceId = String(operation.surfaceId);
        const listeners = new Set<string>(operation.listeners ?? ['focusin', 'keydown']);
        mountedSurfaces.set(surfaceId, {
          surfaceId,
          documentId: operation.documentId ? String(operation.documentId) : 'primary',
          listeners
        });
        return { ok: true, mountedSurfaceCount: mountedSurfaces.size };
      }
      case 'disposeSurface': {
        const surfaceId = String(operation.surfaceId);
        const record = mountedSurfaces.get(surfaceId);
        if (record) {
          record.listeners.clear();
          mountedSurfaces.delete(surfaceId);
        }
        state.openOverlays = state.openOverlays.filter((o) => o.surfaceId !== surfaceId);
        return {
          ok: true,
          disposedSurfaceId: surfaceId,
          retainedSurfaceCount: mountedSurfaces.size,
          retainedListeners: record ? record.listeners.size : 0
        };
      }
      default:
        throw new Error(`Unsupported engine.execute action "${operation.action}"`);
    }
  });

  return {
    registerCommand,
    executeCommand,
    getExecutionLog: () => [...executionLog],
    dispose() {
      inspectDisposable.dispose();
      executeDisposable.dispose();
      registry.clear();
      mountedSurfaces.clear();
    }
  };
}

export const BROWSER_HOST_BRIDGE_SOURCE = `
(() => {
  if (window.__gui3QaBridge) return true;
  const focusTrail = [];
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if (t && t.id) focusTrail.push(t.id);
    else if (t && t.getAttribute) focusTrail.push(t.getAttribute('aria-label') || t.tagName.toLowerCase());
  }, true);

  window.__gui3QaBridge = {
    executeCommand(id, payload = {}) {
      const root = document.querySelector(payload.rootSelector || '.gui3-root') || document.documentElement;
      if (id === 'ui.inspect') {
        const cs = getComputedStyle(root);
        const active = document.activeElement;
        const isTextEntry = Boolean(active && active.closest('.gui3-root') && (
          ['INPUT', 'TEXTAREA'].includes(active.tagName) || active.isContentEditable
        ));
        const tokenKeys = [
          '--gui3-activity-bar-width', '--gui3-activity-item-size', '--gui3-activity-icon-size',
          '--gui3-tab-height', '--gui3-sidebar-width', '--gui3-sidebar-min-width',
          '--gui3-view-title-height', '--gui3-pane-header-height', '--gui3-status-bar-height',
          '--gui3-row-height', '--gui3-table-row-height', '--gui3-table-header-height',
          '--gui3-control-height', '--gui3-action-target-size', '--gui3-toolbar-height',
          '--gui3-popover-header-shift', '--gui3-editor-bg', '--gui3-editor-fg',
          '--gui3-focus-ring', '--gui3-motion-fast'
        ];
        const computedTokens = {};
        for (const k of tokenKeys) computedTokens[k] = cs.getPropertyValue(k).trim();
        return {
          command: 'ui.inspect',
          hostKind: window.opener ? 'browser-auxiliary-window' : 'standalone-browser',
          documentTitle: document.title,
          attributes: {
            theme: root.getAttribute('data-gui3-theme') || 'light',
            density: root.getAttribute('data-gui3-density') || 'compact',
            rail: root.getAttribute('data-gui3-chrome') || 'regular',
            tabs: root.getAttribute('data-gui3-tabs') || 'regular'
          },
          computedTokens,
          activeFocusId: active?.id || active?.getAttribute?.('aria-label') || active?.tagName?.toLowerCase() || null,
          focusTrail: focusTrail.slice(-12),
          portalCount: document.querySelectorAll('[data-gui3-portal]').length,
          openDialogs: document.querySelectorAll('dialog[open], [role="dialog"], [role="menu"], [role="listbox"]').length,
          gui3InputFocus: isTextEntry
        };
      }
      if (id === 'engine.execute') {
        if (payload.action === 'setMode') {
          if (payload.theme) root.setAttribute('data-gui3-theme', payload.theme);
          if (payload.density) root.setAttribute('data-gui3-density', payload.density);
          if (payload.rail) root.setAttribute('data-gui3-chrome', payload.rail);
          if (payload.tabs) root.setAttribute('data-gui3-tabs', payload.tabs);
          return { ok: true };
        }
        if (payload.action === 'setHostVariable') {
          root.style.setProperty(payload.name, payload.value);
          return { ok: true };
        }
        if (payload.action === 'clearHostVariable') {
          root.style.removeProperty(payload.name);
          return { ok: true };
        }
        if (payload.action === 'focus' && payload.selector) {
          const el = document.querySelector(payload.selector);
          if (el) el.focus({ preventScroll: true });
          return { ok: Boolean(el), activeFocusId: document.activeElement?.id || null };
        }
      }
      throw new Error('Unsupported bridge command: ' + id);
    }
  };
  return true;
})()
`;
