import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  Fact,
  Field,
  IconButton,
  Page,
  Readout,
  Search,
  Section,
  Segmented,
  Sep,
  Severity,
  Toolbar,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const PATTERNS_8 = [
  { id: 'DiffViewerShell', icon: 'diff', kind: 'Split or inline', summary: 'Side-by-side and unified RTL and CSR diff with hunk navigation.' },
  { id: 'LogStreamViewer', icon: 'terminal', kind: 'Severity filter', summary: 'Tailing UVM log stream filtered by severity.' },
  { id: 'MasterDetail', icon: 'split-horizontal', kind: 'Two panes', summary: 'A master table whose selection drives a detail inspector.' },
  { id: 'FilterBarLayout', icon: 'filter', kind: 'Filter bar', summary: 'Search and filter toggles on one toolbar line that never reflows the rows.' },
  { id: 'SettingsShell', icon: 'settings-gear', kind: 'Settings tree', summary: 'Grouped settings with a modified marker on changed rows.' },
  { id: 'ToastCenter', icon: 'bell', kind: 'Queue', summary: 'Non-blocking notification queue with a history list.' },
  { id: 'EmptyState', icon: 'inbox', kind: 'No data', summary: 'One muted line that says why the list is empty and the command that fills it.' },
  { id: 'ErrorBoundary', icon: 'shield', kind: 'Fault isolation', summary: 'Panel-scoped crash boundary with stack copy and reset.' },
] as const;

type PatternId = (typeof PATTERNS_8)[number]['id'];

const SAMPLE_LOGS = [
  { ts: '00:01.104', sev: 'info', mod: 'UVM_TOP', msg: 'Initialized 448G PAM6 SERDES scoreboard (8 lanes active).' },
  { ts: '00:02.418', sev: 'warning', mod: 'CDR_LOCK', msg: 'Lane 3 phase interpolator drift +1.4 UI; adapting DFE tap 2.' },
  { ts: '00:03.009', sev: 'error', mod: 'FEC_DEC', msg: 'Uncorrectable RS-FEC codeword on tile_12 at 0x40020118.' },
  { ts: '00:03.512', sev: 'info', mod: 'RAL_SYNC', msg: 'Applied soft-reset mask 0x061801FF; BER restored below 1e-12.' },
] as const;

const DIFF_OLD = ["assign tx_fir_main = 6'd48;", "assign cdr_bw_mode = 2'b01;"];
const DIFF_NEW = ["assign tx_fir_main = 6'd42;", "assign cdr_bw_mode = 2'b11; // PAM6 lock"];

const CHIPS = ['3nm-CoWoS', 'PAM6', 'AXI5', 'PCIe6'] as const;
const BLOCKS = [
  { name: 'tile_12_serdes', tags: ['3nm-CoWoS', 'PAM6'] },
  { name: 'noc_mesh_ring0', tags: ['AXI5'] },
  { name: 'pcie6_x16_port0', tags: ['PCIe6', '3nm-CoWoS'] },
  { name: 'rx_pam6_lane0', tags: ['PAM6'] },
];

