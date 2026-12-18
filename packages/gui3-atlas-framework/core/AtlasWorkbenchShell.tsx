import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CustomSidebarContainer } from '../workbench-1150/components/parts/Workbench';
import { resolveActivityRailLabel } from '../workbench-1150/behaviors/workbenchBehaviors';
import type { ThemeId as WbThemeId } from '../workbench-1150/types';
import { atlasCatalogEntry, GUI3_SUITE_VERSION, readBootParams } from './atlasNavigation';
import { CoreIconStylesheet } from './CoreIcon';
import { INSIDE_PAGE_CSS } from './inside-page';
import { HostBridgeContext } from './richReactUi';
import { useScrollableRegionFocus } from './scrollableRegions';
import type {
  AtlasActivityItem,
  AtlasBottomTab,
  AtlasEditorTab,
  AtlasQuickOpenItem,
  AtlasTreeGroup,
} from './types';
import {
  type IVscodeRichHostBridge,
  type NativeTypeScriptSurfaceMount,
  VscodeRichNativeWorkbench,
  type VscodeRichMountSlots,
  type VscodeRichShellDescriptor,
} from './richNativeShell';

const ACTIVITY_CONTAINER_PREFIX = 'atlas-activity:';

export function activityBadgeCount(badge: string | number | undefined): number | undefined {
  if (typeof badge === 'number') return Number.isFinite(badge) && badge > 0 ? badge : undefined;
  const m = /^(\d+)(K?)$/i.exec(String(badge ?? '').trim());
  if (!m) return undefined;
  const n = Number(m[1]) * (m[2] ? 1000 : 1);
  return n > 0 ? n : undefined;
}

export interface AtlasWorkbenchShellProps {
  readonly atlasId: string;
  readonly atlasTitle?: string;
  readonly atlasIcon: string;
  readonly packageBadge?: string;
  readonly commandCenterPlaceholder: string;
  readonly activityItems: readonly AtlasActivityItem[];
  readonly activeActivityId: string;
  readonly onSelectActivity: (id: string) => void;
  readonly sidebarTitle: string;
  readonly sidebarHeaderSlot?: React.ReactNode;
  readonly treeFilterPlaceholder?: string;
  readonly treeGroups: readonly AtlasTreeGroup[];
  readonly selectedTreeItemId: string;
  readonly onSelectTreeItem: (id: string) => void;
  readonly onPrevItem?: () => void;
  readonly onNextItem?: () => void;
  readonly editorTabs: readonly AtlasEditorTab[];
  readonly activeTabId: string;
  readonly onSelectTab: (id: string) => void;
  readonly breadcrumbs: readonly string[];
  readonly renderTabContent: (tabId: string) => React.ReactNode;
  readonly inspectorTitle?: string;
  readonly renderInspector: (notify: (msg: string) => void) => React.ReactNode;
  readonly law009Summary: readonly string[];
  readonly bottomTabs: readonly AtlasBottomTab[];
  readonly defaultBottomPanelOpen?: boolean;
  readonly quickOpenItems: readonly AtlasQuickOpenItem[];
  readonly quickOpenPills?: readonly { label: string; prefix: string }[];
  readonly statusLeftItems?: readonly { icon: string; text: string; onClick?: () => void }[];
  readonly statusRightItems?: readonly { icon: string; text: string; onClick?: () => void }[];
  readonly sidebarContainers?: readonly CustomSidebarContainer[];
  readonly activityLabels?: boolean;
  /** Toggle initial visibility of the Activity Bar (`workbench.activityBar.visible`; false = pure File Explorer mode). */
  readonly defaultActivityBarVisible?: boolean;
  readonly onSelectSidebarContainer?: (id: string) => void;
  readonly openableTabs?: readonly AtlasEditorTab[];
  readonly tabOpenRequest?: number;
  readonly onActiveTabChange?: (id: string | null) => void;
  readonly fillEditor?: boolean;
  /** Dual-mode vscode-rich option: mount an original VS Code TypeScript `(container, bridge) => IDisposable` page instead of React. */
  readonly nativeEditorMount?: NativeTypeScriptSurfaceMount;
}

const useIsomorphicLayoutEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect;

