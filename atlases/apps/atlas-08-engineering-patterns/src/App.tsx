import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const PATTERNS_8 = [
  { id: 'DiffViewerShell', icon: 'diff', badge: 'Split/Inline', summary: 'Side-by-side & unified RTL/CSR diff viewer with hunk navigation.' },
  { id: 'LogStreamViewer', icon: 'terminal', badge: 'Severity', summary: 'Virtualized tailing EDA/UVM log stream with INFO/WARN/ERR filter pills.' },
  { id: 'MasterDetail', icon: 'split-horizontal', badge: '2-Pane', summary: 'Synchronized master table/list paired with live detail inspector.' },
  { id: 'FilterBarLayout', icon: 'filter', badge: '0px-Reflow', summary: 'Fixed 40px search + chip filter bar with zero vertical layout shift.' },
  { id: 'SettingsShell', icon: 'settings-gear', badge: 'Schema TOC', summary: 'VS Code 1.150.0 hierarchical settings tree with modified-gutter bar.' },
  { id: 'ToastCenter', icon: 'bell', badge: 'Queue', summary: 'Non-blocking toast queue & expandable notification history drawer.' },
  { id: 'EmptyState', icon: 'inbox', badge: 'Zero-Data', summary: 'Actionable empty-state guidance surface with primary recovery trigger.' },
  { id: 'ErrorBoundary', icon: 'shield', badge: 'Fault-Safe', summary: 'Panel-scoped crash boundary with stack copy and deterministic reset.' },
] as const;

const SAMPLE_LOGS = [
  { ts: '00:01.104', sev: 'INFO', mod: 'UVM_TOP', msg: 'Initialized 448G PAM6 SERDES scoreboard (8 lanes active).' },
  { ts: '00:02.418', sev: 'WARN', mod: 'CDR_LOCK', msg: 'Lane 3 phase interpolator drift +1.4 UI; adapting DFE tap 2.' },
  { ts: '00:03.009', sev: 'ERR', mod: 'FEC_DEC', msg: 'Uncorrectable RS-FEC codeword on tile_12 @ 0x40020118.' },
  { ts: '00:03.512', sev: 'INFO', mod: 'RAL_SYNC', msg: 'Applied soft-reset mask 0x061801FF; BER restored < 1e-12.' },
];

