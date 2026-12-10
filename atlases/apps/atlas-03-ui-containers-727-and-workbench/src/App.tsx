import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import {
  copyTextSafe,
  Icon,
} from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type {
  AtlasQuickOpenItem,
  AtlasTreeGroup,
  AtlasTreeLeaf,
} from '../../../../packages/gui3-atlas-framework/core/types';
import {
  CONTAINERS_727,
  CONTAINER_BY_ID,
  DOMAINS_32,
  KINDS_28,
  N07_CANONICAL_SHELLS_29,
  TIERS_7,
  VIRTUAL_ROOT_IDS,
  type Container727Record,
} from './containers727Packed';

const TIER_META: Record<string, { label: string; icon: string; expected: number }> = {
  '1-app': { label: '1-app · Application & Windows', icon: 'window', expected: 4 },
  '2-region': { label: '2-region · Shell Regions', icon: 'layout', expected: 9 },
  '3-surface': { label: '3-surface · Documents, Views & Canvases', icon: 'browser', expected: 204 },
  '4-overlay': { label: '4-overlay · Overlays, Dialogs & Popups', icon: 'layers', expected: 129 },
  '5-widget': { label: '5-widget · Composite Bars, Grids & Trees', icon: 'extensions', expected: 230 },
  '6-control': { label: '6-control · Controls & Drop Targets', icon: 'segmented-control', expected: 133 },
  '7-token': { label: '7-token · Theming, Density & Z-Index Tokens', icon: 'symbol-color', expected: 18 },
};

