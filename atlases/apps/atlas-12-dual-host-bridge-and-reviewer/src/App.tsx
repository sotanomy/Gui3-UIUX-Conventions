import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, IconButton, Page, Readout, Search, Section, Segmented, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const CORE_SEAMS = {"schema": "gui3/codeoss-seams/v1", "upstreamBaseline": "1.140.0", "upstream": "https://github.com/microsoft/vscode/tree/1.140.0", "contributionRoot": "src/vs/workbench/contrib/gui3/", "maxCoreShare": 0.05, "allowedCoreFiles": {"src/vs/workbench/workbench.common.main.ts": "one import of ./contrib/gui3/browser/gui3.contribution.js", "product.json": "nameShort, nameLong, applicationName and dataFolderName of the GUI3 build", "build/gulpfile.vscode.js": "adds the GUI3 contribution to the bundled entry points"}, "corePatch": [{"file": "src/vs/workbench/workbench.common.main.ts", "added": 2, "removed": 0}, {"file": "product.json", "added": 2, "removed": 2}]};

const GEOMETRY_SLOTS = [
  { part: 'workbench.parts.titlebar', uic: 'UIC-TTL-001', contract: '35 px (Compact), 38 px (Floating)' },
  { part: 'workbench.parts.activitybar', uic: 'UIC-NAV-001', contract: '48 px rail, 24 px glyphs' },
  { part: 'workbench.parts.sidebar', uic: 'UIC-SHL-010', contract: '320 px default, snaps closed below 170 px' },
  { part: 'workbench.parts.editor', uic: 'UIC-EDA-002', contract: '35 px tab strip, 7 px connected shoulders' },
  { part: 'workbench.parts.auxiliarybar', uic: 'UIC-SHL-012', contract: '280 to 300 px inspector' },
  { part: 'workbench.parts.statusbar', uic: 'UIC-STS-001', contract: '22 px bar, 14 px glyphs' },
];

type Host = 'desktop-dioxus-wry' | 'web-react19';
type Tab = 'ipc' | 'seams' | 'geometry';
interface Envelope {
  time: string;
  dir: 'out' | 'in';
  host: Host;
  topic: string;
  payload: string;
}

// One short word under each Activity Bar icon; it must fit the 56 px labeled tile.
const RAIL_LABEL: Record<string, string | undefined> = { ipc: 'Bridge', seams: 'Seams', geometry: 'Ruler' };

