import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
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

/** Rail families built from `activityItems` get this prefix, so they never meet a stock container id. */
const ACTIVITY_CONTAINER_PREFIX = 'atlas-activity:';

/** The rail badge is a count; atlas badges such as `1K` or `727` become numbers, anything else is dropped. */
export function activityBadgeCount(badge: string | number | undefined): number | undefined {
  if (typeof badge === 'number') return Number.isFinite(badge) && badge > 0 ? badge : undefined;
  const m = /^(\d+)(K?)$/i.exec(String(badge ?? '').trim());
  if (!m) return undefined;
  const n = Number(m[1]) * (m[2] ? 1000 : 1);
  return n > 0 ? n : undefined;
}

type ExplorerRow =
  | { readonly kind: 'group'; readonly key: string; readonly group: AtlasTreeGroup }
  | { readonly kind: 'leaf'; readonly key: string; readonly groupKey: string; readonly item: AtlasTreeGroup['items'][number] };

/**
 * The Side Bar explorer works like the workbench tree: one tab stop (the tree), arrow keys move the focused row
 * (aria-activedescendant), Enter or Space opens it, Right and Left expand and collapse. Rows are 24 px list rows
 * (`density.table-row-height`), the minimum pointer target for clickable rows.
 */
function ExplorerTree(props: {
  readonly label: string;
  readonly groups: readonly AtlasTreeGroup[];
  readonly collapsed: Readonly<Record<string, boolean>>;
  readonly onToggle: (groupId: string) => void;
  readonly selectedId?: string;
  readonly onSelect: (itemId: string) => void;
}) {
  const { groups, collapsed, selectedId } = props;
  const prefix = useId();
  const rows = useMemo<ExplorerRow[]>(
    () =>
      groups.flatMap((g) => {
        const groupKey = `g:${g.id}`;
        const head: ExplorerRow = { kind: 'group', key: groupKey, group: g };
        return collapsed[g.id] ? [head] : [head, ...g.items.map((item): ExplorerRow => ({ kind: 'leaf', key: `i:${g.id}:${item.id}`, groupKey, item }))];
      }),
    [groups, collapsed]
  );
  const [activeKey, setActiveKey] = useState<string | undefined>(undefined);
  const active =
    rows.find((r) => r.key === activeKey) ?? rows.find((r) => r.kind === 'leaf' && r.item.id === selectedId) ?? rows[0];
  const domId = (r: ExplorerRow) => `${prefix}${r.key}`.replace(/\s/g, '_');
  const scrollTo = useRef<string | null>(null);
  useEffect(() => {
    if (!scrollTo.current) return;
    document.getElementById(scrollTo.current)?.scrollIntoView({ block: 'nearest' });
    scrollTo.current = null;
  });

  const open = (r: ExplorerRow) => (r.kind === 'group' ? props.onToggle(r.group.id) : props.onSelect(r.item.id));
  const moveTo = (r: ExplorerRow | undefined) => {
    if (!r) return;
    setActiveKey(r.key);
    scrollTo.current = domId(r);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!active) return;
    const i = rows.indexOf(active);
    let handled = true;
    if (e.key === 'ArrowDown') moveTo(rows[Math.min(rows.length - 1, i + 1)]);
    else if (e.key === 'ArrowUp') moveTo(rows[Math.max(0, i - 1)]);
    else if (e.key === 'Home') moveTo(rows[0]);
    else if (e.key === 'End') moveTo(rows[rows.length - 1]);
    else if (e.key === 'Enter' || e.key === ' ') open(active);
    else if (e.key === 'ArrowRight' && active.kind === 'group') {
      if (collapsed[active.group.id]) props.onToggle(active.group.id);
      else moveTo(rows[i + 1]?.kind === 'leaf' ? rows[i + 1] : undefined);
    } else if (e.key === 'ArrowLeft') {
      if (active.kind === 'leaf') moveTo(rows.find((r) => r.key === active.groupKey));
      else if (!collapsed[active.group.id]) props.onToggle(active.group.id);
    } else handled = false;
    if (handled) e.preventDefault();
  };

  return (
    <div
      role="tree"
      aria-label={props.label}
      className="ip-scroll ip-grow ip-xtree"
      tabIndex={0}
      aria-activedescendant={active ? domId(active) : undefined}
      onKeyDown={onKeyDown}
    >
      {groups.map((g) => {
        const isCollapsed = Boolean(collapsed[g.id]);
        const head = rows.find((r) => r.key === `g:${g.id}`)!;
        return (
          <div key={g.id} role="none">
            <div
              id={domId(head)}
              role="treeitem"
              aria-level={1}
              aria-expanded={!isCollapsed}
              onClick={() => {
                setActiveKey(head.key);
                open(head);
              }}
              className={`ip-xrow ip-xgroup${active === head ? ' ip-active' : ''}`}
            >
              <Icon name={isCollapsed ? 'chevron-right' : 'chevron-down'} />
              <span className="ip-ellipsis">{g.label ?? g.title}</span>
              {g.badge !== undefined && <span className="ip-count">{g.badge}</span>}
            </div>
            {!isCollapsed && (
              <div role="group">
                {g.items.map((it) => {
                  const row = rows.find((r) => r.key === `i:${g.id}:${it.id}`)!;
                  return (
                    <div
                      key={it.id}
                      id={domId(row)}
                      role="treeitem"
                      aria-level={2}
                      aria-selected={it.id === selectedId}
                      onClick={() => {
                        setActiveKey(row.key);
                        open(row);
                      }}
                      className={`ip-xrow ip-xleaf${active === row ? ' ip-active' : ''}`}
                      title={it.title}
                    >
                      {it.icon && <Icon name={it.icon} />}
                      <span className="ip-ellipsis">{it.label}</span>
                      {it.badge !== undefined && <span className="ip-count">{it.badge}</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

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
  /**
   * Opt-in: Activity Bar families that draw their own Side Bar. Without them every `activityItems` entry becomes
   * a rail family that shows its own `treeGroups`, or the atlas tree.
   */
  readonly sidebarContainers?: readonly CustomSidebarContainer[];
  /**
   * Start with Activity Bar labels on. Use it when each item swaps the Side Bar to its own list; the user can
   * still switch labels from the rail's menu, and `?labels=1` or `?labels=0` in the URL overrides it.
   */
  readonly activityLabels?: boolean;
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

  const filterGroups = (groups: readonly AtlasTreeGroup[]): readonly AtlasTreeGroup[] => {
    const q = treeFilter.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.label.toLowerCase().includes(q) ||
            String(it.badge ?? '').toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  };

  const renderTree = (sidebarTitle: string, groups: readonly AtlasTreeGroup[]) => {
    const filteredGroups = filterGroups(groups);
    return (
    <div className="ip-side ip-tokens" data-gui3-density="dense">
      <div className="ip-pane-head">
        <span className="ip-ellipsis">{sidebarTitle}</span>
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
      <ExplorerTree
        label={sidebarTitle}
        groups={filteredGroups}
        collapsed={collapsedGroups}
        onToggle={(id) => setCollapsedGroups((p) => ({ ...p, [id]: !p[id] }))}
        selectedId={props.selectedTreeItemId}
        onSelect={props.onSelectTreeItem}
      />
    </div>
    );
  };

  const customExplorerSlot = renderTree(props.sidebarTitle, props.treeGroups);

  // Each Activity Bar item is a rail family with its own Side Bar view (ClickUp, Slack, Teams, Postman and
  // Zoho swap the Side Bar the same way). Atlas-drawn families keep their ids; generated ones are prefixed.
  const ownFamilies = Boolean(props.sidebarContainers);
  const toContainerId = (id: string) => (ownFamilies ? id : `${ACTIVITY_CONTAINER_PREFIX}${id}`);
  const railFamilies: CustomSidebarContainer[] | undefined = props.sidebarContainers
    ? props.sidebarContainers.map((c) => ({
        ...c,
        label: c.label ?? props.activityItems.find((it) => it.id === c.id)?.railLabel,
      }))
    : props.activityItems.length > 0
    ? props.activityItems.map((it) => {
        const title = it.title ?? it.label ?? it.id;
        return {
          id: toContainerId(it.id),
          title,
          label: it.railLabel,
          icon: it.icon as CustomSidebarContainer['icon'],
          badge: activityBadgeCount(it.badge),
          render: () =>
            it.treeGroups ? renderTree(title, it.treeGroups) : renderTree(props.sidebarTitle, props.treeGroups),
        };
      })
    : undefined;

  // Stable handler: the workbench reports the shown family after every change, and the atlas hears only real ones.
  const latest = useRef(props);
  latest.current = props;
  const onRailFamilyChange = useCallback(
    (containerId: string) => {
      const p = latest.current;
      if (p.sidebarContainers) p.onSelectSidebarContainer?.(containerId);
      const id = p.sidebarContainers
        ? containerId
        : containerId.startsWith(ACTIVITY_CONTAINER_PREFIX)
        ? containerId.slice(ACTIVITY_CONTAINER_PREFIX.length)
        : null;
      if (id && id !== p.activeActivityId && p.activityItems.some((it) => it.id === id)) p.onSelectActivity(id);
    },
    []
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
        customSidebarContainers={railFamilies}
        onActiveSidebarContainerChange={onRailFamilyChange}
        activeSidebarContainerId={railFamilies ? toContainerId(props.activeActivityId) : undefined}
        initialActivityBarLabels={boot.activityLabels ?? props.activityLabels ?? false}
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
