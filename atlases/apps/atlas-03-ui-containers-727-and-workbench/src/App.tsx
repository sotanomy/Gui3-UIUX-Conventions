import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  Fact,
  Icon,
  IconButton,
  Page,
  Readout,
  Search,
  Section,
  Segmented,
  Sep,
  Toolbar,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup, AtlasTreeLeaf } from '../../../../packages/gui3-atlas-framework/core/types';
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
  '1-app': { label: 'Application and windows', icon: 'window', expected: 4 },
  '2-region': { label: 'Shell regions', icon: 'layout', expected: 9 },
  '3-surface': { label: 'Documents, views and canvases', icon: 'browser', expected: 204 },
  '4-overlay': { label: 'Overlays, dialogs and popups', icon: 'layers', expected: 129 },
  '5-widget': { label: 'Bars, grids and trees', icon: 'extensions', expected: 230 },
  '6-control': { label: 'Controls and drop targets', icon: 'segmented-control', expected: 133 },
  '7-token': { label: 'Theme, density and z-index tokens', icon: 'symbol-color', expected: 18 },
};

type TreeMode = 'tiers' | 'inside' | 'domains' | 'shells';
type Tab = 'matrix' | 'specimen' | 'shells29' | 'govcov';
type SpecimenState = 'resting' | 'focused' | 'active-split';
type Wave = 'all' | 'shipped' | 'promoted';

const MAX_ROWS = 260;
const tierCount = (t: string) => CONTAINERS_727.filter((c) => c.tier === t).length;

