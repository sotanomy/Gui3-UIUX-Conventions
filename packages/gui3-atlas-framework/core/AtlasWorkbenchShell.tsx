import React, { useMemo, useState } from 'react';
import { Workbench, type CustomSidebarContainer } from '../workbench-1150/components/parts/Workbench';
import type { EditorTab, QuickPickEntry, ThemeId as WbThemeId } from '../workbench-1150/types';
import { GUI3_V0130_ATLAS_ROUTES, readBootParams, resolveAtlasHref } from './atlasNavigation';
import { CoreIconStylesheet, Icon } from './CoreIcon';
import { useScrollableRegionFocus } from './scrollableRegions';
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
  readonly atlasTitle: string;
  readonly atlasIcon: string;
  readonly packageBadge: string;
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
  /** Opt-in: let page content fill the editor instead of sitting in a padded card. */
  readonly fillEditor?: boolean;
}

export function AtlasWorkbenchShell(props: AtlasWorkbenchShellProps) {
  useScrollableRegionFocus();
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
    description: props.packageBadge,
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
    [props.openableTabs, props.packageBadge, props.breadcrumbs]
  );

  const wbTabs: EditorTab[] = useMemo(
    () =>
      props.editorTabs.map((t) => ({
        id: t.id,
        resourceId: t.id,
        title: t.label,
        description: props.packageBadge,
        breadcrumbs: [...props.breadcrumbs, t.label],
        icon: (t.icon as any) || 'file-code',
        preview: false,
        pinned: false,
        dirty: false,
        slotKind: 'container-slot',
      })),
    [props.editorTabs, props.packageBadge, props.breadcrumbs]
  );

  const extraQuickEntries: QuickPickEntry[] = useMemo(
    () => [
      ...props.quickOpenItems.map((q) => ({
        id: `domain-qo-${q.id}`,
        label: q.label,
        description: q.detail || q.badge || '',
        groupLabel: props.atlasTitle,
        icon: (q.icon as any) || 'symbol-misc',
        action: `domain-qo:${q.id}`,
      })),
      ...GUI3_V0130_ATLAS_ROUTES.filter((r) => r.id !== props.atlasId).map((r) => ({
        id: `switch-atlas-${r.id}`,
        label: `Open Separated Atlas: ${r.code} — ${r.shortLabel}`,
        description: r.pagesRoute,
        groupLabel: 'Separated Atlases Suite',
        icon: 'window' as any,
        action: `open-atlas:${resolveAtlasHref(r.id, boot.themeId)}`,
      })),
    ],
    [props.quickOpenItems, props.atlasTitle, props.atlasId, boot.themeId]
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
            (it.badge && it.badge.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [props.treeGroups, treeFilter]);

  const customExplorerSlot = (
    <div className="p-2 flex flex-col gap-2 text-[12px]">
      <div className="flex items-center justify-between px-1">
        <span className="font-semibold uppercase tracking-wide text-[11px] opacity-85">
          {props.sidebarTitle}
        </span>
        <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--gui3-wb-badge-background)] text-[var(--gui3-wb-badge-foreground)]">
          {props.packageBadge}
        </span>
      </div>
      {props.sidebarHeaderSlot}
      <input
        type="search"
        aria-label={props.treeFilterPlaceholder || 'Filter domain explorer'}
        placeholder={props.treeFilterPlaceholder || 'Filter items...'}
        value={treeFilter}
        onChange={(e) => setTreeFilter(e.target.value)}
        className="w-full h-[26px] px-2 rounded text-[12px] border outline-none"
        style={{
          backgroundColor: 'var(--gui3-wb-input-background)',
          color: 'var(--gui3-wb-input-foreground)',
          borderColor: 'var(--gui3-wb-input-border, var(--gui3-wb-surface-border))',
        }}
      />
      <div role="tree" aria-label={props.sidebarTitle} className="flex flex-col gap-1">
        {filteredGroups.map((g) => {
          const isCollapsed = Boolean(collapsedGroups[g.id]);
          return (
            <div key={g.id} role="none" className="flex flex-col">
              <button
                type="button"
                role="treeitem"
                aria-expanded={!isCollapsed}
                onClick={() => setCollapsedGroups((p) => ({ ...p, [g.id]: !p[g.id] }))}
                className="h-[22px] px-1 flex items-center justify-between text-left font-semibold text-[11px] rounded hover:bg-[var(--gui3-wb-list-hoverBackground)]"
              >
                <span className="flex items-center gap-1 truncate">
                  <Icon name={isCollapsed ? 'chevron-right' : 'chevron-down'} size={13} />
                  <span className="truncate">{g.label}</span>
                </span>
                {g.badge && <span className="text-[10.5px] text-[var(--gui3-wb-descriptionForeground)]">{g.badge}</span>}
              </button>
              {!isCollapsed && (
                <div role="group" className="pl-2 flex flex-col gap-0.5 mt-0.5">
                  {g.items.map((it) => {
                    const active = it.id === props.selectedTreeItemId;
                    return (
                      <button
                        key={it.id}
                        type="button"
                        role="treeitem"
                        aria-selected={active}
                        onClick={() => props.onSelectTreeItem(it.id)}
                        className="h-[22px] px-1.5 flex items-center justify-between text-left text-[12px] rounded truncate"
                        style={{
                          backgroundColor: active
                            ? 'var(--gui3-wb-list-activeSelectionBackground)'
                            : undefined,
                          color: active
                            ? 'var(--gui3-wb-list-activeSelectionForeground)'
                            : undefined,
                        }}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          {it.icon && <Icon name={it.icon} size={14} />}
                          <span className="truncate">{it.label}</span>
                        </span>
                        {it.badge && <span className="text-[10.5px] text-[var(--gui3-wb-descriptionForeground)] ml-1 shrink-0">{it.badge}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const customAuxSlot = (
    <div className="p-2.5 flex flex-col gap-2.5 text-[12px]">
      <div className="flex items-center justify-between border-b pb-1.5" style={{ borderColor: 'var(--gui3-wb-surface-border)' }}>
        <span className="font-semibold uppercase tracking-wide text-[11px]">
          {props.inspectorTitle || 'Domain Inspector'}
        </span>
        {toastMsg && (
          <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#005fb8] text-white">
            {toastMsg}
          </span>
        )}
      </div>
      {props.renderInspector(notify)}
    </div>
  );

  const activeBottom = props.bottomTabs.find((b) => b.id === activeBottomTabId) || props.bottomTabs[0];
  const customPanelSlot = activeBottom ? (
    <div className="p-2.5 flex flex-col gap-2 text-[12px] h-full">
      <div className="flex items-center gap-1.5 border-b pb-1.5 shrink-0" style={{ borderColor: 'var(--gui3-wb-surface-border)' }}>
        {props.bottomTabs.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setActiveBottomTabId(b.id)}
            className="px-2 py-0.5 rounded text-[11.5px] font-medium"
            style={{
              backgroundColor:
                b.id === activeBottom.id ? 'var(--gui3-wb-list-activeSelectionBackground)' : 'transparent',
              color:
                b.id === activeBottom.id ? 'var(--gui3-wb-list-activeSelectionForeground)' : undefined,
            }}
          >
            {b.label}
          </button>
        ))}
      </div>
      <div className="flex-1 min-h-0 overflow-auto">{activeBottom.render()}</div>
    </div>
  ) : undefined;

  return (
    <>
      <CoreIconStylesheet />
      <Workbench
        atlasTitle={props.atlasTitle}
        commandCenterTitle={props.commandCenterPlaceholder}
        auxTitle={props.inspectorTitle || 'Inspector'}
        initialTheme={boot.themeId as WbThemeId}
        initialQuickOpen={boot.quickOpen}
        initialQuickQuery={boot.quickQuery}
        initialTabs={wbTabs}
        activeTabOverrideId={props.activeTabId}
        onSelectTabOverride={(tid) => props.onSelectTab(tid)}
        renderEditorSlot={(tab) => (
          <div className={props.fillEditor ? 'h-full min-h-full' : 'p-3 min-h-full'}>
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