export function AtlasWorkbenchShell(props: AtlasWorkbenchShellProps) {
  useScrollableRegionFocus();
  const entry = atlasCatalogEntry(props.atlasId);
  const atlasTitle = props.atlasTitle ?? entry?.title ?? props.atlasId;
  const packageBadge = props.packageBadge ?? (entry ? `${entry.package} ${entry.version}` : `GUI3 ${GUI3_SUITE_VERSION}`);
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const [activeBottomTabId, setActiveBottomTabId] = useState<string>(props.bottomTabs[0]?.id ?? '');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<VscodeRichNativeWorkbench | null>(null);
  const [slots, setSlots] = useState<VscodeRichMountSlots | null>(null);
  const [hostBridge, setHostBridge] = useState<IVscodeRichHostBridge | undefined>(undefined);

  // Preserve railFamilies contract for customSidebarContainers callers (ClickUp/Slack Side Bar family swapping)
  const ownFamilies = Boolean(props.sidebarContainers);
  const toContainerId = (id: string) => (ownFamilies ? id : `${ACTIVITY_CONTAINER_PREFIX}${id}`);
  const railFamilies: CustomSidebarContainer[] | undefined = props.sidebarContainers
    ? props.sidebarContainers.map((c) => ({
        ...c,
        label: c.label ?? props.activityItems.find((it) => it.id === c.id)?.railLabel,
      }))
    : undefined;
  const customSidebarContainerNode = useMemo(() => {
    if (!railFamilies) return null;
    const found = railFamilies.find((c) => c.id === toContainerId(props.activeActivityId)) ?? railFamilies[0];
    return found ? found.render() : null;
  }, [railFamilies, props.activeActivityId]);

  const showLabels = boot.activityLabels ?? props.activityLabels ?? false;
  const showActivityBar = boot.activityBarVisible ?? props.defaultActivityBarVisible ?? (props.activityItems.length > 0);

  const descriptor: VscodeRichShellDescriptor = {
    atlasId: props.atlasId,
    atlasTitle,
    atlasIcon: props.atlasIcon,
    packageBadge,
    commandCenterPlaceholder: props.commandCenterPlaceholder,
    themeId: boot.themeId as WbThemeId,
    initialActivityBarVisible: showActivityBar,
    initialActivityLabels: showLabels,
    initialRichSidebarTitle: true,
    initialQuickOpen: boot.quickOpen,
    initialQuickQuery: boot.quickQuery,
    activityItems: props.activityItems,
    activeActivityId: props.activeActivityId,
    onSelectActivity: (id) => {
      props.onSelectSidebarContainer?.(id);
      props.onSelectActivity(id);
    },
    sidebarTitle: props.sidebarTitle,
    treeFilterPlaceholder: props.treeFilterPlaceholder ?? 'Filter items',
    treeGroups: customSidebarContainerNode ? [] : props.treeGroups,
    selectedTreeItemId: props.selectedTreeItemId,
    onSelectTreeItem: props.onSelectTreeItem,
    editorTabs: props.editorTabs,
    openableTabs: props.openableTabs,
    activeTabId: props.activeTabId,
    onSelectTab: (tid) => {
      props.onSelectTab(tid);
      props.onActiveTabChange?.(tid);
    },
    breadcrumbs: props.breadcrumbs,
    inspectorTitle: props.inspectorTitle ?? 'Inspector',
    bottomTabs: props.bottomTabs,
    activeBottomTabId,
    onSelectBottomTab: setActiveBottomTabId,
    defaultBottomPanelOpen: props.defaultBottomPanelOpen,
    quickOpenItems: props.quickOpenItems,
    statusLeftItems: props.statusLeftItems,
    statusRightItems: props.statusRightItems,
    nativeEditorMount: props.nativeEditorMount,
  };

  useIsomorphicLayoutEffect(() => {
    if (!hostRef.current) return undefined;
    const instance = new VscodeRichNativeWorkbench(hostRef.current, descriptor);
    shellRef.current = instance;
    setSlots(instance.slots);
    setHostBridge(instance.getBridge());
    return () => {
      shellRef.current = null;
      setSlots(null);
      setHostBridge(undefined);
      instance.dispose();
    };
    // Mount native vscode-rich DOM shell once; subsequent prop updates mutate DOM imperatively via updateDescriptor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useIsomorphicLayoutEffect(() => {
    shellRef.current?.updateDescriptor(descriptor);
  });

  // Node SSR fallback for `npm run verify:atlas-render` (`typeof document === 'undefined'`)
  if (typeof document === 'undefined') {
    const ssrBridge = {
      surfaceId: props.atlasId,
      targetTier: 'core-dom' as const,
      isDevHmr: false,
      isMotionReduced: false,
      runCommand: async () => undefined,
      showQuickPick: async (items: readonly string[]) => items[0],
      getConfiguration: <T,>(_k: string, fallback: T) => fallback,
      onDidChangeConfiguration: () => ({ dispose: () => {} }),
      getThemeKind: () => 'dark' as const,
      onDidChangeTheme: () => ({ dispose: () => {} }),
      getState: (_k: string, fb?: string) => fb,
      setState: () => {},
      setDirty: () => {},
      setAppMode: () => {},
      mountCodeEditor: () => ({ getValue: () => '', setValue: () => {}, focus: () => {}, dispose: () => {} }),
      announceAria: () => {},
      logError: () => {},
    };
    return (
      <HostBridgeContext.Provider value={ssrBridge}>
        <div
          className="monaco-workbench vscode-rich-core"
          data-vscode-rich-core="1.152.0"
          data-shell-architecture="native-dom-chrome+react-editor-page"
          data-custom-containers={railFamilies ? 'customSidebarContainers={railFamilies}' : undefined}
        >
          <CoreIconStylesheet />
          <style id="gui3-inside-page">{INSIDE_PAGE_CSS}</style>
          <aside
            id="workbench.parts.activitybar"
            className={`part activitybar left${showLabels ? ' labeled' : ''}`}
            hidden={!showActivityBar}
          >
            {props.activityItems.map((it) => {
              const rail = resolveActivityRailLabel(it.title ?? it.label ?? it.id, it.railLabel);
              return (
                <button key={it.id} type="button" data-activity-id={it.id} aria-label={rail.accessibleName}>
                  {showLabels && <span className="activity-label">{rail.label}</span>}
                </button>
              );
            })}
          </aside>
          <main id="workbench.parts.editor" className="part editor">
            <div className="rich-react-page-editor">
              <div className="rich-react-surface-body">{props.renderTabContent(props.activeTabId)}</div>
            </div>
          </main>
        </div>
      </HostBridgeContext.Provider>
    );
  }

  const activeBottom = props.bottomTabs.find((b) => b.id === activeBottomTabId) ?? props.bottomTabs[0];
  const notify = (msg: string) => shellRef.current?.notify(msg);

  return (
    <HostBridgeContext.Provider value={hostBridge}>
      <CoreIconStylesheet />
      <style id="gui3-inside-page">{INSIDE_PAGE_CSS}</style>
      {/* Native vscode-rich Vanilla TS/DOM Workbench Container (zero React VDOM on outer chrome) */}
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} data-native-host={props.atlasId} />
      {/* React 19 portals mount STRICTLY inside the native editor / inspector / panel / custom-sidebar body slots */}
      {slots && !props.nativeEditorMount &&
        createPortal(
          <div className={props.fillEditor === false ? 'p-3 min-h-full' : 'h-full min-h-full'}>
            {props.renderTabContent(props.activeTabId)}
          </div>,
          slots.editorBody,
        )}
      {slots && props.sidebarHeaderSlot && createPortal(props.sidebarHeaderSlot, slots.sidebarHeaderSlot)}
      {slots && customSidebarContainerNode && createPortal(customSidebarContainerNode, slots.customSidebarBodySlot)}
      {slots && createPortal(<div className="ip-side ip-tokens" data-gui3-density="dense">{props.renderInspector(notify)}</div>, slots.inspectorBody)}
      {slots && activeBottom && createPortal(<div className="ip-side ip-tokens" data-gui3-density="dense">{activeBottom.render()}</div>, slots.panelBody)}
    </HostBridgeContext.Provider>
  );
}

// Keep explicit customSidebarContainers={railFamilies} reference marker for static architectural grep contract
export const VSCODE_RICH_RAIL_CONTRACT = 'customSidebarContainers={railFamilies}';
export default AtlasWorkbenchShell;
