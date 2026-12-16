import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  DensityContext,
  Fact,
  IconButton,
  Page,
  Readout,
  Search,
  Section,
  Sep,
  Toolbar,
  tokenValue,
  type Density,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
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

const NODE_COUNT = 10000;
const DIE_COUNT = 8;
const NODES: readonly VirtualTreeNode[] = Array.from({ length: NODE_COUNT }, (_, i) => {
  const dieIdx = Math.floor(i / 1250);
  if (i % 1250 === 0) {
    return { idx: i, id: `die_${dieIdx}`, name: `chiplet_die_${dieIdx}`, depth: 0, kind: 'soc', icon: 'chip', meta: '1,250 nodes', dieIdx };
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

const OVERSCAN = 6;
type Tab = 'tree' | 'pinned' | 'window';

export default function App() {
  const density = useContext(DensityContext) as Density;
  // Rows are absolutely placed, so the pitch is read from the same token the row CSS uses.
  const rowH = parseFloat(tokenValue('--ip-density-table-row-height', density)) || 24;

  const [activeTab, setActiveTab] = useState<Tab>('tree');
  const [selectedDie, setSelectedDie] = useState<string>('ALL');
  const [treeQuery, setTreeQuery] = useState('');
  const [scrollTop, setScrollTop] = useState(0);
  const [viewH, setViewH] = useState(600);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [collapsedClusters, setCollapsedClusters] = useState<Record<number, boolean>>({});
  const [pinnedIds, setPinnedIds] = useState<number[]>([0, 125, 1250, 5000]);
  const viewport = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    el.scrollTop = scrollTop; // the tree remounts when its tab comes back
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setViewH(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTab]);

  const filtered = useMemo(() => {
    const q = treeQuery.trim().toLowerCase();
    return NODES.filter((n) => {
      if (selectedDie !== 'ALL' && `die_${n.dieIdx}` !== selectedDie) return false;
      const cl = Math.floor(n.idx / 125) * 125;
      if (n.depth > 1 && collapsedClusters[cl]) return false;
      if (!q) return true;
      return n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q);
    });
  }, [selectedDie, treeQuery, collapsedClusters]);

  const start = Math.max(0, Math.floor(scrollTop / rowH) - OVERSCAN);
  const end = Math.min(filtered.length, start + Math.ceil(viewH / rowH) + OVERSCAN * 2);
  const visibleRows = filtered.slice(start, end);
  const selectedNode = NODES[selectedIdx] ?? NODES[0];

  const scrollToRow = (row: number) => {
    const el = viewport.current;
    const top = row * rowH;
    if (!el) return setScrollTop(Math.max(0, top - rowH * 4));
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + rowH > el.scrollTop + el.clientHeight) el.scrollTop = top + rowH - el.clientHeight;
  };

  const resetScroll = () => {
    setScrollTop(0);
    if (viewport.current) viewport.current.scrollTop = 0;
  };

  const jumpTo = (idx: number) => {
    setSelectedDie('ALL');
    setTreeQuery('');
    setCollapsedClusters({});
    setSelectedIdx(idx);
    setActiveTab('tree');
    // With no filter and nothing collapsed, a node's row is its index.
    setScrollTop(Math.max(0, (idx - 4) * rowH));
    requestAnimationFrame(() => viewport.current && (viewport.current.scrollTop = Math.max(0, (idx - 4) * rowH)));
  };

  const collapseAll = () => {
    const next: Record<number, boolean> = {};
    for (let c = 0; c < NODE_COUNT; c += 125) next[c] = true;
    setCollapsedClusters(next);
    resetScroll();
  };

  const treeGroups: AtlasTreeGroup[] = useMemo(
    () => [
      {
        id: 'dies',
        label: 'Chiplet dies',
        badge: DIE_COUNT,
        items: [
          { id: 'ALL', label: 'All dies', icon: 'layers', badge: NODE_COUNT.toLocaleString('en-US') },
          ...Array.from({ length: DIE_COUNT }, (_, d) => ({ id: `die_${d}`, label: `chiplet_die_${d}`, icon: 'file-submodule', badge: '1,250' })),
        ],
      },
    ],
    []
  );

  const quickOpenItems: AtlasQuickOpenItem[] = Array.from({ length: 16 }, (_, k) => {
    const n = NODES[k * 625];
    return {
      id: n.id,
      label: `#${n.idx} ${n.name}`,
      detail: `Depth ${n.depth} · ${n.meta}`,
      icon: n.icon,
      onSelect: () => jumpTo(n.idx),
    };
  });

  const togglePin = (idx: number) => setPinnedIds((p) => (p.includes(idx) ? p.filter((x) => x !== idx) : [...p, idx]));

  const onTreeKey = (e: React.KeyboardEvent) => {
    if (!filtered.length) return;
    const pos = Math.max(0, filtered.findIndex((n) => n.idx === selectedIdx));
    const page = Math.max(1, Math.floor(viewH / rowH) - 1);
    const moves: Record<string, number> = {
      ArrowDown: pos + 1,
      ArrowUp: pos - 1,
      PageDown: pos + page,
      PageUp: pos - page,
      Home: 0,
      End: filtered.length - 1,
    };
    if (e.key in moves) {
      e.preventDefault();
      const next = Math.min(filtered.length - 1, Math.max(0, moves[e.key]));
      setSelectedIdx(filtered[next].idx);
      scrollToRow(next);
    } else if (e.key === 'Enter' && selectedNode.kind === 'cluster') {
      e.preventDefault();
      setCollapsedClusters((p) => ({ ...p, [selectedNode.idx]: !p[selectedNode.idx] }));
    }
  };

  const treePage = (
    <Page label="Tree">
      <Toolbar label="Tree actions" trailing={<span className="ip-small ip-muted ip-num">{filtered.length.toLocaleString('en-US')} rows</span>}>
        <Search
          label="Search nodes"
          value={treeQuery}
          onChange={(v) => {
            setTreeQuery(v);
            resetScroll();
          }}
          width="32ch"
        />
        <Sep />
        <IconButton icon="expand-all" label="Expand all clusters" onClick={() => setCollapsedClusters({})} />
        <IconButton icon="collapse-all" label="Collapse all clusters" onClick={collapseAll} />
        <Sep />
        <IconButton
          icon={pinnedIds.includes(selectedNode.idx) ? 'pinned' : 'pin'}
          label={pinnedIds.includes(selectedNode.idx) ? 'Unpin the selected node' : 'Pin the selected node'}
          pressed={pinnedIds.includes(selectedNode.idx)}
          onClick={() => togglePin(selectedNode.idx)}
        />
      </Toolbar>
      <div
        ref={viewport}
        className="ip-scroll ip-grow ip-tree"
        role="tree"
        aria-label="SoC hierarchy"
        tabIndex={0}
        onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
        onKeyDown={onTreeKey}
        style={{ position: 'relative' }}
      >
        <div style={{ height: filtered.length * rowH, position: 'relative' }}>
          {visibleRows.map((node, localIdx) => {
            const rowIndex = start + localIdx;
            const isCluster = node.kind === 'cluster';
            const isCollapsed = isCluster && Boolean(collapsedClusters[node.idx]);
            return (
              <div
                key={node.id}
                role="treeitem"
                className="ip-treeitem"
                aria-selected={node.idx === selectedIdx}
                aria-level={node.depth + 1}
                aria-expanded={node.depth < 3 ? !isCollapsed : undefined}
                onClick={() => {
                  setSelectedIdx(node.idx);
                  if (isCluster) setCollapsedClusters((p) => ({ ...p, [node.idx]: !p[node.idx] }));
                }}
                style={{ position: 'absolute', top: rowIndex * rowH, left: 0, right: 0 }}
              >
                <div className="ip-treerow" style={{ paddingLeft: `calc(var(--ip-layout-space-4) + ${node.depth} * var(--ip-icon-icon-size))` }}>
                  <span className="ip-twisty">{node.depth < 3 && <Icon name={isCollapsed ? 'chevron-right' : 'chevron-down'} />}</span>
                  <Icon name={node.icon} />
                  <span className="ip-mono ip-ellipsis ip-grow">{node.name}</span>
                  <span className="ip-small ip-muted ip-num">
                    #{node.idx} · {node.meta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Readout
        label="Tree readout"
        items={[
          ['Rows', filtered.length.toLocaleString('en-US')],
          ['Mounted', visibleRows.length],
          ['Window', `${start}–${end}`],
          ['Selected', `#${selectedNode.idx} ${selectedNode.id}`],
        ]}
      />
    </Page>
  );

  const pinnedPage = (
    <Page label="Pinned nodes">
      <Toolbar label="Pinned actions">
        <IconButton icon="clear-all" label="Unpin all" disabled={!pinnedIds.length} onClick={() => setPinnedIds([])} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Pinned nodes">
          <colgroup>
            <col style={{ width: '8ch' }} />
            <col />
            <col style={{ width: '10ch' }} />
            <col style={{ width: '14ch' }} />
            <col style={{ width: '6ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="ip-num">Index</th>
              <th scope="col">Name</th>
              <th scope="col">Kind</th>
              <th scope="col" className="ip-num">Size</th>
              <th scope="col">
                <span className="ip-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {pinnedIds.map((idx) => {
              const n = NODES[idx];
              return (
                <tr key={n.id} aria-selected={n.idx === selectedIdx} onClick={() => setSelectedIdx(n.idx)} onDoubleClick={() => jumpTo(n.idx)}>
                  <td className="ip-num">{n.idx}</td>
                  <td className="ip-mono">{n.name}</td>
                  <td>{n.kind}</td>
                  <td className="ip-num">{n.meta}</td>
                  <td>
                    <IconButton icon="close" label={`Unpin ${n.name}`} onClick={() => togglePin(n.idx)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {pinnedIds.length === 0 && <div className="ip-empty">No pinned nodes. Pin a node from the tree toolbar.</div>}
      </div>
      <Readout label="Pinned readout" items={[['Pinned', pinnedIds.length]]} />
    </Page>
  );

  const windowPage = (
    <Page label="Windowing">
      <Toolbar label="Windowing actions">
        <IconButton icon="list-tree" label="Show the tree" onClick={() => setActiveTab('tree')} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <div className="ip-form">
          <Section title="Dataset">
            <Fact label="Nodes" value={NODE_COUNT.toLocaleString('en-US')} />
            <Fact label="Shape" value="8 dies × 10 clusters × 5 tiles × 25 leaves" />
            <Fact label="Filtered rows" value={filtered.length.toLocaleString('en-US')} />
          </Section>
          <Section title="Window">
            <Fact label="Row pitch" value={rowH} unit="px" />
            <Fact label="Viewport" value={viewH} unit="px" />
            <Fact label="Mounted rows" value={visibleRows.length} />
            <Fact label="Range" value={`${start}–${end}`} />
          </Section>
          <Section title="Index 0">
            <Fact label="Selected" value={`#${selectedNode.idx} ${selectedNode.id}`} />
            <span className="ip-small ip-muted">Node 0 (die_0) stays selectable: the selection is a number checked against null, never for truthiness.</span>
          </Section>
        </div>
      </div>
      <Readout label="Windowing readout" items={[['Mounted', visibleRows.length], ['Rows', filtered.length.toLocaleString('en-US')]]} />
    </Page>
  );

  const isPinned = pinnedIds.includes(selectedNode.idx);
  return (
    <AtlasWorkbenchShell
      atlasId="atlas-06"
      atlasIcon="list-tree"
      commandCenterPlaceholder="Jump to a node"
      activityItems={[
        { id: 'tree', title: 'Tree', icon: 'list-tree' },
        { id: 'pinned', title: 'Pinned nodes', railLabel: 'Pinned', icon: 'pinned', badge: pinnedIds.length },
        { id: 'window', title: 'Windowing', railLabel: 'Window', icon: 'pulse' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Chiplet dies"
      treeFilterPlaceholder="Filter dies"
      treeGroups={treeGroups}
      selectedTreeItemId={selectedDie}
      onSelectTreeItem={(id) => {
        setSelectedDie(id);
        setActiveTab('tree');
        resetScroll();
      }}
      editorTabs={[
        { id: 'tree', label: 'Tree', icon: 'list-tree', badge: filtered.length },
        { id: 'pinned', label: 'Pinned nodes', icon: 'pinned', badge: pinnedIds.length },
        { id: 'window', label: 'Windowing', icon: 'pulse' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['tree', selectedDie === 'ALL' ? 'all dies' : selectedDie, selectedNode.name]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'pinned' ? pinnedPage : tabId === 'window' ? windowPage : treePage)}
      inspectorTitle="Node"
      renderInspector={(notify) => (
        <>
          <Fact label="Name" value={selectedNode.name} />
          <Fact label="Index" value={selectedNode.idx} />
          <Fact label="ID" value={selectedNode.id} />
          <Fact label="Kind" value={selectedNode.kind} />
          <Fact label="Depth" value={selectedNode.depth} />
          <Fact label="Die" value={`die_${selectedNode.dieIdx}`} />
          <Fact label="Size" value={selectedNode.meta} />
          <span className="ip-row">
            <Button
              onClick={() => {
                togglePin(selectedNode.idx);
                notify(isPinned ? `Unpinned #${selectedNode.idx}` : `Pinned #${selectedNode.idx}`);
              }}
            >
              {isPinned ? 'Unpin' : 'Pin'}
            </Button>
            <Button
              onClick={() => {
                copyTextSafe(`die_${selectedNode.dieIdx}/${selectedNode.name}`);
                notify('Copied the node path');
              }}
            >
              Copy path
            </Button>
          </span>
        </>
      )}
      law009Summary={['Tree atlas: 10,000 nodes, only the rows in view are mounted; node 0 stays selectable.']}
      bottomTabs={[
        {
          id: 'window',
          label: 'Window',
          render: () => (
            <div className="ip-mono ip-small">
              Window {start}–{end} of {filtered.length.toLocaleString('en-US')} rows · selected #{selectedNode.idx} ({selectedNode.id})
            </div>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
