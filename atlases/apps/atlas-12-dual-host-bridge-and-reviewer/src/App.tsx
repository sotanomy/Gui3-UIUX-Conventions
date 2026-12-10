import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const CORE_SEAMS = {"schema": "gui3/codeoss-seams/v1", "upstreamBaseline": "1.140.0", "upstream": "https://github.com/microsoft/vscode/tree/1.140.0", "contributionRoot": "src/vs/workbench/contrib/gui3/", "maxCoreShare": 0.05, "allowedCoreFiles": {"src/vs/workbench/workbench.common.main.ts": "one import of ./contrib/gui3/browser/gui3.contribution.js", "product.json": "nameShort, nameLong, applicationName and dataFolderName of the GUI3 build", "build/gulpfile.vscode.js": "adds the GUI3 contribution to the bundled entry points"}, "corePatch": [{"file": "src/vs/workbench/workbench.common.main.ts", "added": 2, "removed": 0}, {"file": "product.json", "added": 2, "removed": 2}]};

const GEOMETRY_SLOTS = [
  { part: 'workbench.parts.titlebar', uic: 'UIC-TTL-001', contractPx: '35px (Compact) / 38px (Floating)', host: 'Web React + Rust Dioxus' },
  { part: 'workbench.parts.activitybar', uic: 'UIC-NAV-001', contractPx: '48px rail · 24px glyphs', host: 'Web React + Rust Dioxus' },
  { part: 'workbench.parts.sidebar', uic: 'UIC-SHL-010', contractPx: '320px default · 170px snap threshold', host: 'Web React + Rust Dioxus' },
  { part: 'workbench.parts.editor', uic: 'UIC-EDA-002', contractPx: '35px tab strip · 7px connected shoulders', host: 'Web React + Rust Dioxus' },
  { part: 'workbench.parts.auxiliarybar', uic: 'UIC-SHL-012', contractPx: '280px–300px right inspector', host: 'Web React + Rust Dioxus' },
  { part: 'workbench.parts.statusbar', uic: 'UIC-STS-001', contractPx: '22px bottom bar · 14px status glyphs', host: 'Web React + Rust Dioxus' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'ipc' | 'seams' | 'geometry'>('ipc');
  const [hostTarget, setHostTarget] = useState<'web-react19' | 'desktop-dioxus-wry'>('desktop-dioxus-wry');
  const [ipcTopic, setIpcTopic] = useState('csr.writeRegister');
  const [ipcLog, setIpcLog] = useState<string[]>([
    '[00:00.012] [HOST-BRIDGE] Handshake OK: web-react19 <-> desktop-dioxus-wry (protocol v1.150.0)',
  ]);

  const sendEnvelope = () => {
    const env = {
      envelopeVersion: 1,
      host: hostTarget,
      topic: ipcTopic,
      payload: { bank: 'SERDES_448G_PAM6', addr: '0x40020100', value: '0x061801FF' },
    };
    setIpcLog((l) => [`[${new Date().toISOString().slice(11, 19)}] -> ${hostTarget} :: ${JSON.stringify(env)}`, ...l]);
  };

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'bridge-views',
      label: 'Dual-Host Bridge & Reviewer',
      badge: '3',
      items: [
        { id: 'ipc', label: 'Web <-> Rust Dioxus IPC Bus', icon: 'plug', badge: 'IPC' },
        { id: 'seams', label: 'GUI3-LAW-008 Fork Seam Audit', icon: 'git-merge', badge: '<5%' },
        { id: 'geometry', label: '35/48/320/280/22px Geometry', icon: 'symbol-ruler', badge: '6 Parts' },
      ],
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = treeGroups[0].items.map((it) => ({
    id: it.id,
    label: `Dual-Host View: ${it.label}`,
    detail: it.badge,
    icon: it.icon,
    onSelect: () => setActiveTab(it.id as 'ipc' | 'seams' | 'geometry'),
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-12"
      atlasTitle="Atlas-12 · @gui3/host-bridge, @gui3/workbench & @gui3/workbench-reviewer"
      atlasIcon="vm-connect"
      packageBadge="@gui3/host-bridge@0.13.0"
      commandCenterPlaceholder="@gui3/host-bridge — Simulate React Web <-> Rust Dioxus IPC envelopes, fork seams & geometry"
      activityItems={treeGroups[0].items.map((i) => ({ id: i.id, label: i.label, icon: i.icon, badge: i.badge }))}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'ipc' | 'seams' | 'geometry')}
      sidebarTitle="DUAL-HOST & SEAM VIEWS"
      treeFilterPlaceholder="Filter bridge & reviewer views..."
      treeGroups={treeGroups}
      selectedTreeItemId={activeTab}
      onSelectTreeItem={(id) => setActiveTab(id as 'ipc' | 'seams' | 'geometry')}
      editorTabs={treeGroups[0].items.map((i) => ({ id: i.id, label: i.label, icon: i.icon }))}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'ipc' | 'seams' | 'geometry')}
      breadcrumbs={['packages', 'gui3-host-bridge', activeTab]}
      renderTabContent={(tabId) => {
        if (tabId === 'seams') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>GUI3-LAW-008 Fork Seam Budget (`packages/gui3-workbench/fork/core-seams.json`)</div>
              <div style={{ fontSize: 12 }}>Max Allowed Core Patch Share: <strong>{(CORE_SEAMS.maxCoreShare * 100).toFixed(1)}%</strong> · Contribution Root: <code className="monaco-monospace">{CORE_SEAMS.contributionRoot}</code></div>
              <pre className="monaco-monospace" style={{ fontSize: 11.5, padding: 12, borderRadius: 6, background: 'var(--gui3-wb-sideBar-background)', overflow: 'auto' }}>
                {JSON.stringify(CORE_SEAMS, null, 2)}
              </pre>
            </div>
          );
        }
        if (tabId === 'geometry') {
          return (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--gui3-wb-surface-border)' }}>
                  <th style={{ padding: 6 }}>Workbench Part</th>
                  <th style={{ padding: 6 }}>Adopted UIC ID</th>
                  <th style={{ padding: 6 }}>Geometry Contract</th>
                  <th style={{ padding: 6 }}>Dual-Host Parity</th>
                </tr>
              </thead>
              <tbody>
                {GEOMETRY_SLOTS.map((g) => (
                  <tr key={g.part} style={{ borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                    <td style={{ padding: 6 }} className="monaco-monospace">{g.part}</td>
                    <td style={{ padding: 6 }} className="monaco-monospace">{g.uic}</td>
                    <td style={{ padding: 6, fontWeight: 600 }}>{g.contractPx}</td>
                    <td style={{ padding: 6 }}>{g.host}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Typed Dual-Host IPC Envelope Bus (React 19 Web ↔ Rust Dioxus Desktop)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <select
                aria-label="Target host adapter"
                value={hostTarget}
                onChange={(e) => setHostTarget(e.target.value as 'web-react19' | 'desktop-dioxus-wry')}
                style={{ height: 28, padding: '0 8px', borderRadius: 4, background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)', border: '1px solid var(--gui3-wb-surface-border)', fontSize: 12 }}
              >
                <option value="desktop-dioxus-wry">Rust Dioxus Desktop (WRY WebView)</option>
                <option value="web-react19">Browser Web Host (React 19 Worker)</option>
              </select>
              <select
                aria-label="IPC command topic"
                value={ipcTopic}
                onChange={(e) => setIpcTopic(e.target.value)}
                style={{ height: 28, padding: '0 8px', borderRadius: 4, background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)', border: '1px solid var(--gui3-wb-surface-border)', fontSize: 12 }}
              >
                <option value="csr.writeRegister">csr.writeRegister (32-bit RAL)</option>
                <option value="window.spawnAuxiliary">window.spawnAuxiliary (Ctrl+K O)</option>
                <option value="telemetry.streamLttb50k">telemetry.streamLttb50k (SharedArrayBuffer)</option>
              </select>
              <button type="button" onClick={sendEnvelope} style={{ height: 28, padding: '0 12px', borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}>
                Dispatch Typed Envelope
              </button>
            </div>
            <div className="monaco-monospace" style={{ padding: 10, borderRadius: 6, background: 'var(--gui3-wb-sideBar-background)', fontSize: 11.5, display: 'flex', flexDirection: 'column', gap: 5 }}>
              {ipcLog.map((line, i) => <div key={i}>{line}</div>)}
            </div>
          </div>
        );
      }}
      inspectorTitle="HOST BRIDGE INSPECTOR"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700 }}>29/29 Dual-Host N07 Shells</div>
          <div style={{ fontSize: 11.5 }}>Identical layout & keyboard semantics across React 19 Web and Rust Dioxus Desktop.</div>
          <button type="button" onClick={() => { copyTextSafe(JSON.stringify(CORE_SEAMS, null, 2)); notify('Copied core-seams.json'); }} style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}>
            Copy Fork Seams JSON
          </button>
        </div>
      )}
      law009Summary={['[GUI3-LAW-008] Core patch touches only 2 allowed seam files (<5% core share) + zero-POST Google Drive PATCH slots.']}
      bottomTabs={[{ id: 'ipc-count', label: 'BRIDGE TELEMETRY', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>Active Host: {hostTarget} · Dispatched Envelopes: {ipcLog.length}</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
