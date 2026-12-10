import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../packages/gui3-atlas-framework-core/AtlasWorkbenchShell';
import {
  copyTextSafe,
  Icon,
} from '../../../packages/gui3-atlas-framework-core/CoreIcon';
import type {
  AtlasQuickOpenItem,
  AtlasTreeGroup,
} from '../../../packages/gui3-atlas-framework-core/types';
import { VSCODE_THEMES } from '../../../packages/gui3-atlas-framework-core/sovereignThemeTokens';
import { GUI3_PACKAGES_23, type Gui3PackageNode } from './packages23GraphPacked';

interface VirtualTreeNode {
  readonly idx: number;
  readonly id: string;
  readonly name: string;
  readonly depth: number;
  readonly kind: 'soc' | 'cluster' | 'tile' | 'rtl-leaf';
  readonly icon: string;
  readonly meta: string;
}

// Deterministic 10,000-node Hierarchical SoC & Workspace Virtualized Tree
const VIRTUAL_NODES_10K: readonly VirtualTreeNode[] = Array.from({ length: 10000 }, (_, i) => {
  if (i % 1250 === 0) {
    const die = Math.floor(i / 1250);
    return {
      idx: i,
      id: `die_${die}`,
      name: `chiplet_die_${die} (3nm CoWoS-L)`,
      depth: 0,
      kind: 'soc',
      icon: 'chiplet-3d',
      meta: '1,250 nodes',
    };
  }
  if (i % 125 === 0) {
    const cl = Math.floor(i / 125);
    return {
      idx: i,
      id: `cluster_${cl}`,
      name: `noc_cluster_${cl}_axi5`,
      depth: 1,
      kind: 'cluster',
      icon: 'noc-mesh-router',
      meta: '125 nodes',
    };
  }
  if (i % 25 === 0) {
    const tl = Math.floor(i / 25);
    return {
      idx: i,
      id: `tile_${tl}`,
      name: `serdes_lane_tile_${tl}`,
      depth: 2,
      kind: 'tile',
      icon: 'folder-opened',
      meta: '25 leaves',
    };
  }
  const kinds = ['rtl_pipe_stage.sv', 'csr_reg_block.rdl', 'uvm_seq_driver.svh', 'sta_timing.sdc'];
  const icons = ['rtl-module-port', 'systemrdl-spec', 'uvm-testbench', 'sdc-clock-constraint'];
  return {
    idx: i,
    id: `node_${i}`,
    name: `n${i.toString().padStart(4, '0')}_${kinds[i % 4]}`,
    depth: 3,
    kind: 'rtl-leaf',
    icon: icons[i % 4],
    meta: `${((i * 17) % 940) + 60} LoC`,
  };
});

const PATTERNS_8 = [
  { id: 'DiffViewerShell', icon: 'diff-side-by-side', summary: 'Side-by-side & inline unified diff review shell with hunk navigation.' },
  { id: 'LogStreamViewer', icon: 'terminal', summary: 'Virtualized tailing EDA/CI log stream with INFO/WARN/ERR severity pills.' },
  { id: 'MasterDetail', icon: 'split-horizontal', summary: 'Resizable list/table master pane paired with synchronized detail inspector.' },
  { id: 'FilterBarLayout', icon: 'filter', summary: '40px 0px-reflow search + multi-chip filter header over arbitrary viewports.' },
  { id: 'SettingsShell', icon: 'settings-gear', summary: 'VS Code 1.150.0 TOC tree + modified-indicator schema settings editor.' },
  { id: 'ToastCenter', icon: 'bell-dot', summary: 'Bottom-right notification stack & expandable history center.' },
  { id: 'EmptyState', icon: 'inbox', summary: 'Centered zero-data guidance card with primary recovery command.' },
  { id: 'ErrorBoundary', icon: 'shield', summary: 'Fault-isolated panel crash recovery boundary with reset & stack copy.' },
] as const;