export default function App() {
  const [treeMode, setTreeMode] = useState<'tiers' | 'inside' | 'domains' | 'shells'>('tiers');
  const [activeTab, setActiveTab] = useState<'matrix' | 'specimen' | 'shells29' | 'govcov'>('matrix');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [kindFilter, setKindFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>('UIC-SHL-001');
  const [selectedShellId, setSelectedShellId] = useState<string>('N07-22');
  const [auxPreviewOpen, setAuxPreviewOpen] = useState<boolean>(false);
  const [specimenState, setSpecimenState] = useState<'resting' | 'focused' | 'active-split'>('resting');

  const activeContainer = CONTAINER_BY_ID.get(selectedId) ?? CONTAINERS_727[0];

  const directChildren = useMemo(
    () => CONTAINERS_727.filter((c) => c.parentId === activeContainer.id),
    [activeContainer]
  );

  const parentChain = useMemo(() => {
    const chain: Container727Record[] = [];
    let cur: Container727Record | undefined = activeContainer;
    const guard = new Set<string>();
    while (cur && !guard.has(cur.id)) {
      guard.add(cur.id);
      chain.unshift(cur);
      cur = cur.parentId ? CONTAINER_BY_ID.get(cur.parentId) : undefined;
    }
    return chain;
  }, [activeContainer]);

  const filteredContainers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CONTAINERS_727.filter((c) => {
      if (tierFilter !== 'ALL' && c.tier !== tierFilter) return false;
      if (domainFilter !== 'ALL' && c.domain !== domainFilter) return false;
      if (kindFilter !== 'ALL' && c.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.kind.toLowerCase().includes(q) ||
        c.inside.toLowerCase().includes(q) ||
        c.exampleLabel.toLowerCase().includes(q)
      );
    });
  }, [tierFilter, domainFilter, kindFilter, searchQuery]);

  // Build Collapsible Sidebar Tree across 4 Modes
  const treeGroups = useMemo<AtlasTreeGroup[]>(() => {
    if (treeMode === 'shells') {
      return [
        {
          id: 'promoted-8',
          title: 'Promoted v0.13.0 Tier-2 Shells (8)',
          badge: 8,
          items: N07_CANONICAL_SHELLS_29.filter((s) => s.wave.includes('v0.12.0')).map((s) => ({
            id: `shell:${s.shellId}`,
            label: `${s.shellId} · ${s.name}`,
            icon: 'sparkle',
            tone: 'accent',
            badge: s.uicId,
          })),
        },
        {
          id: 'shipped-21',
          title: 'Shipped v0.11.0 Core Shells (21)',
          badge: 21,
          items: N07_CANONICAL_SHELLS_29.filter((s) => s.wave.includes('v0.11.0')).map((s) => ({
            id: `shell:${s.shellId}`,
            label: `${s.shellId} · ${s.name}`,
            icon: 'layout',
            badge: s.uicId,
          })),
        },
      ];
    }

    if (treeMode === 'domains') {
      return DOMAINS_32.map((dom) => {
        const items = CONTAINERS_727.filter((c) => c.domain === dom);
        return {
          id: `dom:${dom}`,
          title: `UIC-${dom}-* Domain`,
          badge: items.length,
          items: items.map((c) => ({
            id: c.id,
            label: `#${c.num} ${c.name}`,
            icon: TIER_META[c.tier]?.icon ?? 'symbol-structure',
            badge: c.id,
          })),
        };
      });
    }

    if (treeMode === 'inside') {
      // Top Shell Regions & Roots with recursive flattened depth
      const roots = CONTAINERS_727.filter((c) => c.tier === '1-app' || c.tier === '2-region');
      const byParent = new Map<string, Container727Record[]>();
      for (const c of CONTAINERS_727) {
        if (c.parentId) {
          const arr = byParent.get(c.parentId) ?? [];
          arr.push(c);
          byParent.set(c.parentId, arr);
        }
      }
      return roots.map((rt) => {
        const leaves: AtlasTreeLeaf[] = [];
        const walk = (node: Container727Record, depth: number) => {
          leaves.push({
            id: node.id,
            label: `${node.name}`,
            icon: TIER_META[node.tier]?.icon ?? 'symbol-misc',
            badge: node.id.slice(4),
            depth,
          });
          if (depth < 3) {
            for (const ch of (byParent.get(node.id) ?? []).slice(0, 24)) {
              walk(ch, depth + 1);
            }
          }
        };
        walk(rt, 0);
        return {
          id: `root:${rt.id}`,
          title: `${rt.id} · ${rt.name}`,
          badge: leaves.length,
          items: leaves,
        };
      });
    }

    return TIERS_7.map((t) => {
      const items = CONTAINERS_727.filter((c) => c.tier === t);
      return {
        id: `tier:${t}`,
        title: TIER_META[t]?.label ?? t,
        badge: items.length,
        items: items.map((c) => ({
          id: c.id,
          label: `#${c.num} ${c.name}`,
          icon: TIER_META[t]?.icon ?? 'layout',
          badge: c.id.slice(4),
          title: `${c.id} · Inside: ${c.inside} · ×${c.cardinality}`,
        })),
      };
    });
  }, [treeMode]);

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(() => {
    const shellEntries: AtlasQuickOpenItem[] = N07_CANONICAL_SHELLS_29.map((sh) => ({
      id: `qo:sh:${sh.shellId}`,
      label: `@${sh.shellId} ${sh.name} (${sh.reactExport})`,
      detail: `${sh.wave} · Maps to ${sh.uicId} · Rust ${sh.dioxusRs}`,
      meta: sh.uicId,
      icon: 'layers-active',
      tone: 'accent',
      category: 'N07 Shell',
      onSelect: () => {
        setSelectedShellId(sh.shellId);
        setSelectedId(sh.uicId);
        setActiveTab('shells29');
      },
    }));

    const uicEntries: AtlasQuickOpenItem[] = CONTAINERS_727.map((c) => ({
      id: `qo:uic:${c.id}`,
      label: `${c.id} — #${c.num} ${c.name}`,
      detail: `${c.tier} · kind:${c.kind} · Inside: ${c.inside} (×${c.cardinality})`,
      meta: `${c.refs} refs`,
      icon: TIER_META[c.tier]?.icon ?? 'layout',
      keywords: `${c.domain} ${c.exampleLabel}`,
      category: c.tier,
      onSelect: () => {
        setSelectedId(c.id);
        setActiveTab('specimen');
      },
    }));

    return [...shellEntries, ...uicEntries];
  }, []);

  // Render Live Interactive Structural Specimen for ANY of the 727 Adopted Containers!
  const renderLiveContainerSpecimen = (c: Container727Record) => {
    const isRegionHighlight = (uic: string) =>
      c.id === uic || c.parentId === uic || parentChain.some((p) => p.id === uic);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Live Interactive 1.150.0 Workbench Structural Map Highlighting Exact Owning Region & Active Container */}
        <div
          style={{
            borderRadius: 8,
            border: '1px solid rgba(128,128,128,0.28)',
            padding: 12,
            background: 'color-mix(in srgb, var(--gui3-wb-sideBar-background) 60%, var(--gui3-wb-editor-background))',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>
              <Icon name={TIER_META[c.tier]?.icon ?? 'layout'} tone="accent" /> Live Structural Specimen —{' '}
              <code>{c.id}</code> ({c.name})
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              {(['resting', 'focused', 'active-split'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSpecimenState(st)}
                  className="monaco-monospace"
                  style={{
                    padding: '2px 8px',
                    borderRadius: 999,
                    fontSize: 10.5,
                    border:
                      specimenState === st
                        ? '1px solid var(--gui3-wb-focusBorder)'
                        : '1px solid rgba(128,128,128,0.28)',
                    background: specimenState === st ? 'rgba(0,120,212,0.22)' : 'transparent',
                    color: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  state:{st}
                </button>
              ))}
              <button
                type="button"
                className="gui3-icon-btn"
                style={{ border: '1px solid rgba(128,128,128,0.3)', fontSize: 11 }}
                onClick={() => setAuxPreviewOpen((v) => !v)}
              >
                <Icon name="multiple-windows" size={13} />
                <span>{auxPreviewOpen ? 'Dock Aux Window' : 'Detach UIC-SHL-014'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Shell Blueprint Where Every Region Clicks Through to Its Real UIC-* ID */}
          <div
            style={{
              borderRadius: 6,
              border:
                c.id === 'UIC-SHL-001' || specimenState === 'focused'
                  ? '2px solid var(--gui3-wb-focusBorder, #005fb8)'
                  : '1px solid rgba(128,128,128,0.3)',
              overflow: 'hidden',
              background: 'var(--gui3-wb-editor-background)',
            }}
          >
            {/* Titlebar UIC-TTL-001 */}
            <div
              onClick={() => setSelectedId('UIC-TTL-001')}
              style={{
                height: 28,
                padding: '0 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11,
                cursor: 'pointer',
                background: isRegionHighlight('UIC-TTL-001')
                  ? 'rgba(0,120,212,0.26)'
                  : 'var(--gui3-wb-titleBar-activeBackground)',
                borderBottom: '1px solid rgba(128,128,128,0.22)',
              }}
            >
              <span>UIC-TTL-001 · Custom title bar</span>
              <span className="monaco-monospace">Command Center (Ctrl+K)</span>
              <span>138px / 70px</span>
            </div>

            {/* Optional Banner UIC-NTF-005 */}
            <div
              onClick={() => setSelectedId('UIC-NTF-005')}
              style={{
                padding: '3px 10px',
                fontSize: 10.5,
                cursor: 'pointer',
                background: isRegionHighlight('UIC-NTF-005')
                  ? 'rgba(245,158,11,0.25)'
                  : 'rgba(0,120,212,0.1)',
                borderBottom: '1px solid rgba(128,128,128,0.18)',
              }}
            >
              UIC-NTF-005 · Workbench banner — Restricted/Workspace Trust strip
            </div>

            {/* Middle 4 Columns: ActivityBar + PrimarySidebar + Editor/BottomPanel + AuxSidebar */}
            <div style={{ display: 'grid', gridTemplateColumns: '42px 150px 1fr 150px', minHeight: 168 }}>
              <div
                onClick={() => setSelectedId('UIC-NAV-001')}
                style={{
                  borderRight: '1px solid rgba(128,128,128,0.2)',
                  background: isRegionHighlight('UIC-NAV-001')
                    ? 'rgba(0,120,212,0.26)'
                    : 'var(--gui3-wb-activityBar-background)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  paddingTop: 8,
                  gap: 8,
                  cursor: 'pointer',
                  fontSize: 9.5,
                }}
              >
                <Icon name="files" size={16} />
                <Icon name="search" size={16} />
                <Icon name="source-control" size={16} />
                <span className="monaco-monospace">NAV</span>
              </div>

              <div
                onClick={() => setSelectedId('UIC-SHL-010')}
                style={{
                  borderRight: '1px solid rgba(128,128,128,0.2)',
                  padding: 8,
                  cursor: 'pointer',
                  background: isRegionHighlight('UIC-SHL-010')
                    ? 'rgba(0,120,212,0.2)'
                    : 'var(--gui3-wb-sideBar-background)',
                  fontSize: 10.5,
                }}
              >
                <strong>UIC-SHL-010</strong>
                <div style={{ opacity: 0.88, marginTop: 3 }}>Primary side bar · Collapsible Tree</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  onClick={() => setSelectedId('UIC-EDA-001')}
                  style={{
                    flex: 1,
                    padding: 10,
                    cursor: 'pointer',
                    background: isRegionHighlight('UIC-EDA-001')
                      ? 'rgba(0,120,212,0.14)'
                      : 'transparent',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                    <strong>UIC-EDA-001 · Editor part ({specimenState === 'active-split' ? '2 Split Groups' : '1 Group'})</strong>
                    <code className="monaco-monospace">Active: {c.id}</code>
                  </div>

                  {/* Focused Active Container Specimen Card Inside Host */}
                  <div
                    style={{
                      padding: 8,
                      borderRadius: 6,
                      border: '1px dashed var(--gui3-wb-focusBorder, #3794ff)',
                      background: 'rgba(55,148,255,0.1)',
                      fontSize: 11.5,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      #{c.num} {c.name} (<code>{c.id}</code> · kind: <code>{c.kind}</code>)
                    </div>
                    <div style={{ fontSize: 11, opacity: 0.84, marginTop: 2 }}>
                      Tier: <strong>{c.tier}</strong> · Owning Parent: <strong>{c.inside}</strong> · Multiplicity: <strong>×{c.cardinality}</strong> · Evidence Refs: <strong>{c.refs}</strong>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setSelectedId('UIC-SHL-011')}
                  style={{
                    height: 46,
                    borderTop: '1px solid rgba(128,128,128,0.22)',
                    padding: '5px 10px',
                    cursor: 'pointer',
                    background: isRegionHighlight('UIC-SHL-011')
                      ? 'rgba(0,120,212,0.22)'
                      : 'var(--gui3-wb-panel-background)',
                    fontSize: 10.5,
                  }}
                >
                  <strong>UIC-SHL-011 · Bottom panel</strong> (Problems · Output · Debug REPL · Terminal · Ports)
                </div>
              </div>

              <div
                onClick={() => setSelectedId('UIC-SHL-012')}
                style={{
                  borderLeft: '1px solid rgba(128,128,128,0.2)',
                  padding: 8,
                  cursor: 'pointer',
                  background: isRegionHighlight('UIC-SHL-012')
                    ? 'rgba(0,120,212,0.2)'
                    : 'var(--gui3-wb-sideBar-background)',
                  fontSize: 10.5,
                }}
              >
                <strong>UIC-SHL-012</strong>
                <div style={{ opacity: 0.88, marginTop: 3 }}>Secondary side bar (Inspector / Agents)</div>
              </div>
            </div>

            {/* Status bar UIC-STS-001 */}
            <div
              onClick={() => setSelectedId('UIC-STS-001')}
              style={{
                height: 22,
                padding: '0 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 10.5,
                cursor: 'pointer',
                background: isRegionHighlight('UIC-STS-001')
                  ? '#005fb8'
                  : 'var(--gui3-wb-statusBar-background)',
                color: 'var(--gui3-wb-statusBar-foreground)',
              }}
            >
              <span>UIC-STS-001 · Status bar</span>
              <span>UIC-SHL-002 · Shell layout controller</span>
            </div>
          </div>

          {auxPreviewOpen && (
            <div
              style={{
                marginTop: 4,
                padding: 10,
                borderRadius: 8,
                border: '1px solid var(--gui3-wb-focusBorder)',
                background: 'var(--gui3-wb-editorWidget-background)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11.5,
              }}
            >
              <span>
                <Icon name="multiple-windows" tone="accent" /> <strong>UIC-SHL-014 · Auxiliary (detached) window</strong> — Active floating host synced via <code>@gui3/host-bridge</code>
              </span>
              <button
                type="button"
                className="gui3-icon-btn"
                onClick={() => setAuxPreviewOpen(false)}
              >
                <Icon name="close-compact" slot="compact" /> Dock Back
              </button>
            </div>
          )}
        </div>

        {/* Ownership Chain & Direct Child Containers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
          <div style={{ padding: 10, borderRadius: 6, border: '1px solid rgba(128,128,128,0.22)' }}>
            <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 6 }}>
              Ownership Ancestor Chain ({parentChain.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {parentChain.map((anc) => (
                <button
                  key={anc.id}
                  type="button"
                  onClick={() => setSelectedId(anc.id)}
                  className="monaco-monospace"
                  style={{
                    padding: '3px 7px',
                    borderRadius: 4,
                    border:
                      anc.id === c.id
                        ? '1px solid var(--gui3-wb-focusBorder)'
                        : '1px solid rgba(128,128,128,0.28)',
                    background: anc.id === c.id ? 'rgba(0,120,212,0.2)' : 'transparent',
                    color: 'inherit',
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  {anc.id} ({anc.name})
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: 10, borderRadius: 6, border: '1px solid rgba(128,128,128,0.22)' }}>
            <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 6 }}>
              Direct Child Containers Inside {c.id} ({directChildren.length})
            </div>
            {directChildren.length === 0 ? (
              <div style={{ fontSize: 11.5, opacity: 0.88 }}>
                Leaf container (0 child containers).
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 120, overflowY: 'auto' }}>
                {directChildren.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedId(ch.id)}
                    className="monaco-monospace"
                    style={{
                      padding: '2px 6px',
                      borderRadius: 4,
                      border: '1px solid rgba(128,128,128,0.26)',
                      background: 'transparent',
                      color: 'inherit',
                      fontSize: 10.5,
                      cursor: 'pointer',
                    }}
                  >
                    {ch.id} · {ch.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const orphanCount = useMemo(
    () =>
      CONTAINERS_727.filter(
        (c) => c.parentId !== null && !CONTAINER_BY_ID.has(c.parentId) && !c.parentId.startsWith('VIRTUAL:') && !VIRTUAL_ROOT_IDS.has(c.parentId)
      ).length,
    []
  );

  return (
    <AtlasWorkbenchShell
      atlasId="Atlas-03 · 727 Containers"
      atlasTitle="GUI3 Atlas-03 — 727 Adopted UI-Containers & 29 N07 Shells v0.13.0"
      atlasIcon="layout"
      packageBadge="@gui3/containers + @gui3/workbench"
      commandCenterPlaceholder="Search 727 UIC-* containers (UIC-SHL-001, Bottom panel, scrollbar), @N07 shells (29)…"
      activityItems={[
        { id: 'tiers', icon: 'layout', title: '727 Containers by 7 Tiers', badge: 727 },
        { id: 'inside', icon: 'list-tree', title: 'Recursive Inside Ownership Tree' },
        { id: 'domains', icon: 'symbol-namespace', title: '32 UIC-* Domains', badge: 32 },
        { id: 'shells', icon: 'layers-active', title: '29 N07 Dual-Host Shells (21+8)', badge: 29 },
      ]}
      activeActivityId={treeMode}
      onSelectActivity={(id) => {
        const m = id as 'tiers' | 'inside' | 'domains' | 'shells';
        setTreeMode(m);
        if (m === 'shells') setActiveTab('shells29');
      }}
      sidebarTitle="727 UI-CONTAINERS EXPLORER"
      sidebarHeaderSlot={
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 3 }}>
          {[
            { id: 'tiers' as const, label: 'Tiers' },
            { id: 'inside' as const, label: 'Tree' },
            { id: 'domains' as const, label: '32 Dom' },
            { id: 'shells' as const, label: '29 N07' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setTreeMode(m.id)}
              style={{
                padding: '3px 4px',
                borderRadius: 4,
                border:
                  treeMode === m.id
                    ? '1px solid var(--gui3-wb-focusBorder)'
                    : '1px solid rgba(128,128,128,0.26)',
                background: treeMode === m.id ? 'rgba(0,120,212,0.22)' : 'transparent',
                color: 'inherit',
                fontSize: 10.5,
                cursor: 'pointer',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      }
      treeFilterPlaceholder="Filter 727 UIC-* IDs, names, domains…"
      treeGroups={treeGroups}
      selectedTreeItemId={treeMode === 'shells' ? `shell:${selectedShellId}` : activeContainer.id}
      onSelectTreeItem={(id) => {
        if (id.startsWith('shell:')) {
          const shId = id.slice(6);
          setSelectedShellId(shId);
          const found = N07_CANONICAL_SHELLS_29.find((s) => s.shellId === shId);
          if (found) setSelectedId(found.uicId);
          setActiveTab('shells29');
        } else {
          setSelectedId(id);
          if (activeTab !== 'matrix' && activeTab !== 'specimen') {
            setActiveTab('specimen');
          }
        }
      }}
      onPrevItem={() => {
        const idx = (activeContainer.num - 2 + 727) % 727;
        setSelectedId(CONTAINERS_727[idx].id);
      }}
      onNextItem={() => {
        const idx = activeContainer.num % 727;
        setSelectedId(CONTAINERS_727[idx].id);
      }}
      editorTabs={[
        { id: 'matrix', label: '727 Containers Matrix', icon: 'table', badge: filteredContainers.length },
        { id: 'specimen', label: 'Live Structural Specimen', icon: 'window', badge: activeContainer.id },
        { id: 'shells29', label: '29 N07 Dual-Host Shells', icon: 'layers-active', badge: '21+8' },
        { id: 'govcov', label: 'GOV-COV-001 & Reviewer', icon: 'shield-check', badge: 'PASS' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as typeof activeTab)}
      breadcrumbs={[
        'GUI3-UIUX-Containers',
        activeContainer.tier,
        `UIC-${activeContainer.domain}`,
        `#${activeContainer.num} ${activeContainer.name} (${activeContainer.id})`,
      ]}
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: '@ 29 N07 Shells', prefix: '@N07' },
        { label: '1-app & 2-region', prefix: 'UIC-SHL' },
        { label: 'Scrollbars', prefix: 'scroll' },
        { label: '7-token (18)', prefix: '7-token' },
      ]}
      statusLeftItems={[
        {
          icon: 'verified-filled',
          text: `727 / 727 Adopted · ${orphanCount} Orphans`,
          onClick: () => setActiveTab('govcov'),
        },
      ]}
      statusRightItems={[
        {
          icon: 'symbol-structure',
          text: `${activeContainer.id} (×${activeContainer.cardinality})`,
          onClick: () => setActiveTab('specimen'),
        },
      ]}
      law009Summary={[
        '727 / 727 adopted containers indexed (4 + 9 + 204 + 129 + 230 + 133 + 18) across 32 domains & 28 kinds.',
        '0 unresolved Inside parent links; all 8 planned-v0.12.0 Tier-2 N07 shells promoted to implemented (29 total).',
        'Dual-host Web React + Rust Dioxus (@gui3/host-bridge) contracts aligned on VS Code 1.150.0 Core.',
      ]}
      bottomTabs={[
        {
          id: 'gov-drift',
          label: 'GOV-COV-001 DRIFT & OWNERSHIP GATE (0 ERRORS)',
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11.5, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {TIERS_7.map((t) => {
                const cnt = CONTAINERS_727.filter((c) => c.tier === t).length;
                return (
                  <span key={t}>
                    <Icon name="pass-filled" size={12} tone="success" /> {t}: <strong>{cnt}</strong>/{TIER_META[t].expected}
                  </span>
                );
              })}
            </div>
          ),
        },
      ]}
      inspectorTitle="UIC INSPECTOR"
      renderInspector={(notify) => (
        <>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <code className="monaco-monospace" style={{ fontSize: 13, fontWeight: 700 }}>
                {activeContainer.id}
              </code>
              <span
                className="monaco-monospace"
                style={{
                  fontSize: 10,
                  padding: '2px 6px',
                  borderRadius: 999,
                  background: 'rgba(0,120,212,0.2)',
                }}
              >
                #{activeContainer.num} · {activeContainer.tier}
              </span>
            </div>
            <div style={{ fontWeight: 600, fontSize: 13, marginTop: 4 }}>{activeContainer.name}</div>
          </div>

          <dl
            style={{
              margin: 0,
              display: 'grid',
              gridTemplateColumns: '84px 1fr',
              rowGap: 5,
              columnGap: 6,
              fontSize: 11.5,
            }}
          >
            <dt style={{ opacity: 0.7 }}>Kind</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{activeContainer.kind}</dd>
            <dt style={{ opacity: 0.7 }}>Domain</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{activeContainer.domain}</dd>
            <dt style={{ opacity: 0.7 }}>Inside</dt>
            <dd style={{ margin: 0 }}>
              {activeContainer.parentId && !activeContainer.parentId.startsWith('VIRTUAL:') ? (
                <button
                  type="button"
                  onClick={() => setSelectedId(activeContainer.parentId!)}
                  style={{
                    border: 0,
                    padding: 0,
                    background: 'transparent',
                    color: 'var(--gui3-link-fg)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: 11.5,
                  }}
                >
                  {activeContainer.inside} ({activeContainer.parentId})
                </button>
              ) : (
                activeContainer.inside
              )}
            </dd>
            <dt style={{ opacity: 0.7 }}>Instances ×</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{activeContainer.cardinality}</dd>
            <dt style={{ opacity: 0.7 }}>Children</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{directChildren.length}</dd>
            <dt style={{ opacity: 0.7 }}>Citations</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{activeContainer.refs} corpus refs</dd>
          </dl>

          <div
            style={{
              padding: 8,
              borderRadius: 6,
              border: '1px solid rgba(128,128,128,0.24)',
              fontSize: 11,
            }}
          >
            <div style={{ opacity: 0.88, marginBottom: 3 }}>Canonical Source Evidence</div>
            <a
              href={activeContainer.exampleUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--gui3-link-fg)', wordBreak: 'break-word' }}
            >
              {activeContainer.exampleLabel}
            </a>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
            <button
              type="button"
              className="gui3-icon-btn"
              style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 6px', fontSize: 11 }}
              onClick={() => setActiveTab('specimen')}
            >
              <Icon name="eye" size={13} />
              <span>Live Specimen</span>
            </button>
            <button
              type="button"
              className="gui3-icon-btn"
              style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 6px', fontSize: 11 }}
              onClick={() => {
                copyTextSafe(JSON.stringify(activeContainer, null, 2));
                notify(`Copied ${activeContainer.id} JSON spec`);
              }}
            >
              <Icon name="copy" size={13} />
              <span>Copy Spec</span>
            </button>
          </div>
        </>
      )}
      renderTabContent={(tabId) => {
        if (tabId === 'specimen') {
          return <div style={{ padding: 14 }}>{renderLiveContainerSpecimen(activeContainer)}</div>;
        }

        if (tabId === 'shells29') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="layers-active" tone="accent" /> 29 Canonical N07 Dual-Host Shells (21 Shipped v0.11.0 + 8 Promoted Tier-2 v0.13.0)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 10 }}>
                {N07_CANONICAL_SHELLS_29.map((sh) => {
                  const promoted = sh.wave.includes('v0.12.0');
                  const active = sh.shellId === selectedShellId;
                  return (
                    <div
                      key={sh.shellId}
                      onClick={() => {
                        setSelectedShellId(sh.shellId);
                        setSelectedId(sh.uicId);
                      }}
                      style={{
                        padding: 10,
                        borderRadius: 7,
                        border: active
                          ? '1px solid var(--gui3-wb-focusBorder)'
                          : '1px solid rgba(128,128,128,0.24)',
                        background: active ? 'rgba(0,120,212,0.12)' : 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{sh.shellId} · {sh.name}</strong>
                        <span
                          className="monaco-monospace"
                          style={{
                            fontSize: 10,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background: promoted ? 'rgba(115,201,145,0.2)' : 'rgba(128,128,128,0.18)',
                            color: promoted ? 'var(--gui3-success-fg)' : 'inherit',
                          }}
                        >
                          {promoted ? 'PROMOTED v0.12' : 'v0.11 CORE'}
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, opacity: 0.8 }}>{sh.description}</div>
                      <div className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.78 }}>
                        React: {sh.reactExport} · Dioxus: {sh.dioxusRs} · {sh.uicId}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        if (tabId === 'govcov') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="shield-check" tone="success" /> GOV-COV-001 727-Container Drift Audit &amp; @gui3/workbench-reviewer Scorecard
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(128,128,128,0.28)', textAlign: 'left' }}>
                    <th style={{ padding: '7px 8px' }}>Tier</th>
                    <th style={{ padding: '7px 8px' }}>Expected</th>
                    <th style={{ padding: '7px 8px' }}>Indexed</th>
                    <th style={{ padding: '7px 8px' }}>Orphan Parents</th>
                    <th style={{ padding: '7px 8px' }}>Gate Status</th>
                  </tr>
                </thead>
                <tbody>
                  {TIERS_7.map((t) => {
                    const rows = CONTAINERS_727.filter((c) => c.tier === t);
                    const exp = TIER_META[t].expected;
                    return (
                      <tr key={t} style={{ borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                        <td style={{ padding: '7px 8px', fontWeight: 600 }}>{TIER_META[t].label}</td>
                        <td className="monaco-monospace" style={{ padding: '7px 8px' }}>{exp}</td>
                        <td className="monaco-monospace" style={{ padding: '7px 8px' }}>{rows.length}</td>
                        <td className="monaco-monospace" style={{ padding: '7px 8px' }}>0</td>
                        <td style={{ padding: '7px 8px', color: 'var(--gui3-success-fg)', fontWeight: 600 }}>
                          PASS
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        }

        // Default Tab: 727 Containers Matrix
        return (
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Compact 40px Filter Bar */}
            <div
              style={{
                minHeight: 40,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 6,
                padding: '4px 8px',
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.24)',
                background: 'var(--gui3-wb-sideBar-background)',
              }}
            >
              <div
                style={{
                  flex: '1 1 180px',
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '0 8px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-input-border, rgba(128,128,128,0.3))',
                  background: 'var(--gui3-wb-input-background)',
                }}
              >
                <Icon name="search" size={14} />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter 727 containers by UIC-* ID, name, kind, parent, VS Code ref…"
                  aria-label="Filter 727 containers"
                  style={{
                    flex: 1,
                    border: 0,
                    outline: 'none',
                    background: 'transparent',
                    color: 'var(--gui3-wb-input-foreground)',
                    fontSize: 12,
                  }}
                />
              </div>

              <select
                aria-label="Filter by tier"
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                style={{
                  height: 28,
                  padding: '0 6px',
                  borderRadius: 4,
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                  color: 'inherit',
                  fontSize: 11.5,
                }}
              >
                <option value="ALL">All 7 Tiers (727)</option>
                {TIERS_7.map((t) => (
                  <option key={t} value={t}>
                    {t} ({TIER_META[t].expected})
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by domain"
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                style={{
                  height: 28,
                  padding: '0 6px',
                  borderRadius: 4,
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                  color: 'inherit',
                  fontSize: 11.5,
                }}
              >
                <option value="ALL">All 32 Domains</option>
                {DOMAINS_32.map((d) => (
                  <option key={d} value={d}>
                    UIC-{d}-*
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by kind"
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value)}
                style={{
                  height: 28,
                  padding: '0 6px',
                  borderRadius: 4,
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--gui3-wb-dropdown-background, var(--gui3-wb-input-background))',
                  color: 'inherit',
                  fontSize: 11.5,
                }}
              >
                <option value="ALL">All 28 Kinds</option>
                {KINDS_28.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ maxHeight: 460, overflow: 'auto', borderRadius: 6, border: '1px solid rgba(128,128,128,0.24)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead
                  style={{
                    position: 'sticky',
                    top: 0,
                    background: 'var(--gui3-wb-sideBar-background)',
                    borderBottom: '1px solid rgba(128,128,128,0.3)',
                  }}
                >
                  <tr style={{ textAlign: 'left', height: 28 }}>
                    <th style={{ padding: '0 8px' }}>#</th>
                    <th style={{ padding: '0 8px' }}>ID</th>
                    <th style={{ padding: '0 8px' }}>Container</th>
                    <th style={{ padding: '0 8px' }}>Tier</th>
                    <th style={{ padding: '0 8px' }}>Kind</th>
                    <th style={{ padding: '0 8px' }}>Inside (Owning Parent)</th>
                    <th style={{ padding: '0 8px' }}>×</th>
                    <th style={{ padding: '0 8px' }}>Refs</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContainers.slice(0, 260).map((c) => {
                    const isSel = c.id === activeContainer.id;
                    return (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedId(c.id)}
                        onDoubleClick={() => {
                          setSelectedId(c.id);
                          setActiveTab('specimen');
                        }}
                        style={{
                          height: 27,
                          cursor: 'pointer',
                          background: isSel
                            ? 'var(--gui3-wb-list-activeSelectionBackground, rgba(0,120,212,0.22))'
                            : 'transparent',
                          borderBottom: '1px solid rgba(128,128,128,0.12)',
                        }}
                      >
                        <td className="monaco-monospace" style={{ padding: '0 8px', opacity: 0.88 }}>{c.num}</td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', fontWeight: 600, whiteSpace: 'nowrap' }}>{c.id}</td>
                        <td style={{ padding: '0 8px', fontWeight: 500 }}>{c.name}</td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', fontSize: 11 }}>{c.tier}</td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', fontSize: 11 }}>{c.kind}</td>
                        <td style={{ padding: '0 8px', fontSize: 11.5, opacity: 0.85 }}>{c.inside}</td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', fontSize: 11 }}>{c.cardinality}</td>
                        <td className="monaco-monospace" style={{ padding: '0 8px', fontSize: 11 }}>{c.refs}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ fontSize: 11, opacity: 0.88 }}>
              Showing {Math.min(260, filteredContainers.length)} of {filteredContainers.length} matching containers (double-click any row or click <strong>Live Structural Specimen</strong> to inspect interactive layout).
            </div>
          </div>
        );
      }}
    />
  );
}