export default function App() {
  const [selectedId, setSelectedId] = useState<string>('DiffViewerShell');
  const [inlineDiff, setInlineDiff] = useState(false);
  const [logSev, setLogSev] = useState<'ALL' | 'WARN' | 'ERR'>('ALL');
  const [crashed, setCrashed] = useState(false);
  const [activeChips, setActiveChips] = useState<string[]>(['3nm-CoWoS', 'PAM6']);
  const [settingAutoSave, setSettingAutoSave] = useState(true);

  const selected = PATTERNS_8.find((p) => p.id === selectedId) ?? PATTERNS_8[0];

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'n12',
      label: 'N12 Engineering Pattern Shells (8)',
      badge: '8',
      items: PATTERNS_8.map((p) => ({ id: p.id, label: `<${p.id} />`, icon: p.icon, badge: p.badge })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = PATTERNS_8.map((p) => ({
    id: p.id,
    label: `Pattern Shell: <${p.id} />`,
    detail: p.summary,
    icon: p.icon,
    onSelect: () => setSelectedId(p.id),
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-08"
      atlasTitle="Atlas-08 · @gui3/patterns (N12 · 8 Interactive Engineering Pattern Shells)"
      atlasIcon="extensions"
      packageBadge="@gui3/patterns@0.13.0"
      commandCenterPlaceholder="@gui3/patterns — Switch 8 N12 pattern shells (DiffViewer, LogStream, MasterDetail, ErrorBoundary)"
      activityItems={PATTERNS_8.slice(0, 5).map((p) => ({ id: p.id, label: p.id, icon: p.icon }))}
      activeActivityId={selected.id}
      onSelectActivity={(id) => setSelectedId(id)}
      sidebarTitle="N12 PATTERN SHELLS"
      treeFilterPlaceholder="Filter 8 pattern shells..."
      treeGroups={treeGroups}
      selectedTreeItemId={selected.id}
      onSelectTreeItem={(id) => setSelectedId(id)}
      editorTabs={PATTERNS_8.slice(0, 4).map((p) => ({ id: p.id, label: p.id, icon: p.icon }))}
      activeTabId={selected.id}
      onSelectTab={(id) => setSelectedId(id)}
      breadcrumbs={['packages', 'gui3-patterns', 'N12', selected.id]}
      renderTabContent={() => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {PATTERNS_8.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                style={{
                  height: 26,
                  padding: '0 10px',
                  borderRadius: 4,
                  border: '1px solid var(--gui3-wb-surface-border)',
                  background: p.id === selected.id ? '#0078d4' : 'transparent',
                  color: p.id === selected.id ? '#fff' : 'inherit',
                  fontSize: 11.5,
                  cursor: 'pointer',
                }}
              >
                {p.id}
              </button>
            ))}
          </div>

          <div style={{ padding: 14, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-sideBar-background)' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{`<${selected.id} />`}</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 12 }}>{selected.summary}</div>

            {selected.id === 'DiffViewerShell' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" aria-label="Unified inline diff mode" checked={inlineDiff} onChange={(e) => setInlineDiff(e.target.checked)} />
                  Unified Inline Diff Mode
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: inlineDiff ? '1fr' : '1fr 1fr', gap: 8 }} className="monaco-monospace">
                  <pre style={{ margin: 0, padding: 10, borderRadius: 4, background: 'rgba(229,83,75,0.12)', fontSize: 11.5 }}>
                    {`- assign tx_fir_main = 6'd48;\n- assign cdr_bw_mode = 2'b01;`}
                  </pre>
                  <pre style={{ margin: 0, padding: 10, borderRadius: 4, background: 'rgba(46,160,67,0.14)', fontSize: 11.5 }}>
                    {`+ assign tx_fir_main = 6'd42;\n+ assign cdr_bw_mode = 2'b11; // PAM6 lock`}
                  </pre>
                </div>
              </div>
            )}

            {selected.id === 'LogStreamViewer' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['ALL', 'WARN', 'ERR'] as const).map((lv) => (
                    <button key={lv} type="button" onClick={() => setLogSev(lv)} style={{ height: 24, padding: '0 8px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: logSev === lv ? '#0078d4' : 'transparent', color: logSev === lv ? '#fff' : 'inherit', fontSize: 11, cursor: 'pointer' }}>
                      {lv}
                    </button>
                  ))}
                </div>
                <div className="monaco-monospace" style={{ padding: 10, borderRadius: 4, background: 'var(--gui3-wb-editor-background)', fontSize: 11.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {SAMPLE_LOGS.filter((l) => logSev === 'ALL' || l.sev === logSev || (logSev === 'WARN' && l.sev === 'ERR')).map((l) => (
                    <div key={l.ts}>
                      [{l.ts}] <strong>[{l.sev}]</strong> ({l.mod}) {l.msg}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selected.id === 'ErrorBoundary' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {crashed ? (
                  <div role="alert" style={{ padding: 12, borderRadius: 6, border: '1px solid #e5534b', background: 'rgba(229,83,75,0.14)' }}>
                    <strong>Panel Fault Isolated: TelemetryDecodeError (0xDEAD_BEEF)</strong>
                    <div style={{ fontSize: 12, margin: '6px 0' }}>Sibling workbench regions remain interactive at 60fps.</div>
                    <button type="button" onClick={() => setCrashed(false)} style={{ height: 28, padding: '0 12px', borderRadius: 4, border: 0, background: '#16825d', color: '#fff', cursor: 'pointer' }}>
                      Reset Isolated Boundary
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setCrashed(true)} style={{ width: 'fit-content', height: 28, padding: '0 12px', borderRadius: 4, border: 0, background: '#c72e0f', color: '#fff', cursor: 'pointer' }}>
                    Simulate Panel Render Fault
                  </button>
                )}
              </div>
            )}

            {selected.id !== 'DiffViewerShell' && selected.id !== 'LogStreamViewer' && selected.id !== 'ErrorBoundary' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span>Active Filter Chips (0px vertical reflow):</span>
                  {['3nm-CoWoS', 'PAM6', 'AXI5', 'PCIe6'].map((ch) => {
                    const on = activeChips.includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setActiveChips((p) => (on ? p.filter((x) => x !== ch) : [...p, ch]))}
                        style={{ height: 24, padding: '0 8px', borderRadius: 999, border: '1px solid var(--gui3-wb-surface-border)', background: on ? '#0078d4' : 'transparent', color: on ? '#fff' : 'inherit', fontSize: 11, cursor: 'pointer' }}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" aria-label="Auto-commit schema settings" checked={settingAutoSave} onChange={(e) => setSettingAutoSave(e.target.checked)} />
                  SettingsShell Auto-Sync Modified Indicator ({settingAutoSave ? 'Enabled' : 'Manual'})
                </label>
              </div>
            )}
          </div>
        </div>
      )}
      inspectorTitle="PATTERN CONTRACT"
      renderInspector={(notify) => {
        const code = `import { ${selected.id} } from '@gui3/patterns/${selected.id}';`;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 700 }}>{`<${selected.id} />`}</div>
            <div style={{ fontSize: 11.5 }}>{selected.summary}</div>
            <pre className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)', margin: 0 }}>{code}</pre>
            <button type="button" onClick={() => { copyTextSafe(code); notify(`Copied ${selected.id} import`); }} style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}>
              Copy Pattern Import
            </button>
          </div>
        );
      }}
      law009Summary={['[N12 @gui3/patterns] 8 reusable multi-pane engineering workflows with fault-isolated ErrorBoundary recovery.']}
      bottomTabs={[{ id: 'n12-list', label: '8 N12 PATTERN EXPORTS', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>{PATTERNS_8.map((p) => p.id).join(' · ')}</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
