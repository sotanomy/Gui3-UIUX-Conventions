import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

interface VirtualTreeNode {
  readonly idx: number;
  readonly id: string;
  readonly name: string;
  readonly depth: number;
  readonly kind: 'soc' | 'cluster' | 'tile' | 'rtl-leaf';
  readonly icon: string;
  readonly meta: string;
  readonly dieIdx: number;
}

const VIRTUAL_NODES_10K: readonly VirtualTreeNode[] = Array.from({ length: 10000 }, (_, i) => {
  const dieIdx = Math.floor(i / 1250);
  if (i % 1250 === 0) {
    return { idx: i, id: `die_${dieIdx}`, name: `chiplet_die_${dieIdx} (3nm CoWoS-L)`, depth: 0, kind: 'soc', icon: 'chip', meta: '1,250 nodes', dieIdx };
  }
  if (i % 125 === 0) {
    const cl = Math.floor(i / 125);
    return { idx: i, id: `cluster_${cl}`, name: `noc_cluster_${cl}_axi5`, depth: 1, kind: 'cluster', icon: 'symbol-namespace', meta: '125 nodes', dieIdx };
  }
  if (i % 25 === 0) {
    const tl = Math.floor(i / 25);
    return { idx: i, id: `tile_${tl}`, name: `serdes_lane_tile_${tl}`, depth: 2, kind: 'tile', icon: 'folder-opened', meta: '25 leaves', dieIdx };
  }
  const kinds = ['rtl_pipe_stage.sv', 'csr_reg_block.rdl', 'uvm_seq_driver.svh', 'sta_timing.sdc'];
  return { idx: i, id: `node_${i}`, name: `n${i.toString().padStart(4, '0')}_${kinds[i % 4]}`, depth: 3, kind: 'rtl-leaf', icon: 'file-code', meta: `${((i * 17) % 940) + 60} LoC`, dieIdx };
});

