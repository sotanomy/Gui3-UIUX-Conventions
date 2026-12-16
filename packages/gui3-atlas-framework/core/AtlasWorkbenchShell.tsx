import React, { useMemo, useState } from 'react';
import { Workbench, type CustomSidebarContainer } from '../workbench-1150/components/parts/Workbench';
import type { EditorTab, QuickPickEntry, ThemeId as WbThemeId } from '../workbench-1150/types';
import { atlasCatalogEntry, GUI3_SUITE_VERSION, GUI3_V0130_ATLAS_ROUTES, readBootParams, resolveAtlasHref } from './atlasNavigation';
import { CoreIconStylesheet, Icon } from './CoreIcon';
import { useScrollableRegionFocus } from './scrollableRegions';
import { INSIDE_PAGE_CSS, Search, Segmented } from './inside-page';
import type {
  AtlasActivityItem,
  AtlasBottomTab,
  AtlasEditorTab,
  AtlasQuickOpenItem,
  AtlasTreeGroup,
  ThemeId,
} from './types';

export interface AtlasWorkbenchShellProps {
  readonly atlasId: string;
  /** Defaults to the atlas's catalog title, so every atlas is named the same way. */
  readonly atlasTitle?: string;
  readonly atlasIcon: string;
  /** Defaults to the catalog's package and version. */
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
  /** Opt-in: Activity Bar families that replace the single explorer tree. */
  readonly sidebarContainers?: readonly CustomSidebarContainer[];
  readonly onSelectSidebarContainer?: (id: string) => void;
  /** Opt-in: pages that open as editor tabs when `activeTabId` names them. */
  readonly openableTabs?: readonly AtlasEditorTab[];
  /** Opt-in: bump to re-open `activeTabId` after the user closed its tab. */
  readonly tabOpenRequest?: number;
  readonly onActiveTabChange?: (id: string | null) => void;
  /** Pages fill the editor (toolbar, data plane, readout); `false` keeps the old padded card. */
  readonly fillEditor?: boolean;
}