export default function App() {
  const [treeMode, setTreeMode] = useState<TreeMode>('tiers');
  const [activeTab, setActiveTab] = useState<Tab>('matrix');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [kindFilter, setKindFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState('UIC-SHL-001');
  const [selectedShellId, setSelectedShellId] = useState('N07-22');
  const [auxPreviewOpen, setAuxPreviewOpen] = useState(false);
  const [specimenState, setSpecimenState] = useState<SpecimenState>('resting');
  const [waveFilter, setWaveFilter] = useState<Wave>('all');
  const [shellQuery, setShellQuery] = useState('');

  const activeContainer = CONTAINER_BY_ID.get(selectedId) ?? CONTAINERS_727[0];

  const directChildren = useMemo(() => CONTAINERS_727.filter((c) => c.parentId === activeContainer.id), [activeContainer]);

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
      return [c.id, c.name, c.kind, c.inside, c.exampleLabel].some((s) => s.toLowerCase().includes(q));
    });
  }, [tierFilter, domainFilter, kindFilter, searchQuery]);
  const shownContainers = filteredContainers.slice(0, MAX_ROWS);

  // Each Activity Bar item owns one grouping of the containers, so choosing it swaps the Side Bar list.
  const groupsFor = (treeMode: TreeMode): AtlasTreeGroup[] => {
    if (treeMode === 'shells') {
      const group = (wave: 'promoted' | 'shipped', title: string, icon: string): AtlasTreeGroup => {
        const items = N07_CANONICAL_SHELLS_29.filter((s) => s.wave === wave);
        return {
          id: wave,
          title,
          badge: items.length,
          items: items.map((s) => ({ id: `shell:${s.shellId}`, label: `${s.shellId} ${s.name}`, icon, badge: s.uicId })),
        };
      };
      return [group('promoted', 'Promoted shells', 'sparkle'), group('shipped', 'Shipped shells', 'layout')];
    }

    if (treeMode === 'domains') {
      return DOMAINS_32.map((dom) => {
        const items = CONTAINERS_727.filter((c) => c.domain === dom);
        return {
          id: `dom:${dom}`,
          title: `UIC-${dom}`,
          badge: items.length,
          items: items.map((c) => ({ id: c.id, label: `${c.num} ${c.name}`, icon: TIER_META[c.tier]?.icon ?? 'symbol-structure', badge: c.id })),
        };
      });
    }

    if (treeMode === 'inside') {
      const roots = CONTAINERS_727.filter((c) => c.tier === '1-app' || c.tier === '2-region');
      const byParent = new Map<string, Container727Record[]>();
      for (const c of CONTAINERS_727) {
        if (c.parentId) byParent.set(c.parentId, [...(byParent.get(c.parentId) ?? []), c]);
      }
      return roots.map((rt) => {
        const leaves: AtlasTreeLeaf[] = [];
        const walk = (node: Container727Record, depth: number) => {
          leaves.push({ id: node.id, label: node.name, icon: TIER_META[node.tier]?.icon ?? 'symbol-misc', badge: node.id.slice(4), depth });
          if (depth < 3) for (const ch of (byParent.get(node.id) ?? []).slice(0, 24)) walk(ch, depth + 1);
        };
        walk(rt, 0);
        return { id: `root:${rt.id}`, title: `${rt.id} ${rt.name}`, badge: leaves.length, items: leaves };
      });
    }

    return TIERS_7.map((t) => {
      const items = CONTAINERS_727.filter((c) => c.tier === t);
      return {
        id: `tier:${t}`,
        title: `${t} · ${TIER_META[t]?.label ?? t}`,
        badge: items.length,
        items: items.map((c) => ({
          id: c.id,
          label: `${c.num} ${c.name}`,
          icon: TIER_META[t]?.icon ?? 'layout',
          badge: c.id.slice(4),
          title: `${c.id}, inside ${c.inside}, ×${c.cardinality}`,
        })),
      };
    });
  };
  const groupsByMode = useMemo(
    () => ({ tiers: groupsFor('tiers'), inside: groupsFor('inside'), domains: groupsFor('domains'), shells: groupsFor('shells') }),
    []
  );
  const treeGroups = groupsByMode[treeMode];

  const selectShell = (shellId: string) => {
    setSelectedShellId(shellId);
    const found = N07_CANONICAL_SHELLS_29.find((s) => s.shellId === shellId);
    if (found) setSelectedId(found.uicId);
  };

  const quickOpenItems = useMemo<AtlasQuickOpenItem[]>(
    () => [
      ...N07_CANONICAL_SHELLS_29.map((sh) => ({
        id: `qo:sh:${sh.shellId}`,
        label: `@${sh.shellId} ${sh.name} (${sh.reactExport})`,
        detail: `${sh.wave}, container ${sh.uicId}, Rust ${sh.dioxusRs}`,
        meta: sh.uicId,
        icon: 'layers-active',
        category: 'N07 shell',
        onSelect: () => {
          selectShell(sh.shellId);
          setActiveTab('shells29');
        },
      })),
      ...CONTAINERS_727.map((c) => ({
        id: `qo:uic:${c.id}`,
        label: `${c.id} ${c.name}`,
        detail: `${c.tier}, ${c.kind}, inside ${c.inside} (×${c.cardinality})`,
        meta: `${c.refs} refs`,
        icon: TIER_META[c.tier]?.icon ?? 'layout',
        keywords: `${c.domain} ${c.exampleLabel}`,
        category: c.tier,
        onSelect: () => {
          setSelectedId(c.id);
          setActiveTab('specimen');
        },
      })),
    ],
    []
  );

  const orphanCount = useMemo(
    () =>
      CONTAINERS_727.filter(
        (c) => c.parentId !== null && !CONTAINER_BY_ID.has(c.parentId) && !c.parentId.startsWith('VIRTUAL:') && !VIRTUAL_ROOT_IDS.has(c.parentId)
      ).length,
    []
  );

  const copySpec = () => copyTextSafe(JSON.stringify(activeContainer, null, 2));

  // ---- Containers: filter toolbar over the full registry table ----
  const moveSelection = (e: React.KeyboardEvent) => {
    const i = shownContainers.findIndex((c) => c.id === activeContainer.id);
    let n = i;
    if (e.key === 'ArrowDown') n = Math.min(shownContainers.length - 1, i + 1);
    else if (e.key === 'ArrowUp') n = Math.max(0, i - 1);
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = shownContainers.length - 1;
    else if (e.key === 'Enter') {
      e.preventDefault();
      setActiveTab('specimen');
      return;
    } else return;
    e.preventDefault();
    if (shownContainers[n]) setSelectedId(shownContainers[n].id);
  };

  const filterSelect = (label: string, value: string, onChange: (v: string) => void, all: string, options: readonly [string, string][]) => (
    <select className="ip-select" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="ALL">{all}</option>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );

  const matrixPage = (
    <Page label="Containers">
      <Toolbar label="Container filters" trailing={<span className="ip-small ip-muted">{filteredContainers.length} match</span>}>
        <Search label="Filter containers" placeholder="ID, name, kind, parent" value={searchQuery} onChange={setSearchQuery} width="28ch" />
        {filterSelect('Tier', tierFilter, setTierFilter, 'All tiers', TIERS_7.map((t) => [t, `${t} (${TIER_META[t].expected})`]))}
        {filterSelect('Domain', domainFilter, setDomainFilter, 'All domains', DOMAINS_32.map((d) => [d, `UIC-${d}`]))}
        {filterSelect('Kind', kindFilter, setKindFilter, 'All kinds', KINDS_28.map((k) => [k, k]))}
        <Sep />
        <IconButton icon="window" label="Open structure of the selected container" shortcut="Enter" onClick={() => setActiveTab('specimen')} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        {shownContainers.length === 0 ? (
          <div className="ip-empty">
            <p>No container matches these filters.</p>
          </div>
        ) : (
          <table className="ip-table" aria-label="Containers" tabIndex={0} onKeyDown={moveSelection}>
            <colgroup>
              <col style={{ width: '6ch' }} />
              <col style={{ width: '14ch' }} />
              <col style={{ width: '24%' }} />
              <col style={{ width: '11ch' }} />
              <col style={{ width: '15ch' }} />
              <col />
              <col style={{ width: '8ch' }} />
              <col style={{ width: '7ch' }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="ip-num">#</th>
                <th scope="col">ID</th>
                <th scope="col">Container</th>
                <th scope="col">Tier</th>
                <th scope="col">Kind</th>
                <th scope="col">Inside</th>
                <th scope="col">Count</th>
                <th scope="col" className="ip-num">Refs</th>
              </tr>
            </thead>
            <tbody>
              {shownContainers.map((c) => (
                <tr
                  key={c.id}
                  aria-selected={c.id === activeContainer.id}
                  onClick={() => setSelectedId(c.id)}
                  onDoubleClick={() => {
                    setSelectedId(c.id);
                    setActiveTab('specimen');
                  }}
                >
                  <td className="ip-num ip-muted">{c.num}</td>
                  <td className="ip-mono">{c.id}</td>
                  <td title={c.name}>{c.name}</td>
                  <td className="ip-mono">{c.tier}</td>
                  <td className="ip-mono">{c.kind}</td>
                  <td title={c.inside}>{c.inside}</td>
                  <td className="ip-mono">{c.cardinality}</td>
                  <td className="ip-num">{c.refs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Readout
        label="Containers readout"
        items={[
          ['Shown', `${shownContainers.length} of ${filteredContainers.length}`],
          ['Registry', CONTAINERS_727.length],
          ['Selected', activeContainer.id],
        ]}
      />
    </Page>
  );

  // ---- Structure: the workbench map with the owning region marked ----
  const hl = (uic: string) =>
    activeContainer.id === uic || activeContainer.parentId === uic || parentChain.some((p) => p.id === uic);
  const rule = 'var(--ip-layout-border-width) solid var(--ip-border)';
  const region = (uic: string, bg: string, children: React.ReactNode, style?: React.CSSProperties, fg = 'var(--gui3-wb-foreground)') => {
    const on = hl(uic);
    return (
      <button
        type="button"
        className="ip-small"
        aria-pressed={on}
        title={`Select ${uic}`}
        onClick={() => setSelectedId(uic)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 'var(--ip-layout-space-1)',
          minWidth: 0,
          padding: 'var(--ip-layout-space-2) var(--ip-layout-space-4)',
          border: 0,
          borderRadius: 0,
          font: 'inherit',
          textAlign: 'left',
          overflow: 'hidden',
          cursor: 'pointer',
          background: on ? 'var(--gui3-wb-list-activeSelectionBackground)' : bg,
          color: on ? 'var(--gui3-wb-list-activeSelectionForeground)' : fg,
          ...style,
        }}
      >
        {children}
      </button>
    );
  };
  const editorGroup = (key: string) => (
    <div
      key={key}
      className="ip-col ip-small"
      style={{ gap: 'var(--ip-layout-space-1)', padding: 'var(--ip-layout-space-3)', border: 'var(--ip-layout-border-width) dashed var(--ip-focus)' }}
    >
      <span className="ip-ellipsis">
        <span className="ip-mono">{activeContainer.id}</span> {activeContainer.name}
      </span>
      <span className="ip-muted ip-ellipsis">
        {activeContainer.tier}, {activeContainer.kind}, inside {activeContainer.inside}, ×{activeContainer.cardinality}
      </span>
    </div>
  );

  const specimenPage = (
    <Page label="Structure">
      <Toolbar label="Structure actions" trailing={<span className="ip-small ip-mono">{activeContainer.id}</span>}>
        <Segmented<SpecimenState>
          label="Workbench state"
          value={specimenState}
          onChange={setSpecimenState}
          options={[
            { value: 'resting', label: 'Resting' },
            { value: 'focused', label: 'Focused' },
            { value: 'active-split', label: 'Split editor' },
          ]}
        />
        <Sep />
        <IconButton
          icon="multiple-windows"
          label={auxPreviewOpen ? 'Dock the auxiliary window' : 'Detach an auxiliary window'}
          pressed={auxPreviewOpen}
          onClick={() => setAuxPreviewOpen((v) => !v)}
        />
        <IconButton icon="copy" label="Copy container spec as JSON" onClick={copySpec} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <div className="ip-pad">
          <div
            className="ip-canvas"
            role="group"
            aria-label="Workbench map"
            style={{
              display: 'flex',
              flexDirection: 'column',
              border:
                activeContainer.id === 'UIC-SHL-001' || specimenState === 'focused'
                  ? 'var(--ip-layout-focus-width) solid var(--ip-focus)'
                  : rule,
            }}
          >
            {region(
              'UIC-TTL-001',
              'var(--gui3-wb-titleBar-activeBackground)',
              <span className="ip-row" style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>UIC-TTL-001 Title bar</span>
                <span className="ip-mono">Command Center (Ctrl+K)</span>
              </span>,
              { borderBottom: rule }
            )}
            {region('UIC-NTF-005', 'var(--gui3-wb-banner-background, var(--gui3-wb-editorWidget-background))', <span>UIC-NTF-005 Workbench banner</span>, {
              borderBottom: rule,
            })}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '6ch 20ch minmax(0, 1fr) 20ch',
                minHeight: 'calc(var(--ip-density-table-row-height) * 8)',
              }}
            >
              {region(
                'UIC-NAV-001',
                'var(--gui3-wb-activityBar-background)',
                <>
                  <Icon name="files" />
                  <Icon name="search" />
                  <Icon name="source-control" />
                  <span className="ip-mono">NAV</span>
                </>,
                { alignItems: 'center', gap: 'var(--ip-layout-space-4)', borderRight: rule }
              )}
              {region(
                'UIC-SHL-010',
                'var(--gui3-wb-sideBar-background)',
                <>
                  <span className="ip-mono">UIC-SHL-010</span>
                  <span>Primary side bar</span>
                </>,
                { borderRight: rule }
              )}
              <div className="ip-col">
                <div
                  className="ip-col ip-grow"
                  style={{
                    gap: 'var(--ip-layout-space-3)',
                    padding: 'var(--ip-layout-space-3)',
                    background: hl('UIC-EDA-001') ? 'var(--gui3-wb-list-inactiveSelectionBackground)' : 'transparent',
                  }}
                >
                  <button
                    type="button"
                    className="ip-small"
                    aria-pressed={hl('UIC-EDA-001')}
                    onClick={() => setSelectedId('UIC-EDA-001')}
                    style={{ all: 'unset', cursor: 'pointer' }}
                  >
                    <span className="ip-mono">UIC-EDA-001</span> Editor part, {specimenState === 'active-split' ? '2 groups' : '1 group'}
                  </button>
                  {specimenState === 'active-split' ? (
                    <div className="ip-pair">
                      {editorGroup('a')}
                      {editorGroup('b')}
                    </div>
                  ) : (
                    editorGroup('a')
                  )}
                </div>
                {region(
                  'UIC-SHL-011',
                  'var(--gui3-wb-panel-background)',
                  <span>
                    <span className="ip-mono">UIC-SHL-011</span> Bottom panel: Problems, Output, Debug console, Terminal, Ports
                  </span>,
                  { borderTop: rule }
                )}
              </div>
              {region(
                'UIC-SHL-012',
                'var(--gui3-wb-sideBar-background)',
                <>
                  <span className="ip-mono">UIC-SHL-012</span>
                  <span>Secondary side bar</span>
                </>,
                { borderLeft: rule }
              )}
            </div>
            {region(
              'UIC-STS-001',
              'var(--gui3-wb-statusBar-background)',
              <span className="ip-row" style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>UIC-STS-001 Status bar</span>
                <span>UIC-SHL-002 Shell layout</span>
              </span>,
              undefined,
              'var(--gui3-wb-statusBar-foreground)'
            )}
          </div>
          {auxPreviewOpen && (
            <div className="ip-bar" data-sev="info" role="status" style={{ marginTop: 'var(--ip-layout-space-4)' }}>
              <Icon name="multiple-windows" />
              <span className="ip-grow">
                <span className="ip-mono">UIC-SHL-014</span> Auxiliary window, detached and kept in sync through the host bridge.
              </span>
              <Button onClick={() => setAuxPreviewOpen(false)}>Dock</Button>
            </div>
          )}
        </div>
        <Section title={`Ancestors (${parentChain.length})`}>
          <table className="ip-table" aria-label="Ancestors">
            <colgroup>
              <col style={{ width: '7ch' }} />
              <col style={{ width: '14ch' }} />
              <col />
              <col style={{ width: '11ch' }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="ip-num">Depth</th>
                <th scope="col">ID</th>
                <th scope="col">Container</th>
                <th scope="col">Tier</th>
              </tr>
            </thead>
            <tbody>
              {parentChain.map((anc, i) => (
                <tr key={anc.id} aria-selected={anc.id === activeContainer.id} onClick={() => setSelectedId(anc.id)}>
                  <td className="ip-num">{i}</td>
                  <td className="ip-mono">{anc.id}</td>
                  <td>{anc.name}</td>
                  <td className="ip-mono">{anc.tier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
        <Section title={`Children (${directChildren.length})`}>
          {directChildren.length === 0 ? (
            <span className="ip-muted ip-small">A leaf container: nothing sits inside it.</span>
          ) : (
            <table className="ip-table" aria-label="Children">
              <colgroup>
                <col style={{ width: '14ch' }} />
                <col />
                <col style={{ width: '15ch' }} />
                <col style={{ width: '8ch' }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Container</th>
                  <th scope="col">Kind</th>
                  <th scope="col">Count</th>
                </tr>
              </thead>
              <tbody>
                {directChildren.map((ch) => (
                  <tr key={ch.id} onClick={() => setSelectedId(ch.id)}>
                    <td className="ip-mono">{ch.id}</td>
                    <td>{ch.name}</td>
                    <td className="ip-mono">{ch.kind}</td>
                    <td className="ip-mono">{ch.cardinality}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>
      </div>
      <Readout
        label="Structure readout"
        items={[
          ['Tier', activeContainer.tier],
          ['Kind', activeContainer.kind],
          ['Depth', parentChain.length - 1],
          ['Children', directChildren.length],
          ['State', specimenState],
        ]}
      />
    </Page>
  );

  // ---- Shells: the 29 N07 shell contracts as a table ----
  const shownShells = N07_CANONICAL_SHELLS_29.filter((sh) => {
    if (waveFilter !== 'all' && sh.wave !== waveFilter) return false;
    const q = shellQuery.trim().toLowerCase();
    return !q || [sh.shellId, sh.name, sh.uicId, sh.reactExport, sh.dioxusRs, sh.description].some((s) => s.toLowerCase().includes(q));
  });
  const promotedCount = N07_CANONICAL_SHELLS_29.filter((s) => s.wave === 'promoted').length;

  const shellsPage = (
    <Page label="Shells">
      <Toolbar label="Shell filters">
        <Segmented<Wave>
          label="Release"
          value={waveFilter}
          onChange={setWaveFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'shipped', label: 'Shipped' },
            { value: 'promoted', label: 'Promoted' },
          ]}
        />
        <Search label="Filter shells" value={shellQuery} onChange={setShellQuery} width="24ch" />
        <Sep />
        <IconButton icon="window" label="Open structure of the shell's container" onClick={() => setActiveTab('specimen')} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="N07 shells">
          <colgroup>
            <col style={{ width: '8ch' }} />
            <col style={{ width: '22%' }} />
            <col style={{ width: '10ch' }} />
            <col style={{ width: '14ch' }} />
            <col style={{ width: '20%' }} />
            <col style={{ width: '16%' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Shell</th>
              <th scope="col">Name</th>
              <th scope="col">Release</th>
              <th scope="col">Container</th>
              <th scope="col">React</th>
              <th scope="col">Dioxus</th>
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {shownShells.map((sh) => (
              <tr
                key={sh.shellId}
                aria-selected={sh.shellId === selectedShellId}
                onClick={() => selectShell(sh.shellId)}
                onDoubleClick={() => {
                  selectShell(sh.shellId);
                  setActiveTab('specimen');
                }}
              >
                <td className="ip-mono">{sh.shellId}</td>
                <td>{sh.name}</td>
                <td>{sh.wave === 'promoted' ? 'Promoted' : 'Shipped'}</td>
                <td className="ip-mono">{sh.uicId}</td>
                <td className="ip-mono" title={sh.reactExport}>
                  {sh.reactExport}
                </td>
                <td className="ip-mono">{sh.dioxusRs}</td>
                <td title={sh.description}>{sh.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Shells readout"
        items={[
          ['Shown', shownShells.length],
          ['Shipped', N07_CANONICAL_SHELLS_29.length - promotedCount],
          ['Promoted', promotedCount],
          ['Selected', selectedShellId],
        ]}
      />
    </Page>
  );

  // ---- Coverage: each tier's expected and indexed count ----
  const coverageRows = TIERS_7.map((t) => ({ t, expected: TIER_META[t].expected, indexed: tierCount(t) }));
  const failing = coverageRows.filter((r) => r.expected !== r.indexed).length;
  const passCell = (ok: boolean) => (
    <span className={`ip-row${ok ? '' : ' ip-sev-error'}`} style={{ gap: 'var(--ip-layout-space-2)' }}>
      <Icon name={ok ? 'pass' : 'error'} /> {ok ? 'Pass' : 'Off'}
    </span>
  );
  const govcovPage = (
    <Page label="Coverage">
      <Toolbar label="Coverage actions" trailing={<span className="ip-small ip-muted">{failing ? `${failing} tiers off` : 'All tiers match'}</span>}>
        <IconButton
          icon="copy"
          label="Copy coverage as JSON"
          onClick={() => copyTextSafe(JSON.stringify({ orphans: orphanCount, tiers: coverageRows }, null, 2))}
        />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Coverage by tier">
          <colgroup>
            <col style={{ width: '11ch' }} />
            <col />
            <col style={{ width: '10ch' }} />
            <col style={{ width: '10ch' }} />
            <col style={{ width: '10ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Tier</th>
              <th scope="col">Holds</th>
              <th scope="col" className="ip-num">Expected</th>
              <th scope="col" className="ip-num">Indexed</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {coverageRows.map((r) => (
              <tr key={r.t}>
                <td className="ip-mono">{r.t}</td>
                <td>{TIER_META[r.t].label}</td>
                <td className="ip-num">{r.expected}</td>
                <td className="ip-num">{r.indexed}</td>
                <td>{passCell(r.expected === r.indexed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Coverage readout"
        items={[
          ['Indexed', `${CONTAINERS_727.length} of 727`],
          ['Orphan parents', orphanCount],
          ['Domains', DOMAINS_32.length],
          ['Kinds', KINDS_28.length],
        ]}
      />
    </Page>
  );

  const pages: Record<Tab, React.ReactNode> = { matrix: matrixPage, specimen: specimenPage, shells29: shellsPage, govcov: govcovPage };
  const parentLink = activeContainer.parentId && !activeContainer.parentId.startsWith('VIRTUAL:') ? activeContainer.parentId : null;

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-03"
      atlasIcon="layout"
      commandCenterPlaceholder="Search containers and @N07 shells"
      activityItems={[
        { id: 'tiers', icon: 'layout', title: 'Container tiers', railLabel: 'Tiers', badge: 727, treeGroups: groupsByMode.tiers },
        { id: 'inside', icon: 'list-tree', title: 'Ownership tree', railLabel: 'Tree', treeGroups: groupsByMode.inside },
        { id: 'domains', icon: 'symbol-namespace', title: 'Domains', railLabel: 'Domain', badge: 32, treeGroups: groupsByMode.domains },
        { id: 'shells', icon: 'layers-active', title: 'N07 shells', railLabel: 'Shells', badge: 29, treeGroups: groupsByMode.shells },
      ]}
      activityLabels
      activeActivityId={treeMode}
      onSelectActivity={(id) => {
        setTreeMode(id as TreeMode);
        if (id === 'shells') setActiveTab('shells29');
      }}
      sidebarTitle="Containers"
      treeFilterPlaceholder="Filter containers"
      treeGroups={treeGroups}
      selectedTreeItemId={treeMode === 'shells' ? `shell:${selectedShellId}` : activeContainer.id}
      onSelectTreeItem={(id) => {
        if (id.startsWith('shell:')) {
          selectShell(id.slice(6));
          setActiveTab('shells29');
        } else {
          setSelectedId(id);
          if (activeTab !== 'matrix' && activeTab !== 'specimen') setActiveTab('specimen');
        }
      }}
      onPrevItem={() => setSelectedId(CONTAINERS_727[(activeContainer.num - 2 + 727) % 727].id)}
      onNextItem={() => setSelectedId(CONTAINERS_727[activeContainer.num % 727].id)}
      editorTabs={[
        { id: 'matrix', label: 'Containers', icon: 'table', badge: filteredContainers.length },
        { id: 'specimen', label: 'Structure', icon: 'window' },
        { id: 'shells29', label: 'Shells', icon: 'layers-active', badge: 29 },
        { id: 'govcov', label: 'Coverage', icon: 'shield-check' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['containers', activeContainer.tier, `UIC-${activeContainer.domain}`, activeContainer.id]}
      quickOpenItems={quickOpenItems}
      quickOpenPills={[
        { label: 'N07 shells', prefix: '@N07' },
        { label: 'Shell regions', prefix: 'UIC-SHL' },
        { label: 'Scrollbars', prefix: 'scroll' },
        { label: 'Tokens', prefix: '7-token' },
      ]}
      statusLeftItems={[
        { icon: 'verified-filled', text: `${CONTAINERS_727.length} of 727 indexed, ${orphanCount} orphans`, onClick: () => setActiveTab('govcov') },
      ]}
      statusRightItems={[
        { icon: 'symbol-structure', text: `${activeContainer.id} ×${activeContainer.cardinality}`, onClick: () => setActiveTab('specimen') },
      ]}
      law009Summary={[
        '727 containers indexed across 7 tiers, 32 domains and 28 kinds.',
        'Every Inside link resolves to a parent container.',
        '29 N07 shells: 21 shipped and 8 promoted, each mapped to a container.',
      ]}
      bottomTabs={[
        {
          id: 'gov-drift',
          label: 'Coverage gate',
          render: () => (
            <div className="ip-row ip-small" style={{ flexWrap: 'wrap', gap: 'var(--ip-layout-space-5)' }}>
              {coverageRows.map((r) => (
                <span key={r.t} className="ip-row" style={{ gap: 'var(--ip-layout-space-2)' }}>
                  <Icon name={r.expected === r.indexed ? 'pass' : 'error'} />
                  <span className="ip-mono">{r.t}</span>
                  <span className="ip-mono">
                    {r.indexed} of {r.expected}
                  </span>
                </span>
              ))}
            </div>
          ),
        },
      ]}
      inspectorTitle="Container"
      renderInspector={(notify) => (
        <>
          <Fact label="ID" value={activeContainer.id} />
          <Fact label="Name" value={activeContainer.name} />
          <Fact label="Number" value={activeContainer.num} />
          <Fact label="Tier" value={activeContainer.tier} />
          <Fact label="Kind" value={activeContainer.kind} />
          <Fact label="Domain" value={activeContainer.domain} />
          <Fact
            label="Inside"
            value={
              parentLink ? (
                <button
                  type="button"
                  className="ip-tag"
                  title={`Select ${parentLink}`}
                  style={{ all: 'unset', cursor: 'pointer', textDecoration: 'underline' }}
                  onClick={() => setSelectedId(parentLink)}
                >
                  {activeContainer.inside}
                </button>
              ) : (
                activeContainer.inside
              )
            }
          />
          <Fact label="Count" value={activeContainer.cardinality} />
          <Fact label="Children" value={directChildren.length} />
          <Fact label="Citations" value={activeContainer.refs} unit="refs" />
          <Fact
            label="Source"
            value={
              <a href={activeContainer.exampleUrl} target="_blank" rel="noreferrer" className="ip-tag">
                {activeContainer.exampleLabel}
              </a>
            }
          />
          <span className="ip-row">
            <Button onClick={() => setActiveTab('specimen')}>Show structure</Button>
            <Button
              onClick={() => {
                copySpec();
                notify(`Copied ${activeContainer.id} as JSON`);
              }}
            >
              Copy JSON
            </Button>
          </span>
        </>
      )}
      fillEditor
      renderTabContent={(tabId) => pages[tabId as Tab] ?? matrixPage}
    />
  );
}