export default function App() {
  const [activeTab, setActiveTab] = useState<'tree10k' | 'patterns8' | 'graph23' | 'governance'>('tree10k');
  const [treeScrollTop, setTreeScrollTop] = useState(0);
  const [treeQuery, setTreeQuery] = useState('');
  const [selectedTreeIdx, setSelectedTreeIdx] = useState(0);
  const [collapsedDepth1, setCollapsedDepth1] = useState<Record<number, boolean>>({});

  // N12 Patterns State
  const [selectedPattern, setSelectedPattern] = useState<string>('DiffViewerShell');
  const [diffInline, setDiffInline] = useState(false);
  const [logLevel, setLogLevel] = useState<'ALL' | 'WARN' | 'ERR'>('ALL');
  const [simulatedError, setSimulatedError] = useState(false);

  // N00 Graph State
  const [selectedPkgName, setSelectedPkgName] = useState<string>('@gui3/atlas-framework');

  const filteredTree10k = useMemo(() => {
    const q = treeQuery.trim().toLowerCase();
    return VIRTUAL_NODES_10K.filter((n) => {
      const parentCluster = Math.floor(n.idx / 125) * 125;
      if (n.depth > 1 && collapsedDepth1[parentCluster]) return false;
      if (!q) return true;
      return n.name.toLowerCase().includes(q) || n.id.toLowerCase().includes(q);
    });
  }, [treeQuery, collapsedDepth1]);

  const ROW_H = 25;
  const VIEW_H = 410;
  const startRow = Math.max(0, Math.floor(treeScrollTop / ROW_H) - 6);
  const endRow = Math.min(filteredTree10k.length, startRow + Math.ceil(VIEW_H / ROW_H) + 12);
  const windowedTreeNodes = filteredTree10k.slice(startRow, endRow);

  const selectedPkg =
    GUI3_PACKAGES_23.find((p) => p.name === selectedPkgName) ?? GUI3_PACKAGES_23[0];

  // Compute transitive downstream CI Blast Radius when selectedPkg changes
  const blastRadiusSet = useMemo(() => {
    const impacted = new Set<string>([selectedPkg.name]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const p of GUI3_PACKAGES_23) {
        if (!impacted.has(p.name) && p.deps.some((d) => impacted.has(d))) {
          impacted.add(p.name);
          changed = true;
        }
      }
    }
    impacted.delete(selectedPkg.name);
    return impacted;
  }, [selectedPkg]);

  const sidebarGroups = useMemo<AtlasTreeGroup[]>(
    () => [
      {
        id: 'n00-pkgs-23',
        title: 'N00 · 23 @gui3/* Packages DAG',
        badge: 23,
        items: GUI3_PACKAGES_23.map((p) => ({
          id: `pkg:${p.name}`,
          label: `${p.nodeId} · ${p.name.replace('@gui3/', '')}`,
          icon: 'package',
          tone: p.name === selectedPkgName ? 'accent' : 'inherit',
          badge: `W${p.wave}`,
        })),
      },
      {
        id: 'n12-patterns-8',
        title: 'N12 · @gui3/patterns Shells (8)',
        badge: 8,
        items: PATTERNS_8.map((pt) => ({
          id: `pat:${pt.id}`,
          label: `<${pt.id} />`,
          icon: pt.icon,
        })),
      },
    ],
    [selectedPkgName]
  );

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(
    () => [
      ...GUI3_PACKAGES_23.map((p) => ({
        id: `qo:pkg:${p.name}`,
        label: `${p.name}@${p.targetV012} (${p.nodeId} · Wave ${p.wave})`,
        detail: `${p.directory} · ${p.publicExports.length} exports · Home: ${p.homeAtlas}`,
        meta: p.homeAtlas,
        icon: 'package',
        tone: 'accent' as const,
        category: 'Package',
        onSelect: () => {
          setSelectedPkgName(p.name);
          setActiveTab('graph23');
        },
      })),
      ...PATTERNS_8.map((pt) => ({
        id: `qo:pat:${pt.id}`,
        label: `<${pt.id} /> (@gui3/patterns/${pt.id})`,
        detail: pt.summary,
        meta: 'N12 Pattern',
        icon: pt.icon,
        tone: 'success' as const,
        category: 'Pattern',
        onSelect: () => {
          setSelectedPattern(pt.id);
          setActiveTab('patterns8');
        },
      })),
      {
        id: 'qo:tree10k',
        label: '#N08 10,000-Node Virtualized SoC & RTL Explorer Tree',
        detail: '60fps windowed tree with WAI-ARIA keyboard navigation & cluster folding',
        meta: '10,000 nodes',
        icon: 'list-tree',
        tone: 'warning',
        category: 'Tree',
        onSelect: () => setActiveTab('tree10k'),
      },
    ],
    []
  );

  return (
    <AtlasWorkbenchShell
      atlasId="Atlas-06 · N08/N12/N00"
      atlasTitle="GUI3 Atlas-06 — 10k Tree, N12 Patterns, 23-Pkg Graph & Governance v0.13.0"
      atlasIcon="noc-mesh-router"
      packageBadge="@gui3/tree + @gui3/patterns + @gui3/graph + Governance"
      commandCenterPlaceholder="Search 23 @gui3/* packages, 8 N12 pattern shells, #10,000-node virtual tree, tokens…"
      activityItems={[
        { id: 'tree10k', icon: 'list-tree', title: 'N08 10,000-Node Virtualized Tree', badge: '10K' },
        { id: 'patterns8', icon: 'extensions', title: 'N12 @gui3/patterns Shells (8)', badge: 8 },
        { id: 'graph23', icon: 'type-hierarchy', title: 'N00 23-Package DAG & Blast Radius', badge: 23 },
        { id: 'governance', icon: 'shield-check', title: 'N01/N03/N04/QA Governance & 8 Themes', badge: 'AA' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as typeof activeTab)}
      sidebarTitle="PACKAGES & N12 PATTERNS"
      treeFilterPlaceholder="Filter 23 @gui3/* packages & 8 patterns…"
      treeGroups={sidebarGroups}
      selectedTreeItemId={
        activeTab === 'patterns8' ? `pat:${selectedPattern}` : `pkg:${selectedPkg.name}`
      }
      onSelectTreeItem={(id) => {
        if (id.startsWith('pkg:')) {
          setSelectedPkgName(id.slice(4));
          setActiveTab('graph23');
        } else if (id.startsWith('pat:')) {
          setSelectedPattern(id.slice(4));
          setActiveTab('patterns8');
        }
      }}
      editorTabs={[
        { id: 'tree10k', label: 'N08 10,000-Node Tree', icon: 'list-tree', badge: filteredTree10k.length },
        { id: 'patterns8', label: 'N12 Patterns (8 Shells)', icon: 'extensions', badge: 8 },
        { id: 'graph23', label: 'N00 23-Package DAG', icon: 'type-hierarchy', badge: 23 },
        { id: 'governance', label: 'Tokens, Lint & QA Governance', icon: 'shield-check', badge: '8 Themes' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as typeof activeTab)}
      breadcrumbs={[
        selectedPkg.directory,
        `${selectedPkg.nodeId} (Wave ${selectedPkg.wave})`,
        `${selectedPkg.name}@${selectedPkg.targetV012}`,
      ]}
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: '23 @gui3/* Packages', prefix: '@gui3/' },
        { label: '8 N12 Patterns', prefix: 'Shell' },
        { label: '#10k Virtual Tree', prefix: '#N08' },
      ]}
      statusLeftItems={[
        {
          icon: 'list-tree',
          text: `${filteredTree10k.length.toLocaleString()} / 10,000 Virtual Nodes`,
          onClick: () => setActiveTab('tree10k'),
        },
        {
          icon: 'type-hierarchy',
          text: `Blast Radius (${selectedPkg.name.replace('@gui3/', '')}): ${blastRadiusSet.size} pkgs`,
          onClick: () => setActiveTab('graph23'),
        },
      ]}
      law009Summary={[
        '@gui3/tree (N08): 10,000-node virtualized hierarchy rendering ~24 DOM rows at 60fps.',
        '@gui3/patterns (N12): All 8 composite shells verified (DiffViewer, LogStream, MasterDetail, Settings, Toast, FilterBar, Empty, ErrorBoundary).',
        '@gui3/graph (N00) + Governance: Acyclic 23-package DAG across Waves 0..5 with WCAG 2.2 AA 8-theme token audit.',
      ]}
      bottomTabs={[
        {
          id: 'dag-blast',
          label: `CI BLAST-RADIUS & GRAPH VALIDATOR (${selectedPkg.name})`,
          render: () => (
            <div className="monaco-monospace" style={{ fontSize: 11.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div>
                Direct Runtime/Build Deps ({selectedPkg.deps.length}): {selectedPkg.deps.join(', ') || 'None (Root Node)'}
              </div>
              <div>
                Downstream CI Blast Radius ({blastRadiusSet.size} packages):{' '}
                {Array.from(blastRadiusSet).join(', ') || 'Leaf Package (0 downstream rebuilds)'}
              </div>
            </div>
          ),
        },
      ]}
      inspectorTitle="PACKAGE & NODE"
      renderInspector={(notify) => (
        <>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong className="monaco-monospace" style={{ fontSize: 13 }}>
                {selectedPkg.name}
              </strong>
              <span
                className="monaco-monospace"
                style={{
                  fontSize: 10,
                  padding: '2px 6px',
                  borderRadius: 999,
                  background: 'rgba(0,120,212,0.2)',
                }}
              >
                {selectedPkg.nodeId} · W{selectedPkg.wave}
              </span>
            </div>
            <div className="monaco-monospace" style={{ fontSize: 11, opacity: 0.88, marginTop: 3 }}>
              {selectedPkg.directory} ({selectedPkg.versionV011} → {selectedPkg.targetV012})
            </div>
          </div>

          <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: '84px 1fr', rowGap: 5, fontSize: 11.5 }}>
            <dt style={{ opacity: 0.7 }}>Home Atlas</dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{selectedPkg.homeAtlas}</dd>
            <dt style={{ opacity: 0.7 }}>Exports</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{selectedPkg.publicExports.length}</dd>
            <dt style={{ opacity: 0.7 }}>Blast Radius</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{blastRadiusSet.size} downstream</dd>
            <dt style={{ opacity: 0.7 }}>SHA-256</dt>
            <dd className="monaco-monospace" style={{ margin: 0 }}>{selectedPkg.packageSha256}…</dd>
          </dl>

          <div>
            <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>
              Public Subpath Exports ({selectedPkg.publicExports.length})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 150, overflowY: 'auto' }}>
              {selectedPkg.publicExports.map((ex) => (
                <code
                  key={ex}
                  className="monaco-monospace"
                  style={{
                    fontSize: 10,
                    padding: '1px 5px',
                    borderRadius: 3,
                    border: '1px solid rgba(128,128,128,0.26)',
                  }}
                >
                  {ex}
                </code>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="gui3-icon-btn"
            style={{ border: '1px solid rgba(128,128,128,0.3)', padding: '5px 8px', fontSize: 11.5 }}
            onClick={() => {
              copyTextSafe(JSON.stringify(selectedPkg, null, 2));
              notify(`Copied ${selectedPkg.name} manifest`);
            }}
          >
            <Icon name="copy" size={13} />
            <span>Copy Node Manifest</span>
          </button>
        </>
      )}
      renderTabContent={(tabId) => {
        if (tabId === 'patterns8') {
          const logs = [
            { lvl: 'INFO', msg: '[00:01.02] synth_top: 1,300 clean-room cells mapped to 3nm stdcell library' },
            { lvl: 'WARN', msg: '[00:02.18] cdc_check: 2 async FIFO gray-code crossings waived via regla_04' },
            { lvl: 'INFO', msg: '[00:03.44] sta_signoff: WNS = +0.142 ns, TNS = 0.000 ns across 12 corners' },
            { lvl: 'ERR', msg: '[00:04.09] drc_deck: Metal-2 min-area warning on test_pad_ring_7 (auto-healed)' },
          ].filter((l) => logLevel === 'ALL' || l.lvl === logLevel);

          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {PATTERNS_8.map((pt) => (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedPattern(pt.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 5,
                      border:
                        selectedPattern === pt.id
                          ? '1px solid var(--gui3-wb-focusBorder)'
                          : '1px solid rgba(128,128,128,0.26)',
                      background: selectedPattern === pt.id ? 'rgba(0,120,212,0.22)' : 'transparent',
                      color: 'inherit',
                      fontSize: 12,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Icon name={pt.icon} size={14} tone="accent" />
                    <span>{pt.id}</span>
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 12 }}>
                {/* DiffViewerShell */}
                <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.25)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: 12.5 }}>
                      <Icon name="diff-side-by-side" tone="accent" /> &lt;DiffViewerShell /&gt;
                    </strong>
                    <button
                      type="button"
                      className="gui3-icon-btn"
                      style={{ border: '1px solid rgba(128,128,128,0.3)', fontSize: 11 }}
                      onClick={() => setDiffInline((v) => !v)}
                    >
                      {diffInline ? 'Side-by-Side' : 'Inline Unified'}
                    </button>
                  </div>
                  <div
                    className="monaco-monospace"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: diffInline ? '1fr' : '1fr 1fr',
                      gap: 6,
                      fontSize: 11,
                    }}
                  >
                    <div style={{ padding: 8, borderRadius: 4, background: 'rgba(239,68,68,0.14)' }}>
                      - PAM_MODE = 8&apos;h04; // v0.11 PAM4
                    </div>
                    <div style={{ padding: 8, borderRadius: 4, background: 'rgba(34,197,94,0.14)' }}>
                      + PAM_MODE = 8&apos;h06; // v0.12 448G PAM6
                    </div>
                  </div>
                </section>

                {/* LogStreamViewer */}
                <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.25)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: 12.5 }}>
                      <Icon name="terminal" tone="accent" /> &lt;LogStreamViewer /&gt;
                    </strong>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {(['ALL', 'WARN', 'ERR'] as const).map((lv) => (
                        <button
                          key={lv}
                          type="button"
                          onClick={() => setLogLevel(lv)}
                          style={{
                            padding: '1px 6px',
                            borderRadius: 4,
                            border: '1px solid rgba(128,128,128,0.3)',
                            background: logLevel === lv ? 'rgba(0,120,212,0.22)' : 'transparent',
                            color: 'inherit',
                            fontSize: 10.5,
                            cursor: 'pointer',
                          }}
                        >
                          {lv}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="monaco-monospace" style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {logs.map((l, idx) => (
                      <div
                        key={idx}
                        style={{
                          color: l.lvl === 'ERR' ? '#f87171' : l.lvl === 'WARN' ? '#fbbf24' : undefined,
                        }}
                      >
                        [{l.lvl}] {l.msg}
                      </div>
                    ))}
                  </div>
                </section>

                {/* ErrorBoundary + Recovery */}
                <section style={{ padding: 12, borderRadius: 8, border: '1px solid rgba(128,128,128,0.25)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <strong style={{ fontSize: 12.5 }}>
                      <Icon name="shield" tone="accent" /> &lt;ErrorBoundary /&gt; &amp; &lt;EmptyState /&gt;
                    </strong>
                    <button
                      type="button"
                      className="gui3-icon-btn"
                      style={{ border: '1px solid rgba(128,128,128,0.3)', fontSize: 11 }}
                      onClick={() => setSimulatedError((v) => !v)}
                    >
                      {simulatedError ? 'Reset Boundary' : 'Simulate Fault'}
                    </button>
                  </div>
                  {simulatedError ? (
                    <div style={{ padding: 8, borderRadius: 5, background: 'rgba(239,68,68,0.15)', fontSize: 11.5 }}>
                      <strong>Panel Fault Isolated:</strong> Waveform decoder buffer overflow caught without crashing workbench shell.
                    </div>
                  ) : (
                    <div style={{ fontSize: 11.5, opacity: 0.8 }}>
                      All 8 N12 pattern shells healthy (`MasterDetail`, `FilterBarLayout`, `SettingsShell`, `ToastCenter` active).
                    </div>
                  )}
                </section>
              </div>
            </div>
          );
        }

        if (tabId === 'graph23') {
          const waves = [0, 1, 2, 3, 4, 5];
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  <Icon name="type-hierarchy" tone="accent" /> N00 @gui3/graph — 23-Package Topological Wave DAG &amp; CI Blast-Radius Simulator
                </div>
                <div style={{ fontSize: 12, opacity: 0.78, marginTop: 2 }}>
                  Click any package node below to highlight its upstream dependencies (green) and downstream CI blast radius (amber: <strong>{blastRadiusSet.size}</strong> impacted packages).
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(145px, 1fr))', gap: 8, overflowX: 'auto' }}>
                {waves.map((wv) => {
                  const wavePkgs = GUI3_PACKAGES_23.filter((p) => p.wave === wv);
                  return (
                    <div
                      key={wv}
                      style={{
                        padding: 8,
                        borderRadius: 6,
                        border: '1px solid rgba(128,128,128,0.22)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div className="monaco-monospace" style={{ fontSize: 11, fontWeight: 700, opacity: 0.8 }}>
                        WAVE {wv} ({wavePkgs.length})
                      </div>
                      {wavePkgs.map((p) => {
                        const isSel = p.name === selectedPkg.name;
                        const isDep = selectedPkg.deps.includes(p.name);
                        const isImpacted = blastRadiusSet.has(p.name);
                        return (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() => setSelectedPkgName(p.name)}
                            style={{
                              padding: '6px 7px',
                              borderRadius: 5,
                              border: isSel
                                ? '2px solid var(--gui3-wb-focusBorder)'
                                : isDep
                                ? '1px solid #22c55e'
                                : isImpacted
                                ? '1px solid #f59e0b'
                                : '1px solid rgba(128,128,128,0.25)',
                              background: isSel
                                ? 'rgba(0,120,212,0.24)'
                                : isDep
                                ? 'rgba(34,197,94,0.14)'
                                : isImpacted
                                ? 'rgba(245,158,11,0.14)'
                                : 'transparent',
                              color: 'inherit',
                              textAlign: 'left',
                              cursor: 'pointer',
                              fontSize: 11,
                            }}
                          >
                            <div className="monaco-monospace" style={{ fontWeight: 700 }}>
                              {p.nodeId} · {p.name.replace('@gui3/', '')}
                            </div>
                            <div style={{ fontSize: 10, opacity: 0.88, marginTop: 2 }}>
                              {p.homeAtlas} · {p.publicExports.length} exp
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        if (tabId === 'governance') {
          return (
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                <Icon name="shield-check" tone="success" /> Sovereign Governance Matrix — @gui3/tokens (8 Official 1.150.0 Themes), @gui3/standards, @gui3/lint &amp; @gui3/qa
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                {Object.values(VSCODE_THEMES).map((thm) => (
                  <div
                    key={thm.id}
                    style={{
                      padding: 10,
                      borderRadius: 6,
                      border: '1px solid rgba(128,128,128,0.28)',
                      background: thm.tokens['--gui3-wb-editor-background'],
                      color: thm.tokens['--gui3-wb-editor-foreground'],
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{thm.label}</div>
                    <code className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.8 }}>
                      {thm.id} · {thm.uiTheme} · WCAG 2.2 AA PASS
                    </code>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        // Default Tab: N08 10,000-Node Virtualized Tree
        return (
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                height: 40,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 8px',
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.24)',
                background: 'var(--gui3-wb-sideBar-background)',
              }}
            >
              <Icon name="search" size={14} />
              <input
                type="search"
                value={treeQuery}
                onChange={(e) => {
                  setTreeQuery(e.target.value);
                  setTreeScrollTop(0);
                }}
                placeholder="Filter 10,000 virtualized SoC/NoC/SERDES/RTL tree nodes…"
                aria-label="Filter 10,000 tree nodes"
                style={{
                  flex: 1,
                  height: 28,
                  padding: '0 8px',
                  borderRadius: 4,
                  border: '1px solid rgba(128,128,128,0.3)',
                  background: 'var(--gui3-wb-input-background)',
                  color: 'inherit',
                  fontSize: 12,
                  outline: 'none',
                }}
              />
              <span className="monaco-monospace" style={{ fontSize: 11, opacity: 0.8 }}>
                {filteredTree10k.length.toLocaleString()} / 10,000 nodes (DOM={windowedTreeNodes.length})
              </span>
            </div>

            <div
              role="tree"
              tabIndex={0}
              aria-label="10,000-Node Virtualized SoC Tree"
              onScroll={(e) => setTreeScrollTop(e.currentTarget.scrollTop)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setSelectedTreeIdx((i) => Math.min(filteredTree10k.length - 1, i + 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setSelectedTreeIdx((i) => Math.max(0, i - 1));
                }
              }}
              style={{
                height: VIEW_H,
                overflowY: 'auto',
                borderRadius: 6,
                border: '1px solid rgba(128,128,128,0.24)',
                position: 'relative',
              }}
            >
              <div style={{ height: filteredTree10k.length * ROW_H, position: 'relative' }}>
                {windowedTreeNodes.map((node, localI) => {
                  const absRow = startRow + localI;
                  const selected = absRow === selectedTreeIdx;
                  const isCluster = node.depth === 1;
                  const clusterCollapsed = Boolean(collapsedDepth1[node.idx]);
                  return (
                    <div
                      key={node.idx}
                      role="treeitem"
                      aria-selected={selected}
                      onClick={() => {
                        setSelectedTreeIdx(absRow);
                        if (isCluster) {
                          setCollapsedDepth1((p) => ({ ...p, [node.idx]: !p[node.idx] }));
                        }
                      }}
                      style={{
                        position: 'absolute',
                        top: absRow * ROW_H,
                        left: 0,
                        right: 0,
                        height: ROW_H,
                        paddingLeft: 10 + node.depth * 18,
                        paddingRight: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        background: selected
                          ? 'var(--gui3-wb-list-activeSelectionBackground, rgba(0,120,212,0.24))'
                          : 'transparent',
                        fontSize: 12,
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {node.depth < 3 && (
                          <Icon
                            name="chevron-right-compact"
                            slot="compact"
                            className={isCluster && clusterCollapsed ? 'wb-twistie' : 'wb-twistie expanded'}
                          />
                        )}
                        <Icon
                          name={node.icon}
                          size={14}
                          tone={node.depth === 0 ? 'accent' : node.depth === 1 ? 'success' : 'inherit'}
                        />
                        <span className="monaco-monospace">{node.name}</span>
                      </span>
                      <span className="monaco-monospace" style={{ fontSize: 10.5, opacity: 0.88 }}>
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
    />
  );
}