export function AtlasWorkbenchShell(props: AtlasWorkbenchShellProps) {
  useScrollableRegionFocus();
  const entry = atlasCatalogEntry(props.atlasId);
  const atlasTitle = props.atlasTitle ?? entry?.title ?? props.atlasId;
  const packageBadge = props.packageBadge ?? (entry ? `${entry.package} ${entry.version}` : `GUI3 ${GUI3_SUITE_VERSION}`);
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const [treeFilter, setTreeFilter] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [activeBottomTabId, setActiveBottomTabId] = useState<string>(props.bottomTabs[0]?.id ?? '');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((c) => (c === msg ? null : c)), 2600);
  };

  const toWbTab = (t: AtlasEditorTab): EditorTab => ({
    id: t.id,
    resourceId: t.id,
    title: t.label,
    description: packageBadge,
    breadcrumbs: [...props.breadcrumbs, t.label],
    icon: (t.icon as any) || 'file-code',
    preview: false,
    pinned: false,
    dirty: false,
    slotKind: 'container-slot',
  });

  const wbOpenableTabs: EditorTab[] | undefined = useMemo(
    () => props.openableTabs?.map(toWbTab),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.openableTabs, packageBadge, props.breadcrumbs]
  );

  const wbTabs: EditorTab[] = useMemo(
    () =>
      props.editorTabs.map((t) => ({
        id: t.id,
        resourceId: t.id,
        title: t.label,
        description: packageBadge,
        breadcrumbs: [...props.breadcrumbs, t.label],
        icon: (t.icon as any) || 'file-code',
        preview: false,
        pinned: false,
        dirty: false,
        slotKind: 'container-slot',
      })),
    [props.editorTabs, packageBadge, props.breadcrumbs]
  );

  const extraQuickEntries: QuickPickEntry[] = useMemo(
    () => [
      ...props.quickOpenItems.map((q) => ({
        id: `domain-qo-${q.id}`,
        label: q.label,
        description: String(q.detail ?? q.badge ?? ''),
        groupLabel: atlasTitle,
        icon: (q.icon as any) || 'symbol-misc',
        action: `domain-qo:${q.id}`,
      })),
      ...GUI3_V0130_ATLAS_ROUTES.filter((r) => r.id !== props.atlasId).map((r) => ({
        id: `switch-atlas-${r.id}`,
        label: `Open ${r.title}`,
        description: r.pagesRoute,
        groupLabel: 'Atlases',
        icon: 'window' as any,
        action: `open-atlas:${resolveAtlasHref(r.id, boot.themeId)}`,
      })),
    ],
    [props.quickOpenItems, atlasTitle, props.atlasId, boot.themeId]
  );

  const filteredGroups = useMemo(() => {
    const q = treeFilter.trim().toLowerCase();
    if (!q) return props.treeGroups;
    return props.treeGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.label.toLowerCase().includes(q) ||
            String(it.badge ?? '').toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [props.treeGroups, treeFilter]);

  const customExplorerSlot = (
    <div className="ip-side ip-tokens" data-gui3-density="dense">
      <div className="ip-pane-head">
        <span className="ip-ellipsis">{props.sidebarTitle}</span>
        <span className="ip-count">{packageBadge}</span>
      </div>
      {props.sidebarHeaderSlot}
      <div className="ip-side-search">
        <Search
          label={props.treeFilterPlaceholder || 'Filter items'}
          placeholder={props.treeFilterPlaceholder || 'Filter items'}
          value={treeFilter}
          onChange={setTreeFilter}
        />
      </div>
      <div role="tree" aria-label={props.sidebarTitle} className="ip-scroll ip-grow">
        {filteredGroups.map((g) => {
          const isCollapsed = Boolean(collapsedGroups[g.id]);
          return (
            <div key={g.id} role="none">
              <button
                type="button"
                role="treeitem"
                aria-expanded={!isCollapsed}
                onClick={() => setCollapsedGroups((p) => ({ ...p, [g.id]: !p[g.id] }))}
                className="ip-xrow ip-xgroup"
              >
                <Icon name={isCollapsed ? 'chevron-right' : 'chevron-down'} />
                <span className="ip-ellipsis">{g.label ?? g.title}</span>
                {g.badge !== undefined && <span className="ip-count">{g.badge}</span>}
              </button>
              {!isCollapsed && (
                <div role="group">
                  {g.items.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      role="treeitem"
                      aria-selected={it.id === props.selectedTreeItemId}
                      onClick={() => props.onSelectTreeItem(it.id)}
                      className="ip-xrow ip-xleaf"
                      title={it.title}
                    >
                      {it.icon && <Icon name={it.icon} />}
                      <span className="ip-ellipsis">{it.label}</span>
                      {it.badge !== undefined && <span className="ip-count">{it.badge}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const customAuxSlot = (
    <div className="ip-side ip-tokens" data-gui3-density="dense">
      <div className="ip-pane-head">
        <span className="ip-ellipsis">{props.inspectorTitle || 'Inspector'}</span>
        {toastMsg && (
          <span className="ip-notice ip-ellipsis" role="status">
            {toastMsg}
          </span>
        )}
      </div>
      <div className="ip-side-body">{props.renderInspector(notify)}</div>
    </div>
  );

  const activeBottom = props.bottomTabs.find((b) => b.id === activeBottomTabId) || props.bottomTabs[0];
  const customPanelSlot = activeBottom ? (
    <div className="ip-side ip-tokens" data-gui3-density="dense">
      {props.bottomTabs.length > 1 && (
        <div className="ip-toolbar">
          <Segmented
            label="Panel view"
            value={activeBottom.id}
            onChange={setActiveBottomTabId}
            options={props.bottomTabs.map((b) => ({ value: b.id, label: b.label }))}
          />
        </div>
      )}
      <div className="ip-side-body ip-grow">{activeBottom.render()}</div>
    </div>
  ) : undefined;

  return (
    <>
      <CoreIconStylesheet />
      <style id="gui3-inside-page">{INSIDE_PAGE_CSS}</style>
      <Workbench
        atlasTitle={atlasTitle}
        commandCenterTitle={props.commandCenterPlaceholder}
        auxTitle={props.inspectorTitle || 'Inspector'}
        initialTheme={boot.themeId as WbThemeId}
        initialQuickOpen={boot.quickOpen}
        initialQuickQuery={boot.quickQuery}
        initialTabs={wbTabs}
        activeTabOverrideId={props.activeTabId}
        onSelectTabOverride={(tid) => props.onSelectTab(tid)}
        renderEditorSlot={(tab) => (
          <div className={props.fillEditor === false ? 'p-3 min-h-full' : 'h-full min-h-full'}>
            {props.renderTabContent(tab.resourceId || tab.id)}
          </div>
        )}
        availableTabs={wbOpenableTabs}
        tabOpenRequest={props.tabOpenRequest}
        onActiveEditorTabChange={props.onActiveTabChange}
        customSidebarContainers={props.sidebarContainers as CustomSidebarContainer[] | undefined}
        onActiveSidebarContainerChange={props.onSelectSidebarContainer}
        customExplorerSlot={customExplorerSlot}
        customAuxSlot={customAuxSlot}
        customPanelSlot={customPanelSlot}
        extraQuickPickEntries={extraQuickEntries}
        onRunCustomQuickAction={(action) => {
          if (action.startsWith('domain-qo:')) {
            const qid = action.slice('domain-qo:'.length);
            const found = props.quickOpenItems.find((q) => q.id === qid);
            if (found) {
              found.onSelect();
              return true;
            }
          }
          return false;
        }}
      />
    </>
  );
}