type Tab = 'demo' | 'catalog';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('demo');
  const [selectedId, setSelectedId] = useState<PatternId>('DiffViewerShell');
  const [diffMode, setDiffMode] = useState<'split' | 'inline'>('split');
  const [logSev, setLogSev] = useState<'all' | 'warning' | 'error'>('all');
  const [crashed, setCrashed] = useState(false);
  const [activeChips, setActiveChips] = useState<string[]>(['3nm-CoWoS', 'PAM6']);
  const [autoSave, setAutoSave] = useState(true);
  const [toasts, setToasts] = useState<string[]>([]);
  const [catalogFilter, setCatalogFilter] = useState('');

  const selected = PATTERNS_8.find((p) => p.id === selectedId) ?? PATTERNS_8[0];
  const select = (id: string) => {
    setSelectedId(id as PatternId);
    setActiveTab('demo');
  };

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'patterns',
      label: 'Pattern shells',
      badge: PATTERNS_8.length,
      items: PATTERNS_8.map((p) => ({ id: p.id, label: p.id, icon: p.icon })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = PATTERNS_8.map((p) => ({
    id: p.id,
    label: p.id,
    detail: p.summary,
    icon: p.icon,
    onSelect: () => select(p.id),
  }));

  const shownLogs = SAMPLE_LOGS.filter((l) => logSev === 'all' || l.sev === logSev || (logSev === 'warning' && l.sev === 'error'));
  const shownBlocks = BLOCKS.filter((b) => activeChips.every((c) => b.tags.includes(c)));
  const toggleChip = (ch: string) => setActiveChips((p) => (p.includes(ch) ? p.filter((x) => x !== ch) : [...p, ch]));

  const diffRows = (lines: string[], sign: '-' | '+') =>
    lines.map((line, i) => (
      <tr
        key={`${sign}${i}`}
        style={{ background: sign === '-' ? 'var(--gui3-wb-diffEditor-removedLineBackground)' : 'var(--gui3-wb-diffEditor-insertedLineBackground)' }}
      >
        <td className="ip-mono ip-num">{i + 1}</td>
        <td className="ip-mono">
          {sign} {line}
        </td>
      </tr>
    ));

  const diffTable = (label: string, rows: React.ReactNode) => (
    <table className="ip-table" aria-label={label}>
      <colgroup>
        <col style={{ width: '6ch' }} />
        <col />
      </colgroup>
      <tbody>{rows}</tbody>
    </table>
  );

  // Each pattern draws its own toolbar controls, data plane and readout items inside one Page.
  const demoParts = (): { toolbar: React.ReactNode; plane: React.ReactNode; readout: [string, React.ReactNode][] } => {
    switch (selected.id) {
      case 'DiffViewerShell':
        return {
          toolbar: (
            <Segmented
              label="Diff layout"
              value={diffMode}
              options={[
                { value: 'split', label: 'Split' },
                { value: 'inline', label: 'Inline' },
              ]}
              onChange={setDiffMode}
            />
          ),
          plane:
            diffMode === 'inline' ? (
              diffTable('Unified diff', [...diffRows(DIFF_OLD, '-'), ...diffRows(DIFF_NEW, '+')])
            ) : (
              <div className="ip-row" style={{ alignItems: 'stretch', gap: 0 }}>
                <div className="ip-grow">{diffTable('Old file', diffRows(DIFF_OLD, '-'))}</div>
                <div className="ip-grow">{diffTable('New file', diffRows(DIFF_NEW, '+'))}</div>
              </div>
            ),
          readout: [
            ['Removed', DIFF_OLD.length],
            ['Added', DIFF_NEW.length],
            ['Layout', diffMode === 'split' ? 'Split' : 'Inline'],
          ],
        };
      case 'LogStreamViewer':
        return {
          toolbar: (
            <Segmented
              label="Severity"
              value={logSev}
              options={[
                { value: 'all', label: 'All' },
                { value: 'warning', label: 'Warnings' },
                { value: 'error', label: 'Errors' },
              ]}
              onChange={setLogSev}
            />
          ),
          plane: (
            <table className="ip-table" aria-label="Log lines">
              <colgroup>
                <col style={{ width: '12ch' }} />
                <col style={{ width: '12ch' }} />
                <col style={{ width: '12ch' }} />
                <col />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Severity</th>
                  <th scope="col">Module</th>
                  <th scope="col">Message</th>
                </tr>
              </thead>
              <tbody>
                {shownLogs.map((l) => (
                  <tr key={l.ts}>
                    <td className="ip-mono ip-num">{l.ts}</td>
                    <td>
                      <Severity sev={l.sev} />
                    </td>
                    <td className="ip-mono">{l.mod}</td>
                    <td title={l.msg}>{l.msg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ),
          readout: [
            ['Shown', shownLogs.length],
            ['Total', SAMPLE_LOGS.length],
          ],
        };
      case 'ErrorBoundary':
        return {
          toolbar: crashed ? (
            <Button onClick={() => setCrashed(false)}>Reset boundary</Button>
          ) : (
            <Button onClick={() => setCrashed(true)}>Simulate render fault</Button>
          ),
          plane: crashed ? (
            <div className="ip-pad ip-stack">
              <div className="ip-bar" data-sev="error" role="alert">
                <Severity sev="error" />
                <span className="ip-grow">Panel fault isolated: TelemetryDecodeError (0xDEAD_BEEF). Other panes keep working.</span>
                <Button onClick={() => setCrashed(false)}>Retry</Button>
              </div>
            </div>
          ) : (
            <div className="ip-empty">
              <p>The panel renders normally. Simulate a fault to see the boundary catch it.</p>
            </div>
          ),
          readout: [['Boundary', crashed ? 'Caught a fault' : 'Healthy']],
        };
      case 'FilterBarLayout':
        return {
          toolbar: CHIPS.map((ch) => (
            <label key={ch} className="ip-row ip-small">
              <input type="checkbox" className="ip-check" checked={activeChips.includes(ch)} onChange={() => toggleChip(ch)} />
              {ch}
            </label>
          )),
          plane: shownBlocks.length ? (
            <ul className="ip-list" aria-label="Matching blocks">
              {shownBlocks.map((b) => (
                <li key={b.name}>
                  <span className="ip-mono ip-grow">{b.name}</span>
                  <span className="ip-muted ip-small">{b.tags.join(', ')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="ip-empty">
              <p>No block has every chosen tag. Turn a filter off to see more.</p>
            </div>
          ),
          readout: [
            ['Filters', activeChips.length],
            ['Matching', shownBlocks.length],
          ],
        };
      case 'SettingsShell':
        return {
          toolbar: (
            <Button disabled={autoSave} onClick={() => setAutoSave(true)}>
              Reset to default
            </Button>
          ),
          plane: (
            <div className="ip-form">
              <Section title="Files">
                <Field label="Auto save" hint={autoSave ? undefined : 'Modified from the default.'}>
                  {(id) => <input id={id} type="checkbox" className="ip-check" checked={autoSave} onChange={(e) => setAutoSave(e.target.checked)} />}
                </Field>
                <Fact label="Mode" value={autoSave ? 'After delay' : 'Manual'} />
              </Section>
            </div>
          ),
          readout: [['Modified', autoSave ? 0 : 1]],
        };
      case 'ToastCenter':
        return {
          toolbar: (
            <>
              <Button onClick={() => setToasts((t) => [`${new Date().toISOString().slice(11, 19)} Regression run ${t.length + 1} finished`, ...t])}>
                Queue a toast
              </Button>
              <IconButton icon="clear-all" label="Clear history" disabled={!toasts.length} onClick={() => setToasts([])} />
            </>
          ),
          plane: toasts.length ? (
            <ul className="ip-list" aria-label="Notification history">
              {toasts.map((t, i) => (
                <li key={i} className="ip-mono">
                  {t}
                </li>
              ))}
            </ul>
          ) : (
            <div className="ip-empty">
              <p>No notifications yet. Queue a toast to add one.</p>
            </div>
          ),
          readout: [['History', toasts.length]],
        };
      case 'EmptyState':
        return {
          toolbar: <Search label="Filter results" value="tile_99" onChange={() => undefined} />,
          plane: (
            <div className="ip-empty">
              <p>No block matches tile_99.</p>
              <Button onClick={() => select('MasterDetail')}>Show all patterns</Button>
            </div>
          ),
          readout: [['Results', 0]],
        };
      default:
        return {
          toolbar: <span className="ip-small ip-muted">Select a row to show it in the inspector.</span>,
          plane: (
            <table className="ip-table" aria-label="Master list">
              <thead>
                <tr>
                  <th scope="col">Pattern</th>
                  <th scope="col">Kind</th>
                </tr>
              </thead>
              <tbody>
                {PATTERNS_8.map((p) => (
                  <tr key={p.id} aria-selected={p.id === selected.id} onClick={() => setSelectedId(p.id)}>
                    <td className="ip-mono">{p.id}</td>
                    <td>{p.kind}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ),
          readout: [['Rows', PATTERNS_8.length]],
        };
    }
  };

  const demo = demoParts();
  const demoPage = (
    <Page label={selected.id}>
      <Toolbar label={`${selected.id} actions`} trailing={<span className="ip-small ip-muted ip-ellipsis">{selected.kind}</span>}>
        {demo.toolbar}
      </Toolbar>
      <div className="ip-scroll ip-grow">{demo.plane}</div>
      <Readout label="Pattern readout" items={[['Pattern', selected.id], ...demo.readout]} />
    </Page>
  );

  const q = catalogFilter.trim().toLowerCase();
  const shownPatterns = PATTERNS_8.filter((p) => !q || p.id.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q));
  const catalogPage = (
    <Page label="Pattern catalog">
      <Toolbar label="Catalog actions">
        <Search label="Filter patterns" value={catalogFilter} onChange={setCatalogFilter} />
        <Sep />
        <IconButton icon="copy" label="Copy pattern names" onClick={() => copyTextSafe(PATTERNS_8.map((p) => p.id).join('\n'))} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Pattern shells">
          <colgroup>
            <col style={{ width: '20ch' }} />
            <col style={{ width: '16ch' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Pattern</th>
              <th scope="col">Kind</th>
              <th scope="col">Summary</th>
            </tr>
          </thead>
          <tbody>
            {shownPatterns.map((p) => (
              <tr key={p.id} aria-selected={p.id === selected.id} onClick={() => setSelectedId(p.id)} onDoubleClick={() => select(p.id)}>
                <td className="ip-mono">{p.id}</td>
                <td>{p.kind}</td>
                <td title={p.summary}>{p.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Catalog readout"
        items={[
          ['Shown', shownPatterns.length],
          ['Total', PATTERNS_8.length],
        ]}
      />
    </Page>
  );

  const importLine = `import { ${selected.id} } from '@gui3/patterns/${selected.id}';`;

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-08"
      atlasIcon="extensions"
      commandCenterPlaceholder="Search pattern shells"
      activityItems={[
        { id: 'demo', title: 'Pattern demo', railLabel: 'Demo', icon: 'play' },
        { id: 'catalog', title: 'Pattern catalog', railLabel: 'Catalog', icon: 'extensions' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Pattern shells"
      treeFilterPlaceholder="Filter patterns"
      treeGroups={treeGroups}
      selectedTreeItemId={selected.id}
      onSelectTreeItem={select}
      editorTabs={[
        { id: 'demo', label: selected.id, icon: selected.icon },
        { id: 'catalog', label: 'Catalog', icon: 'extensions' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['patterns', selected.id]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'catalog' ? catalogPage : demoPage)}
      inspectorTitle="Pattern contract"
      renderInspector={(notify) => (
        <>
          <Fact label="Pattern" value={selected.id} />
          <Fact label="Kind" value={selected.kind} />
          <p className="ip-small">{selected.summary}</p>
          <pre className="ip-code ip-pad">{importLine}</pre>
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(importLine);
                notify(`Copied the ${selected.id} import`);
              }}
            >
              Copy import
            </Button>
          </span>
        </>
      )}
      law009Summary={['Patterns atlas: eight reusable engineering layouts, each with a working demo.']}
      bottomTabs={[
        {
          id: 'exports',
          label: 'Exports',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Pattern exports">
              {PATTERNS_8.map((p) => (
                <li key={p.id}>{p.id}</li>
              ))}
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