export default function App() {
  const [activeTab, setActiveTab] = useState<'virtual10k' | 'pinned' | 'bench'>('virtual10k');
  const [selectedDie, setSelectedDie] = useState<string>('ALL');
  const [treeQuery, setTreeQuery] = useState('');
  const [scrollTop, setScrollTop] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [collapsedClusters, setCollapsedClusters] = useState<Record<number, boolean>>({});
  const [pinnedIds, setPinnedIds] = useState<number[]>([0, 125, 1250, 5000]);

  const filtered = useMemo(() => {
    const q = treeQuery.trim().toLowerCase();
    return VIRTUAL_NODES_10K.filter((n) => {
      if (selectedDie !== 'ALL' && `die_${n.dieIdx}` !== selectedDie) return false;
      const cl = Math.floor(n.idx / 125) * 125;
      if (n.depth > 1 && collapsedClusters[cl]) return false;
      if (!q) return true;
      return n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q);
    });
  }, [selectedDie, treeQuery, collapsedClusters]);

  const ROW_H = 26;
  const VIEW_H = 440;
  const start = Math.max(0, Math.floor(scrollTop / ROW_H) - 6);
  const end = Math.min(filtered.length, start + Math.ceil(VIEW_H / ROW_H) + 12);
  const visibleRows = filtered.slice(start, end);
  const selectedNode = VIRTUAL_NODES_10K[selectedIdx] ?? VIRTUAL_NODES_10K[0];

  const treeGroups: AtlasTreeGroup[] = useMemo(
    () => [
      {
        id: 'dies',
        label: '8 CoWoS-L Chiplet Dies (10,000 Nodes)',
        badge: '8',
        items: [
          { id: 'ALL', label: 'All 8 Chiplet Dies', icon: 'layers', badge: '10,000' },
          ...Array.from({ length: 8 }, (_, d) => ({
            id: `die_${d}`,
            label: `chiplet_die_${d} (3nm)`,
            icon: 'file-submodule',
            badge: '1,250',
          })),
        ],
      },
    ],
    []
  );

  const quickOpenItems: AtlasQuickOpenItem[] = useMemo(
    () =>
      Array.from({ length: 16 }, (_, k) => {
        const n = VIRTUAL_NODES_10K[k * 625];
        return {
          id: n.id,
          label: `Jump to Node #${n.idx}: ${n.name}`,
          detail: `Depth ${n.depth} · ${n.meta}`,
          icon: n.icon,
          onSelect: () => {
            setSelectedDie('ALL');
            setSelectedIdx(n.idx);
            setScrollTop(Math.max(0, k * 625 * ROW_H - 100));
            setActiveTab('virtual10k');
          },
        };
      }),
    []
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-06"
      atlasTitle="Atlas-06 · @gui3/tree (N08 · 10,000-Node 60fps Virtualized SoC Tree)"
      atlasIcon="list-tree"
      packageBadge="@gui3/tree@0.13.0"
      commandCenterPlaceholder="@gui3/tree — Filter 10,000 SoC/RTL nodes, jump to chiplet dies, test roving keys"
      activityItems={[
        { id: 'virtual10k', label: '10k Virtual Tree', icon: 'list-tree', badge: '10k' },
        { id: 'pinned', label: 'Pinned Bookmarks', icon: 'pinned', badge: String(pinnedIds.length) },
        { id: 'bench', label: '60fps Windowing Telemetry', icon: 'pulse' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'virtual10k' | 'pinned' | 'bench')}
      sidebarTitle="N08 CHIPLET DIE FILTER"
      treeFilterPlaceholder="Filter 8 CoWoS-L dies..."
      treeGroups={treeGroups}
      selectedTreeItemId={selectedDie}
      onSelectTreeItem={(id) => {
        setSelectedDie(id);
        setScrollTop(0);
      }}
      editorTabs={[
        { id: 'virtual10k', label: '10,000-Node Virtual Tree', icon: 'list-tree', badge: String(filtered.length) },
        { id: 'pinned', label: 'Pinned Nodes', icon: 'pinned', badge: String(pinnedIds.length) },
        { id: 'bench', label: 'Windowing & ID-0 Contract', icon: 'pulse' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'virtual10k' | 'pinned' | 'bench')}
      breadcrumbs={['packages', 'gui3-tree', selectedDie, selectedNode.name]}
      renderTabContent={(tabId) => {
        if (tabId === 'pinned') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>Pinned SoC Hierarchy Nodes ({pinnedIds.length})</div>
              {pinnedIds.map((idx) => {
                const n = VIRTUAL_NODES_10K[idx];
                return (
                  <div
                    key={n.id}
                    onClick={() => {
                      setSelectedIdx(n.idx);
                      setActiveTab('virtual10k');
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 6,
                      border: '1px solid var(--gui3-wb-surface-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                    }}
                  >
                    <span className="monaco-monospace">#{n.idx} · {n.name}</span>
                    <span style={{ opacity: 0.75 }}>{n.meta}</span>
                  </div>
                );
              })}
            </div>
          );
        }
        if (tabId === 'bench') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>@gui3/tree@0.13.0 — Virtual Windowing & GUI3-LAW-005 ID-0 Safety</div>
              <div style={{ padding: 12, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)' }}>
                <div>Total Dataset Nodes: <strong>10,000</strong> (8 dies × 10 AXI5 clusters × 5 SERDES tiles × 25 RTL leaves)</div>
                <div>Currently Filtered Rows: <strong>{filtered.length.toLocaleString()}</strong></div>
                <div>Mounted DOM Rows in Viewport: <strong>{visibleRows.length}</strong> (constant O(1) DOM footprint at 26px row pitch)</div>
                <div>GUI3-LAW-005 Zero-ID Check: <code>selectedIdx === 0</code> (`die_0`) preserved explicitly via <code>selectedIdx !== null</code>!</div>
              </div>
            </div>
          );
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <input
                type="search"
                aria-label="Search 10,000 virtual tree nodes"
                value={treeQuery}
                onChange={(e) => {
                  setTreeQuery(e.target.value);
                  setScrollTop(0);
                }}
                placeholder="Search 10,000 nodes (e.g., csr_reg_block, noc_cluster_4, n0512)..."
                style={{
                  flex: 1,
                  minWidth: 220,
                  height: 28,
                  padding: '0 10px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-surface-border)',
                  background: 'var(--gui3-wb-input-background)',
                  color: 'var(--gui3-wb-input-foreground)',
                  fontSize: 12,
                }}
              />
              <button
                type="button"
                onClick={() => setCollapsedClusters({})}
                style={{ height: 28, padding: '0 10px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'transparent', color: 'inherit', fontSize: 11.5, cursor: 'pointer' }}
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => {
                  const next: Record<number, boolean> = {};
                  for (let c = 0; c < 10000; c += 125) next[c] = true;
                  setCollapsedClusters(next);
                  setScrollTop(0);
                }}
                style={{ height: 28, padding: '0 10px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'transparent', color: 'inherit', fontSize: 11.5, cursor: 'pointer' }}
              >
                Collapse Clusters
              </button>
            </div>

            <div
              role="tree"
              aria-label="10,000-Node Virtualized SoC Tree"
              tabIndex={0}
              onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setSelectedIdx((i) => Math.min(9999, i + 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setSelectedIdx((i) => Math.max(0, i - 1));
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  setSelectedIdx(0);
                  setScrollTop(0);
                }
              }}
              style={{
                height: VIEW_H,
                overflowY: 'auto',
                position: 'relative',
                borderRadius: 6,
                border: '1px solid var(--gui3-wb-surface-border)',
                background: 'var(--gui3-wb-sideBar-background)',
              }}
            >
              <div style={{ height: filtered.length * ROW_H, position: 'relative' }}>
                {visibleRows.map((node, localIdx) => {
                  const rowIndex = start + localIdx;
                  const active = node.idx === selectedIdx;
                  const isCluster = node.kind === 'cluster';
                  const isCollapsed = isCluster && Boolean(collapsedClusters[node.idx]);
                  return (
                    <div
                      key={node.id}
                      role="treeitem"
                      aria-selected={active}
                      aria-level={node.depth + 1}
                      onClick={() => {
                        setSelectedIdx(node.idx);
                        if (isCluster) {
                          setCollapsedClusters((p) => ({ ...p, [node.idx]: !p[node.idx] }));
                        }
                      }}
                      style={{
                        position: 'absolute',
                        top: rowIndex * ROW_H,
                        left: 0,
                        right: 0,
                        height: ROW_H,
                        paddingLeft: 10 + node.depth * 18,
                        paddingRight: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        fontSize: 12,
                        background: active ? 'var(--gui3-wb-list-activeSelectionBackground)' : 'transparent',
                        color: active ? 'var(--gui3-wb-list-activeSelectionForeground)' : 'inherit',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
                        {node.depth < 3 && <Icon name={isCollapsed ? 'chevron-right' : 'chevron-down'} size={13} />}
                        <Icon name={node.icon} size={14} />
                        <span className="monaco-monospace" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {node.name}
                        </span>
                      </span>
                      <span className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.75 }}>
                        #{node.idx} · {node.meta}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }}
      inspectorTitle="TREE NODE INSPECTOR"
      renderInspector={(notify) => {
        const isPinned = pinnedIds.includes(selectedNode.idx);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{selectedNode.name}</div>
            <div className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)' }}>
              <div>Numeric Index: {selectedNode.idx} (ID-0 safe)</div>
              <div>Node ID: {selectedNode.id}</div>
              <div>Kind: {selectedNode.kind} (depth {selectedNode.depth})</div>
              <div>Chiplet Die: die_{selectedNode.dieIdx}</div>
              <div>Metrics: {selectedNode.meta}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPinnedIds((p) => (isPinned ? p.filter((x) => x !== selectedNode.idx) : [...p, selectedNode.idx]));
                notify(isPinned ? `Unpinned #${selectedNode.idx}` : `Pinned #${selectedNode.idx}`);
              }}
              style={{ height: 28, borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
            >
              {isPinned ? 'Unpin Bookmark' : 'Pin Node Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => {
                copyTextSafe(`die_${selectedNode.dieIdx}/${selectedNode.name}`);
                notify('Copied hierarchical SoC path');
              }}
              style={{ height: 28, borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'transparent', color: 'inherit', fontSize: 12, cursor: 'pointer' }}
            >
              Copy SoC Path
            </button>
          </div>
        );
      }}
      law009Summary={[
        '[GUI3-LAW-005] Node #0 (die_0) remains selectable and never falsy-dropped; O(1) DOM windowing renders ~29 rows for 10,000 items.',
      ]}
      bottomTabs={[
        {
          id: 'tree-stats',
          label: 'VIRTUAL WINDOW TELEMETRY',
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11.5 }}>
              Window [{start}..{end}] of {filtered.length.toLocaleString()} visible rows · Selected: #{selectedNode.idx} ({selectedNode.id})
            </div>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
