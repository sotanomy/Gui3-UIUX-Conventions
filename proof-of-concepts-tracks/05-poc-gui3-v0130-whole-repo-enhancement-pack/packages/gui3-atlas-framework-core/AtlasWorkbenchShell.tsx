import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CrossAtlasBar, GUI3_V0130_ATLAS_ROUTES, isSingleFileSandboxPreview, readBootParams, resolveAtlasHref, syncSovereignRootTheme } from './atlasNavigation';
import { copyTextSafe, CoreIconStylesheet, Icon } from './CoreIcon';
import { resolveWorkbenchSizeTokens } from './sizeTokens';
import { useScrollableRegionFocus } from './scrollableRegions';
import type {
  AtlasActivityItem,
  AtlasBottomTab,
  AtlasEditorTab,
  AtlasQuickOpenItem,
  AtlasTreeGroup,
  PlatformOS,
  ThemeId,
  UiStyleMode,
} from './types';
import { VSCODE_THEMES } from './sovereignThemeTokens';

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
}

export function AtlasWorkbenchShell(props: AtlasWorkbenchShellProps) {
  const boot = useMemo(() => readBootParams('dark-2026'), []);
  const [themeId, setThemeId] = useState<ThemeId>(boot.themeId);
  const [uiStyle, setUiStyle] = useState<UiStyleMode>(boot.uiStyle);
  const [platform, setPlatform] = useState<PlatformOS>('windows');

  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(264);
  const [inspectorVisible, setInspectorVisible] = useState(true);
  const [inspectorWidth, setInspectorWidth] = useState(292);
  const [inspectorSubTab, setInspectorSubTab] = useState<'domain' | 'core1150' | 'law009'>('domain');
  const [bottomPanelVisible, setBottomPanelVisible] = useState(props.defaultBottomPanelOpen ?? true);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(128);
  const [activeBottomTabId, setActiveBottomTabId] = useState<string>(props.bottomTabs[0]?.id ?? 'law009-core');
  const [splitRightOpen, setSplitRightOpen] = useState(false);
  const [rightTabId, setRightTabId] = useState<string>(
    props.editorTabs[1]?.id ?? props.editorTabs[0]?.id ?? ''
  );

  const [treeFilter, setTreeFilter] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [quickOpen, setQuickOpen] = useState(boot.quickOpen);
  const [quickQuery, setQuickQuery] = useState(boot.quickQuery);
  const [quickIndex, setQuickIndex] = useState(0);
  const quickInputRef = useRef<HTMLInputElement>(null);
  const quickListRef = useRef<HTMLDivElement>(null);
  const lastCompEnd = useRef<number>(0);

  const dragRef = useRef<{
    kind: 'sidebar' | 'inspector' | 'panel';
    startCoord: number;
    startSize: number;
  } | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((c) => (c === msg ? null : c)), 2800);
  };

  useEffect(() => {
    syncSovereignRootTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const st = dragRef.current;
      if (!st) return;
      if (st.kind === 'sidebar') {
        setSidebarWidth(Math.max(190, Math.min(450, st.startSize + (e.clientX - st.startCoord))));
      } else if (st.kind === 'inspector') {
        setInspectorWidth(Math.max(235, Math.min(460, st.startSize - (e.clientX - st.startCoord))));
      } else if (st.kind === 'panel') {
        setBottomPanelHeight(Math.max(92, Math.min(320, st.startSize - (e.clientY - st.startCoord))));
      }
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return;
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if ((mod && (k === 'k' || k === 'p')) || e.key === 'F1') {
        e.preventDefault();
        e.stopPropagation();
        if (e.shiftKey && k === 'p') {
          setQuickQuery('>');
          setQuickOpen(true);
        } else {
          setQuickOpen((v) => !v);
        }
        return;
      }
      if (mod && k === 'j') {
        e.preventDefault();
        setBottomPanelVisible((v) => !v);
        return;
      }
      if (mod && k === 'b') {
        e.preventDefault();
        setSidebarVisible((v) => !v);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      const editable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (!mod && !e.altKey && e.key === '/' && !editable && !quickOpen) {
        e.preventDefault();
        setQuickQuery('');
        setQuickOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [quickOpen]);

  useEffect(() => {
    if (quickOpen) {
      setQuickIndex(0);
      requestAnimationFrame(() => {
        quickInputRef.current?.focus();
        quickInputRef.current?.select();
      });
    }
  }, [quickOpen]);

  useEffect(() => {
    setQuickIndex(0);
  }, [quickQuery]);

  useScrollableRegionFocus();

  useEffect(() => {
    if (!quickOpen) return;
    quickListRef.current?.querySelector<HTMLElement>('[data-qactive="true"]')?.scrollIntoView({
      block: 'nearest',
    });
  }, [quickOpen, quickIndex]);

  const activeTheme = VSCODE_THEMES[themeId] ?? VSCODE_THEMES['dark-2026'];
  const isFloating = uiStyle === '2026-floating';

  const rootStyle = useMemo<React.CSSProperties>(() => {
    const sizeVars = resolveWorkbenchSizeTokens({
      panelsCornerRadius: isFloating ? 8 : 0,
      panelsSpacing: isFloating ? 4 : 0,
    });
    return {
      ...sizeVars,
      ...activeTheme.tokens,
      colorScheme: activeTheme.isLight ? 'light' : 'dark',
    } as React.CSSProperties;
  }, [activeTheme, isFloating]);

  const filteredGroups = useMemo(() => {
    const q = treeFilter.trim().toLowerCase();
    if (!q) return props.treeGroups;
    return props.treeGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.label.toLowerCase().includes(q) ||
            it.id.toLowerCase().includes(q) ||
            (it.title ?? '').toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [props.treeGroups, treeFilter]);

  const builtInCommands = useMemo<AtlasQuickOpenItem[]>(
    () => [
      ...props.editorTabs.map((tb) => ({
        id: `cmd:tab:${tb.id}`,
        label: `View: Open Tab — ${tb.label}`,
        detail: `${props.atlasTitle} Editor Tab`,
        meta: 'Tab',
        icon: tb.icon,
        tone: 'accent' as const,
        category: 'Command',
        onSelect: () => props.onSelectTab(tb.id),
      })),
      {
        id: 'cmd:toggle-split',
        label: 'View: Toggle Split Editor Right',
        detail: 'Side-by-side connected 7px-shoulder editor group',
        meta: 'Layout',
        icon: 'split-horizontal',
        tone: 'accent',
        category: 'Command',
        onSelect: () => setSplitRightOpen((v) => !v),
      },
      {
        id: 'cmd:toggle-panel',
        label: 'View: Toggle Bottom Panel (Ctrl+J)',
        detail: 'Collapsible bottom diagnostics & interactive workbench console',
        meta: 'Ctrl+J',
        icon: 'layout-panel',
        tone: 'accent',
        category: 'Command',
        onSelect: () => setBottomPanelVisible((v) => !v),
      },
      {
        id: 'cmd:toggle-floating',
        label: 'Layout: Toggle 2026 Floating Cards (8px) vs Compact Classic (0px)',
        detail: 'VS Code 1.150.0 workbench.uiStyle',
        meta: '1.150.0',
        icon: 'layout',
        tone: 'accent',
        category: 'Command',
        onSelect: () =>
          setUiStyle((m) => (m === '2026-floating' ? 'compact-classic' : '2026-floating')),
      },
      ...GUI3_V0130_ATLAS_ROUTES.map((rt) => ({
        id: `cmd:atlas:${rt.id}`,
        label: `Switch Atlas: ${rt.code} — ${rt.title}`,
        detail: `Navigate to GitHub Pages route ${rt.pagesRoute}`,
        meta: rt.pagesRoute,
        icon: rt.icon,
        tone: 'accent' as const,
        category: 'Command' as const,
        onSelect: () => {
          if (isSingleFileSandboxPreview()) {
            copyTextSafe(rt.liveUrl);
            notify(`Single-file preview: copied ${rt.liveUrl}`);
          } else if (typeof window !== 'undefined') {
            window.location.href = resolveAtlasHref(rt.id, themeId);
          }
        },
      })),
      ...(Object.keys(VSCODE_THEMES) as ThemeId[]).map((tid) => ({
        id: `cmd:theme:${tid}`,
        label: `Preferences: Color Theme — ${VSCODE_THEMES[tid].label}`,
        detail: `Switch 1.150.0 workbench theme (${tid})`,
        meta: tid,
        icon: 'symbol-color',
        tone: 'accent' as const,
        category: 'Theme',
        onSelect: () => {
          setThemeId(tid);
          notify(`Theme: ${VSCODE_THEMES[tid].label}`);
        },
      })),
    ],
    [props.editorTabs, props.atlasTitle, props.onSelectTab, themeId]
  );

  const matchedQuickItems = useMemo<AtlasQuickOpenItem[]>(() => {
    const raw = quickQuery.trim();
    if (raw.startsWith('>')) {
      const sub = raw.slice(1).trim().toLowerCase();
      return builtInCommands.filter(
        (c) =>
          !sub ||
          c.label.toLowerCase().includes(sub) ||
          c.detail.toLowerCase().includes(sub) ||
          (c.meta ?? '').toLowerCase().includes(sub)
      );
    }
    const low = raw.toLowerCase();
    if (!low) {
      return [...props.quickOpenItems.slice(0, 36), ...builtInCommands.slice(0, 6)];
    }
    const toks = low.split(/\s+/).filter(Boolean);
    const domainMatches = props.quickOpenItems
      .filter((it) => {
        const hay = `${it.id} ${it.label} ${it.detail} ${it.meta ?? ''} ${it.keywords ?? ''} ${it.category}`.toLowerCase();
        return toks.every((t) => hay.includes(t));
      })
      .slice(0, 52);
    const cmdMatches = builtInCommands
      .filter((c) => c.label.toLowerCase().includes(low))
      .slice(0, 6);
    return [...domainMatches, ...cmdMatches];
  }, [quickQuery, props.quickOpenItems, builtInCommands]);

  const allBottomTabs: AtlasBottomTab[] = [
    ...props.bottomTabs,
    {
      id: 'law009-core',
      label: 'GUI3-LAW-009 & 1.150.0 AUDIT (PASS)',
      render: () => (
        <div className="monaco-monospace" style={{ fontSize: 11.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {props.law009Summary.map((line, i) => (
            <div key={i}>
              <Icon name="pass-filled" size={13} tone="success" /> {line}
            </div>
          ))}
        </div>
      ),
    },
  ];
  const currentBottomTab =
    allBottomTabs.find((t) => t.id === activeBottomTabId) ?? allBottomTabs[0];

  return (
    <div
      className={`monaco-workbench gui3-root ${platform} ${
        isFloating ? 'modern-ui' : 'modern-ui-compact'
      }`}
      data-gui3-version="0.13.0"
      data-gui3-active-theme={themeId}
      data-quickopen-active={quickOpen ? 'true' : 'false'}
      style={rootStyle}
    >
      <CoreIconStylesheet />

      <header className="wb-titlebar" style={{ height: isFloating ? 38 : 35 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: '100%' }}>
          {platform === 'mac' ? (
            <div className="window-controls-mac" aria-label="macOS Window Controls">
              <button type="button" className="mac-dot" style={{ background: '#ff5f57' }} aria-label="Close" />
              <button type="button" className="mac-dot" style={{ background: '#febc2e' }} aria-label="Minimize" />
              <button type="button" className="mac-dot" style={{ background: '#28c840' }} aria-label="Zoom" />
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 10 }}>
              <Icon name={props.atlasIcon} size={16} tone="accent" />
              <strong style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{props.atlasTitle}</strong>
            </div>
          )}
          {props.onPrevItem && (
            <button type="button" className="gui3-icon-btn" title="Previous Item" onClick={props.onPrevItem}>
              <Icon name="arrow-left" size={14} />
            </button>
          )}
          {props.onNextItem && (
            <button type="button" className="gui3-icon-btn" title="Next Item" onClick={props.onNextItem}>
              <Icon name="arrow-right" size={14} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="wb-command-center"
          onClick={() => {
            setQuickQuery('');
            setQuickOpen(true);
          }}
          title="Open Quick Search & Command Center (Ctrl+K / Cmd+K / Ctrl+P / F1 / /)"
        >
          <Icon name="search" size={14} />
          <span
            style={{
              flex: 1,
              textAlign: 'left',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              opacity: 0.86,
            }}
          >
            {props.commandCenterPlaceholder}
          </span>
          <kbd
            className="monaco-monospace"
            style={{
              fontSize: 10.5,
              padding: '1px 5px',
              borderRadius: 4,
              border: '1px solid rgba(128,128,128,0.32)',
              background: 'rgba(128,128,128,0.14)',
            }}
          >
            {platform === 'mac' ? '⌘K' : 'Ctrl+K'}
          </kbd>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: '100%' }}>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={sidebarVisible}
            title="Toggle Primary Side Bar (Ctrl+B)"
            onClick={() => setSidebarVisible((v) => !v)}
          >
            <Icon name={sidebarVisible ? 'layout-sidebar-left' : 'layout-sidebar-left-off'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={bottomPanelVisible}
            title="Toggle Bottom Panel (Ctrl+J)"
            onClick={() => setBottomPanelVisible((v) => !v)}
          >
            <Icon name={bottomPanelVisible ? 'layout-panel' : 'layout-panel-off'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            aria-pressed={inspectorVisible}
            title="Toggle Right Element & Convention Inspector"
            onClick={() => setInspectorVisible((v) => !v)}
          >
            <Icon name={inspectorVisible ? 'layout-sidebar-right' : 'layout-sidebar-right-off'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            title="Toggle 2026 Floating Cards (8px) vs Compact Classic (0px)"
            onClick={() =>
              setUiStyle((m) => (m === '2026-floating' ? 'compact-classic' : '2026-floating'))
            }
          >
            <Icon name={isFloating ? 'layout-density-default' : 'layout-density-compact'} size={15} />
          </button>
          <button
            type="button"
            className="gui3-icon-btn"
            title="Cycle Official 1.150.0 Color Themes (8)"
            onClick={() => {
              const keys = Object.keys(VSCODE_THEMES) as ThemeId[];
              const next = keys[(keys.indexOf(themeId) + 1) % keys.length];
              setThemeId(next);
              notify(`Theme: ${VSCODE_THEMES[next].label}`);
            }}
          >
            <Icon name="color-mode" size={15} />
          </button>
          {platform !== 'mac' && (
            <div className="window-controls-win" aria-label="Window Controls">
              <button type="button" className="window-control-win-btn" aria-label="Minimize">
                <Icon name="chrome-minimize" size={14} />
              </button>
              <button type="button" className="window-control-win-btn" aria-label="Maximize">
                <Icon name="chrome-maximize" size={14} />
              </button>
              <button type="button" className="window-control-win-btn close" aria-label="Close">
                <Icon name="chrome-close" size={14} />
              </button>
            </div>
          )}
        </div>
      </header>

      <CrossAtlasBar activeId={props.atlasId} themeId={themeId} onNotify={notify} />

      <div className="wb-body">
        <nav
          className="wb-activitybar wb-card"
          aria-label="Activity Bar"
          style={{ marginRight: isFloating ? 4 : 0 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            {props.activityItems.map((act) => {
              const isAct = props.activeActivityId === act.id;
              return (
                <button
                  key={act.id}
                  type="button"
                  className={`wb-act-btn ${isAct ? 'active' : ''}`}
                  title={act.title}
                  onClick={() => {
                    if (isAct) {
                      setSidebarVisible((v) => !v);
                    } else {
                      props.onSelectActivity(act.id);
                      setSidebarVisible(true);
                    }
                  }}
                >
                  <Icon name={act.icon} slot="activity" />
                  {act.badge !== undefined && <span className="wb-act-badge">{act.badge}</span>}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            <button
              type="button"
              className="wb-act-btn"
              title="Open Command & Theme Palette (Ctrl+K)"
              onClick={() => {
                setQuickQuery('>');
                setQuickOpen(true);
              }}
            >
              <Icon name="settings-gear" slot="activity" />
            </button>
          </div>
        </nav>

        {sidebarVisible && (
          <>
            <aside
              className="wb-sidebar wb-card"
              aria-label="Primary Side Bar"
              style={{ width: sidebarWidth, flexShrink: 0 }}
            >
              <div
                style={{
                  height: 35,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 8px 0 12px',
                  borderBottom: '1px solid rgba(128,128,128,0.18)',
                  flexShrink: 0,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {props.sidebarTitle}
                </span>
                <div style={{ display: 'flex', gap: 2 }}>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    title="Expand All Tree Groups"
                    onClick={() => setCollapsedGroups({})}
                  >
                    <Icon name="expand-all" size={14} />
                  </button>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    title="Collapse All Tree Groups"
                    onClick={() => {
                      const next: Record<string, boolean> = {};
                      for (const g of props.treeGroups) next[g.id] = true;
                      setCollapsedGroups(next);
                    }}
                  >
                    <Icon name="collapse-all" size={14} />
                  </button>
                </div>
              </div>

              {props.sidebarHeaderSlot && (
                <div style={{ padding: '6px 8px 0 8px' }}>{props.sidebarHeaderSlot}</div>
              )}

              <div style={{ padding: '6px 8px', borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                <div
                  style={{
                    height: 26,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '0 7px',
                    borderRadius: 4,
                    border: '1px solid var(--gui3-wb-input-border, rgba(128,128,128,0.28))',
                    background: 'var(--gui3-wb-input-background)',
                  }}
                >
                  <Icon name="filter" size={13} />
                  <input
                    type="search"
                    value={treeFilter}
                    onChange={(e) => setTreeFilter(e.target.value)}
                    placeholder={props.treeFilterPlaceholder ?? 'Filter explorer tree…'}
                    aria-label="Filter explorer tree"
                    style={{
                      flex: 1,
                      border: 0,
                      outline: 'none',
                      background: 'transparent',
                      color: 'var(--gui3-wb-input-foreground)',
                      fontSize: 11.5,
                    }}
                  />
                </div>
              </div>

              <div role="tree" tabIndex={0} aria-label={props.sidebarTitle} style={{ flex: 1, overflowY: 'auto', paddingBottom: 8 }}>
                {filteredGroups.map((grp) => {
                  const collapsed = Boolean(collapsedGroups[grp.id]);
                  return (
                    <div key={grp.id} role="none">
                      <button
                        type="button"
                        role="treeitem"
                        aria-expanded={!collapsed}
                        className="wb-tree-group-header"
                        onClick={() =>
                          setCollapsedGroups((prev) => ({ ...prev, [grp.id]: !prev[grp.id] }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowLeft' && !collapsed)
                            setCollapsedGroups((prev) => ({ ...prev, [grp.id]: true }));
                          if (e.key === 'ArrowRight' && collapsed)
                            setCollapsedGroups((prev) => ({ ...prev, [grp.id]: false }));
                        }}
                      >
                        <Icon
                          name="chevron-right-compact"
                          slot="compact"
                          className={collapsed ? 'wb-twistie' : 'wb-twistie expanded'}
                        />
                        <span
                          style={{
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {grp.title}
                        </span>
                        <span className="monaco-monospace" style={{ fontSize: 10, opacity: 0.88 }}>
                          {grp.badge ?? grp.items.length}
                        </span>
                      </button>
                      {!collapsed && (
                        <div role="group">
                          {grp.items.map((item) => {
                            const selected = item.id === props.selectedTreeItemId;
                            const padLeft = 20 + (item.depth ?? 0) * 12;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                role="treeitem"
                                aria-selected={selected}
                                className={`wb-tree-item ${selected ? 'selected' : ''}`}
                                style={{ paddingLeft: padLeft }}
                                title={item.title ?? item.label}
                                onClick={() => props.onSelectTreeItem(item.id)}
                              >
                                <Icon name={item.icon} size={14} tone={item.tone ?? 'inherit'} />
                                <span
                                  style={{
                                    flex: 1,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {item.label}
                                </span>
                                {item.badge !== undefined && (
                                  <span
                                    className="monaco-monospace"
                                    style={{ fontSize: 10, opacity: 0.88 }}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>
            <div
              className="wb-sash-v"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize Primary Side Bar"
              onMouseDown={(e) => {
                dragRef.current = { kind: 'sidebar', startCoord: e.clientX, startSize: sidebarWidth };
              }}
            />
          </>
        )}

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: isFloating ? 4 : 0 }}>
            <main
              className="wb-card"
              style={{
                flex: 1,
                minWidth: 0,
                background: 'var(--gui3-wb-editor-background)',
                color: 'var(--gui3-wb-editor-foreground)',
              }}
            >
              <div className="wb-tabs-strip">
                <div role="tablist" style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                  {props.editorTabs.map((tb) => {
                    const active = props.activeTabId === tb.id;
                    return (
                      <button
                        key={tb.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`wb-tab ${active ? 'active' : ''}`}
                        onClick={() => props.onSelectTab(tb.id)}
                      >
                        <Icon name={tb.icon} size={15} tone={active ? 'accent' : 'inherit'} />
                        <span>{tb.label}</span>
                        {tb.badge !== undefined && (
                          <span
                            className="monaco-monospace"
                            style={{
                              fontSize: 10,
                              padding: '0 5px',
                              borderRadius: 999,
                              background: 'var(--gui3-wb-badge-background, #616161)',
                              color: 'var(--gui3-wb-badge-foreground, #ffffff)',
                            }}
                          >
                            {tb.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, paddingBottom: 4 }}>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    aria-pressed={splitRightOpen}
                    title="Split Editor Right"
                    onClick={() => setSplitRightOpen((v) => !v)}
                  >
                    <Icon name="split-horizontal" size={15} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  height: 24,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '0 12px',
                  fontSize: 11.5,
                  borderBottom: '1px solid rgba(128,128,128,0.14)',
                  color: 'var(--gui3-wb-breadcrumb-foreground, var(--gui3-wb-descriptionForeground))',
                  flexShrink: 0,
                  overflowX: 'auto',
                  whiteSpace: 'nowrap',
                }}
              >
                {props.breadcrumbs.map((bc, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <Icon name="chevron-right-compact" slot="compact" />}
                    <span
                      style={{
                        color:
                          idx === props.breadcrumbs.length - 1
                            ? 'var(--gui3-wb-foreground)'
                            : undefined,
                        fontWeight: idx === props.breadcrumbs.length - 1 ? 600 : 400,
                      }}
                    >
                      {bc}
                    </span>
                  </React.Fragment>
                ))}
              </div>

              <div tabIndex={0} role="region" aria-label="Active Editor Surface" style={{ flex: 1, overflow: 'auto' }}>
                {props.renderTabContent(props.activeTabId)}
              </div>
            </main>

            {splitRightOpen && (
              <section
                className="wb-card"
                aria-label="Split Right Editor Group"
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: 'var(--gui3-wb-editor-background)',
                  color: 'var(--gui3-wb-editor-foreground)',
                }}
              >
                <div className="wb-tabs-strip">
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                    {props.editorTabs.map((tb) => {
                      const active = rightTabId === tb.id;
                      return (
                        <button
                          key={tb.id}
                          type="button"
                          className={`wb-tab ${active ? 'active' : ''}`}
                          onClick={() => setRightTabId(tb.id)}
                        >
                          <Icon name={tb.icon} size={14} />
                          <span>{tb.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ paddingBottom: 4 }}>
                    <button
                      type="button"
                      className="gui3-icon-btn"
                      title="Close Split Editor"
                      onClick={() => setSplitRightOpen(false)}
                    >
                      <Icon name="close-compact" slot="compact" />
                    </button>
                  </div>
                </div>
                <div tabIndex={0} role="region" aria-label="Active Editor Surface" style={{ flex: 1, overflow: 'auto' }}>
                  {props.renderTabContent(rightTabId)}
                </div>
              </section>
            )}
          </div>

          {bottomPanelVisible && (
            <>
              <div
                className="wb-sash-h"
                role="separator"
                aria-orientation="horizontal"
                aria-label="Resize Bottom Panel"
                onMouseDown={(e) => {
                  dragRef.current = {
                    kind: 'panel',
                    startCoord: e.clientY,
                    startSize: bottomPanelHeight,
                  };
                }}
              />
              <section
                className="wb-card"
                aria-label="Bottom Panel"
                style={{
                  height: bottomPanelHeight,
                  flexShrink: 0,
                  background: 'var(--gui3-wb-panel-background, var(--gui3-wb-editor-background))',
                  color: 'var(--gui3-wb-foreground)',
                }}
              >
                <div
                  style={{
                    height: 30,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 10px',
                    borderBottom: '1px solid rgba(128,128,128,0.18)',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {allBottomTabs.map((bt) => {
                      const active = currentBottomTab.id === bt.id;
                      return (
                        <button
                          key={bt.id}
                          type="button"
                          onClick={() => setActiveBottomTabId(bt.id)}
                          style={{
                            padding: '3px 4px',
                            border: 0,
                            borderBottom: active
                              ? '2px solid var(--gui3-wb-panelTitle-activeBorder, var(--gui3-wb-focusBorder))'
                              : '2px solid transparent',
                            background: 'transparent',
                            color: 'inherit',
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: 'pointer',
                            opacity: active ? 1 : 0.68,
                          }}
                        >
                          {bt.label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className="gui3-icon-btn"
                    title="Hide Bottom Panel (Ctrl+J)"
                    onClick={() => setBottomPanelVisible(false)}
                  >
                    <Icon name="close-compact" slot="compact" />
                  </button>
                </div>
                <div style={{ flex: 1, overflow: 'auto', padding: '7px 12px' }}>
                  {currentBottomTab.render()}
                </div>
              </section>
            </>
          )}
        </div>

        {inspectorVisible && (
          <>
            <div
              className="wb-sash-v"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize Inspector"
              onMouseDown={(e) => {
                dragRef.current = {
                  kind: 'inspector',
                  startCoord: e.clientX,
                  startSize: inspectorWidth,
                };
              }}
            />
            <aside
              className="wb-card"
              aria-label="Secondary Side Bar — Inspector"
              style={{
                width: inspectorWidth,
                flexShrink: 0,
                background: 'var(--gui3-wb-sideBar-background)',
                color: 'var(--gui3-wb-sideBar-foreground)',
              }}
            >
              <div
                style={{
                  height: 35,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 8px',
                  borderBottom: '1px solid rgba(128,128,128,0.2)',
                  flexShrink: 0,
                }}
              >
                <div style={{ display: 'flex', gap: 2 }}>
                  {[
                    { id: 'domain' as const, label: props.inspectorTitle ?? 'INSPECTOR' },
                    { id: 'core1150' as const, label: '1.150 CORE' },
                    { id: 'law009' as const, label: 'LAW-009' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setInspectorSubTab(t.id)}
                      style={{
                        padding: '4px 6px',
                        whiteSpace: 'nowrap',
                        border: 0,
                        borderBottom:
                          inspectorSubTab === t.id
                            ? '2px solid var(--gui3-wb-focusBorder, #005fb8)'
                            : '2px solid transparent',
                        background: 'transparent',
                        color: 'inherit',
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.03em',
                        cursor: 'pointer',
                        opacity: inspectorSubTab === t.id ? 1 : 0.68,
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div tabIndex={0} role="region" aria-label="Inspector Content" style={{ flex: 1, overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {inspectorSubTab === 'domain' && props.renderInspector(notify)}
                {inspectorSubTab === 'core1150' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                        VS Code 1.150.0 Official Color Theme (8)
                      </label>
                      <select
                        value={themeId}
                        onChange={(e) => setThemeId(e.target.value as ThemeId)}
                        style={{
                          width: '100%',
                          padding: '5px 8px',
                          borderRadius: 4,
                          border: '1px solid rgba(128,128,128,0.35)',
                          background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                          color: 'inherit',
                        }}
                      >
                        {(Object.keys(VSCODE_THEMES) as ThemeId[]).map((id) => (
                          <option key={id} value={id}>
                            {VSCODE_THEMES[id].label} ({id})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>Workbench Card Geometry</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => setUiStyle('2026-floating')}
                          style={{
                            padding: '6px 8px',
                            borderRadius: 5,
                            border: isFloating
                              ? '1px solid var(--gui3-wb-focusBorder)'
                              : '1px solid rgba(128,128,128,0.3)',
                            background: isFloating ? 'rgba(0,120,212,0.2)' : 'transparent',
                            color: 'inherit',
                            cursor: 'pointer',
                            fontSize: 11.5,
                          }}
                        >
                          2026 Floating (8px)
                        </button>
                        <button
                          type="button"
                          onClick={() => setUiStyle('compact-classic')}
                          style={{
                            padding: '6px 8px',
                            borderRadius: 5,
                            border: !isFloating
                              ? '1px solid var(--gui3-wb-focusBorder)'
                              : '1px solid rgba(128,128,128,0.3)',
                            background: !isFloating ? 'rgba(0,120,212,0.2)' : 'transparent',
                            color: 'inherit',
                            cursor: 'pointer',
                            fontSize: 11.5,
                          }}
                        >
                          Compact (0px Seam)
                        </button>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>Window Controls Chrome</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
                        {(['windows', 'mac', 'linux'] as PlatformOS[]).map((os) => (
                          <button
                            key={os}
                            type="button"
                            onClick={() => setPlatform(os)}
                            style={{
                              padding: '5px 6px',
                              borderRadius: 5,
                              border:
                                platform === os
                                  ? '1px solid var(--gui3-wb-focusBorder)'
                                  : '1px solid rgba(128,128,128,0.3)',
                              background: platform === os ? 'rgba(0,120,212,0.2)' : 'transparent',
                              color: 'inherit',
                              cursor: 'pointer',
                              fontSize: 11.5,
                              textTransform: 'capitalize',
                            }}
                          >
                            {os}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {inspectorSubTab === 'law009' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11.5 }}>
                    <div style={{ fontWeight: 700 }}>{props.packageBadge} Sovereignty Audit</div>
                    <div style={{ padding: 8, borderRadius: 6, background: 'rgba(115,201,145,0.12)' }}>
                      <Icon name="verified-filled" size={14} tone="success" /> <strong>GUI3-LAW-009 PASS:</strong> Zero external CDN dependencies, sovereign <code>--gui3-*</code> tokens, capture-phase <code>Ctrl+K</code> active.
                    </div>
                    <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {props.law009Summary.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      <footer className="wb-statusbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button
            type="button"
            className="wb-status-item"
            style={{
              background: 'var(--gui3-wb-statusBarItem-remoteBackground, #005fb8)',
              color: 'var(--gui3-wb-statusBarItem-remoteForeground, #ffffff)',
              fontWeight: 600,
            }}
            onClick={() => {
              setQuickQuery('>');
              setQuickOpen(true);
            }}
          >
            <Icon name="remote" slot="status" />
            <span>{props.atlasId} · 1.150.0 Core</span>
          </button>
          <span className="wb-status-item">
            <Icon name="package" slot="status" />
            <span>{props.packageBadge}</span>
          </span>
          {(props.statusLeftItems ?? []).map((st, i) => (
            <button key={i} type="button" className="wb-status-item" onClick={st.onClick}>
              <Icon name={st.icon} slot="status" />
              <span>{st.text}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {(props.statusRightItems ?? []).map((st, i) => (
            <button key={i} type="button" className="wb-status-item" onClick={st.onClick}>
              <Icon name={st.icon} slot="status" />
              <span>{st.text}</span>
            </button>
          ))}
          <button
            type="button"
            className="wb-status-item"
            onClick={() => {
              setQuickQuery('>');
              setQuickOpen(true);
            }}
          >
            <Icon name="symbol-color" slot="status" />
            <span>{activeTheme.label}</span>
          </button>
          <button
            type="button"
            className="wb-status-item"
            aria-label="Notifications"
            onClick={() => notify(`${props.atlasTitle}: All elements integrated & Ctrl+K ready`)}
          >
            <Icon name="bell" slot="status" />
          </button>
        </div>
      </footer>

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            right: 16,
            bottom: 32,
            zIndex: 110,
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid var(--gui3-wb-notificationToast-border, rgba(128,128,128,0.35))',
            background: 'var(--gui3-wb-notifications-background, var(--gui3-wb-editorWidget-background))',
            color: 'var(--gui3-wb-notifications-foreground, var(--gui3-wb-foreground))',
            boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon name="info" tone="accent" />
          <span>{toastMsg}</span>
        </div>
      )}

      {quickOpen && (
        <div
          className="wb-quickopen-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${props.atlasTitle} Quick Open Palette`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setQuickOpen(false);
          }}
        >
          <div className="wb-quickopen-modal">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderBottom: '1px solid rgba(128,128,128,0.25)',
              }}
            >
              <Icon name="search" size={16} tone="accent" />
              <input
                ref={quickInputRef}
                type="search"
                value={quickQuery}
                onCompositionEnd={(e) => {
                  lastCompEnd.current = e.timeStamp;
                }}
                onChange={(e) => setQuickQuery(e.target.value)}
                onKeyDown={(e) => {
                  const isIme =
                    e.nativeEvent.isComposing ||
                    e.keyCode === 229 ||
                    e.timeStamp - lastCompEnd.current < 40;
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setQuickOpen(false);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setQuickIndex((i) => Math.min(Math.max(0, matchedQuickItems.length - 1), i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setQuickIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === 'Enter' && !isIme) {
                    e.preventDefault();
                    const picked = matchedQuickItems[quickIndex];
                    if (picked) {
                      picked.onSelect();
                      setQuickOpen(false);
                    }
                  }
                }}
                placeholder={props.commandCenterPlaceholder}
                style={{
                  flex: 1,
                  height: 28,
                  padding: '0 8px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-focusBorder, #005fb8)',
                  background: 'var(--gui3-wb-input-background)',
                  color: 'var(--gui3-wb-input-foreground)',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
              <button
                type="button"
                className="gui3-icon-btn"
                aria-label="Close Quick Open"
                onClick={() => setQuickOpen(false)}
              >
                <Icon name="close" />
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 6,
                padding: '6px 10px',
                borderBottom: '1px solid rgba(128,128,128,0.18)',
                fontSize: 11,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {[
                  { label: 'All Elements', prefix: '' },
                  ...(props.quickOpenPills ?? []),
                  { label: '> Commands & Themes', prefix: '>' },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setQuickQuery(p.prefix);
                      quickInputRef.current?.focus();
                    }}
                    style={{
                      padding: '2px 7px',
                      borderRadius: 999,
                      border: '1px solid rgba(128,128,128,0.28)',
                      background: quickQuery === p.prefix ? 'rgba(0,120,212,0.22)' : 'transparent',
                      color: 'inherit',
                      cursor: 'pointer',
                      fontSize: 11,
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <span style={{ opacity: 0.88 }}>{matchedQuickItems.length} matches · ↑↓ Enter · Esc</span>
            </div>

            <div
              ref={quickListRef}
              role="listbox"
              aria-label="Quick Open Results"
              style={{ flex: 1, overflowY: 'auto', padding: 4 }}
            >
              {matchedQuickItems.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', opacity: 0.88, fontSize: 12.5 }}>
                  No matching items for “{quickQuery}”.
                </div>
              ) : (
                matchedQuickItems.map((it, idx) => {
                  const active = idx === quickIndex;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      data-qactive={active ? 'true' : 'false'}
                      onMouseEnter={() => setQuickIndex(idx)}
                      onClick={() => {
                        it.onSelect();
                        setQuickOpen(false);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '6px 10px',
                        borderRadius: 5,
                        border: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        background: active
                          ? 'var(--gui3-wb-quickInputList-focusBackground, var(--gui3-wb-list-activeSelectionBackground))'
                          : 'transparent',
                        color: active
                          ? 'var(--gui3-wb-quickInputList-focusForeground, var(--gui3-wb-list-activeSelectionForeground))'
                          : 'inherit',
                      }}
                    >
                      <Icon name={it.icon} size={16} tone={it.tone ?? 'inherit'} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: 12.5,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {it.label}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            opacity: 0.88,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {it.detail}
                        </div>
                      </div>
                      <code style={{ fontSize: 10.5, opacity: 0.78, whiteSpace: 'nowrap' }}>
                        {it.meta ?? it.category}
                      </code>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