const HOSTS: readonly { value: Host; label: string }[] = [
  { value: 'desktop-dioxus-wry', label: 'Desktop' },
  { value: 'web-react19', label: 'Web' },
];
const TOPICS = ['csr.writeRegister', 'window.spawnAuxiliary', 'telemetry.streamLttb50k'];
const PAYLOADS: Record<string, object> = {
  'csr.writeRegister': { bank: 'SERDES_448G_PAM6', addr: '0x40020100', value: '0x061801FF' },
  'window.spawnAuxiliary': { view: 'gui3.inspector', placement: 'auxiliarybar' },
  'telemetry.streamLttb50k': { channel: 'pam6_eye', points: 50000, transport: 'SharedArrayBuffer' },
};
const patchLines = CORE_SEAMS.corePatch.reduce((n, p) => n + p.added + p.removed, 0);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('ipc');
  const [hostTarget, setHostTarget] = useState<Host>('desktop-dioxus-wry');
  const [ipcTopic, setIpcTopic] = useState(TOPICS[0]);
  const [geoFilter, setGeoFilter] = useState('');
  const [ipcLog, setIpcLog] = useState<Envelope[]>([
    { time: '00:00:00', dir: 'in', host: 'desktop-dioxus-wry', topic: 'bridge.handshake', payload: '{"peer":"web-react19","protocol":1}' },
  ]);

  const sendEnvelope = () => {
    const time = new Date().toISOString().slice(11, 19);
    const payload = JSON.stringify({ envelopeVersion: 1, payload: PAYLOADS[ipcTopic] });
    setIpcLog((l) => [
      { time, dir: 'in', host: hostTarget, topic: `${ipcTopic}.ack`, payload: '{"ok":true}' },
      { time, dir: 'out', host: hostTarget, topic: ipcTopic, payload },
      ...l,
    ]);
  };
  const sent = ipcLog.filter((e) => e.dir === 'out').length;

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'bridge-views',
      label: 'Views',
      badge: 3,
      items: [
        { id: 'ipc', label: 'Messages', icon: 'plug', badge: sent || undefined },
        { id: 'seams', label: 'Fork seams', icon: 'git-merge' },
        { id: 'geometry', label: 'Geometry', icon: 'symbol-ruler', badge: GEOMETRY_SLOTS.length },
      ],
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = treeGroups[0].items.map((it) => ({
    id: it.id,
    label: it.label,
    detail: 'View',
    icon: it.icon,
    onSelect: () => setActiveTab(it.id as Tab),
  }));

  const ipcPage = (
    <Page label="Messages">
      <Toolbar label="Message actions" trailing={<span className="ip-small ip-muted">Protocol 1</span>}>
        <Segmented label="Target host" value={hostTarget} options={HOSTS} onChange={setHostTarget} />
        <select className="ip-select ip-mono" aria-label="Topic" value={ipcTopic} onChange={(e) => setIpcTopic(e.target.value)}>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <Button primary onClick={sendEnvelope}>
          Send
        </Button>
        <Sep />
        <IconButton icon="copy" label="Copy message log as JSON" onClick={() => copyTextSafe(JSON.stringify(ipcLog, null, 2))} />
        <IconButton icon="clear-all" label="Clear log" disabled={ipcLog.length === 0} onClick={() => setIpcLog([])} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Message log">
          <colgroup>
            <col style={{ width: '10ch' }} />
            <col style={{ width: '6ch' }} />
            <col style={{ width: '22ch' }} />
            <col style={{ width: '28ch' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Dir</th>
              <th scope="col">Host</th>
              <th scope="col">Topic</th>
              <th scope="col">Payload</th>
            </tr>
          </thead>
          <tbody>
            {ipcLog.map((e, i) => (
              <tr key={ipcLog.length - i}>
                <td className="ip-mono">{e.time}</td>
                <td>{e.dir === 'out' ? 'Out' : 'In'}</td>
                <td className="ip-mono">{e.host}</td>
                <td className="ip-mono">{e.topic}</td>
                <td className="ip-mono" title={e.payload}>
                  {e.payload}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ipcLog.length === 0 && <p className="ip-empty">No messages. Send one from the toolbar.</p>}
      </div>
      <Readout label="Message readout" items={[['Host', hostTarget], ['Sent', sent], ['Log', ipcLog.length]]} />
    </Page>
  );

  const seamsPage = (
    <Page label="Fork seams">
      <Toolbar label="Seam actions">
        <IconButton icon="copy" label="Copy core-seams.json" onClick={() => copyTextSafe(JSON.stringify(CORE_SEAMS, null, 2))} />
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">packages/gui3-workbench/fork/core-seams.json</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <Section title="Budget">
          <Fact label="Upstream" value={CORE_SEAMS.upstreamBaseline} />
          <Fact label="Contribution root" value={CORE_SEAMS.contributionRoot} />
          <Fact label="Max core share" value={(CORE_SEAMS.maxCoreShare * 100).toFixed(1)} unit="%" />
          <Fact label="Patched lines" value={patchLines} />
        </Section>
        <Section title={`Allowed core files (${Object.keys(CORE_SEAMS.allowedCoreFiles).length})`}>
          <table className="ip-table" aria-label="Allowed core files">
            <thead>
              <tr>
                <th scope="col">File</th>
                <th scope="col">Allowed change</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(CORE_SEAMS.allowedCoreFiles).map(([file, why]) => (
                <tr key={file}>
                  <td className="ip-mono" title={file}>
                    {file}
                  </td>
                  <td title={why}>{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
        <Section title={`Core patch (${CORE_SEAMS.corePatch.length})`}>
          <table className="ip-table" aria-label="Core patch">
            <thead>
              <tr>
                <th scope="col">File</th>
                <th scope="col" className="ip-num">
                  Added
                </th>
                <th scope="col" className="ip-num">
                  Removed
                </th>
              </tr>
            </thead>
            <tbody>
              {CORE_SEAMS.corePatch.map((p) => (
                <tr key={p.file}>
                  <td className="ip-mono">{p.file}</td>
                  <td className="ip-num">{p.added}</td>
                  <td className="ip-num">{p.removed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      </div>
      <Readout
        label="Seam readout"
        items={[
          ['Allowed files', Object.keys(CORE_SEAMS.allowedCoreFiles).length],
          ['Patched files', CORE_SEAMS.corePatch.length],
          ['Lines', patchLines],
        ]}
      />
    </Page>
  );

  const shownSlots = GEOMETRY_SLOTS.filter((g) => `${g.part} ${g.uic}`.toLowerCase().includes(geoFilter.trim().toLowerCase()));
  const geometryPage = (
    <Page label="Geometry">
      <Toolbar label="Geometry actions">
        <Search label="Filter parts" value={geoFilter} onChange={setGeoFilter} />
        <IconButton icon="copy" label="Copy geometry as JSON" onClick={() => copyTextSafe(JSON.stringify(GEOMETRY_SLOTS, null, 2))} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Workbench part geometry">
          <thead>
            <tr>
              <th scope="col">Part</th>
              <th scope="col">UIC</th>
              <th scope="col">Contract</th>
              <th scope="col">Hosts</th>
            </tr>
          </thead>
          <tbody>
            {shownSlots.map((g) => (
              <tr key={g.part}>
                <td className="ip-mono">{g.part}</td>
                <td className="ip-mono">{g.uic}</td>
                <td title={g.contract}>{g.contract}</td>
                <td>Web and desktop</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shownSlots.length === 0 && <p className="ip-empty">No part matches the filter.</p>}
      </div>
      <Readout label="Geometry readout" items={[['Shown', shownSlots.length], ['Parts', GEOMETRY_SLOTS.length]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-12"
      atlasIcon="vm-connect"
      commandCenterPlaceholder="Search bridge views"
      activityItems={treeGroups[0].items.map((i) => ({ id: i.id, title: i.label, railLabel: RAIL_LABEL[i.id], icon: i.icon }))}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Bridge views"
      treeFilterPlaceholder="Filter views"
      treeGroups={treeGroups}
      selectedTreeItemId={activeTab}
      onSelectTreeItem={(id) => setActiveTab(id as Tab)}
      editorTabs={treeGroups[0].items.map((i) => ({ id: i.id, label: i.label, icon: i.icon }))}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['host-bridge', activeTab]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'seams' ? seamsPage : tabId === 'geometry' ? geometryPage : ipcPage)}
      inspectorTitle="Bridge"
      renderInspector={(notify) => (
        <>
          <Fact label="Host" value={hostTarget} />
          <Fact label="Topic" value={ipcTopic} />
          <Fact label="Sent" value={sent} />
          <Fact label="Core share" value={(CORE_SEAMS.maxCoreShare * 100).toFixed(1)} unit="% max" />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(JSON.stringify(CORE_SEAMS, null, 2));
                notify('Copied core-seams.json');
              }}
            >
              Copy seams JSON
            </Button>
          </span>
        </>
      )}
      law009Summary={['Host bridge atlas: typed messages between the web and desktop hosts, and the core files the fork may touch.']}
      bottomTabs={[
        {
          id: 'ipc-count',
          label: 'Bridge telemetry',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Bridge telemetry">
              <li>Host: {hostTarget}</li>
              <li>Sent: {sent}</li>
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
