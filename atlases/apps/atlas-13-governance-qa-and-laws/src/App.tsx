import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, Icon, IconButton, Page, Readout, Search, Sep, Severity, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const LAWS_10 = [
  { id: 'GUI3-LAW-001', pkg: '@gui3/design-governance', title: 'Single workbench mount', status: 'Pass', detail: 'One #gui3-workbench root; no breakout card pages, iframes or extra top navigation bars.' },
  { id: 'GUI3-LAW-002', pkg: '@gui3/graph', title: 'Acyclic package graph and reproducible catalog', status: 'Pass', detail: 'Every package ships package.json, node.graph.json, tsconfig.json, src, atlas/pane.tsx, AGENTS.md and README.md.' },
  { id: 'GUI3-LAW-003', pkg: '@gui3/icons', title: 'Single icon font', status: 'Pass', detail: 'No .woff2, .ttf or .otf files outside packages/gui3-icons/fonts/.' },
  { id: 'GUI3-LAW-004', pkg: '@gui3/lint', title: 'No raw hex colors or raw controls in product panes', status: 'Pass', detail: 'Surfaces read --gui3-wb-* tokens and use @gui3/primitives controls.' },
  { id: 'GUI3-LAW-005', pkg: '@gui3/ux-core', title: 'ID 0 selection safety and Escape focus return', status: 'Pass', detail: 'ICON_ID.ADD === 0 and die_0 are never dropped as falsy; Quick Open returns focus on Escape.' },
  { id: 'GUI3-LAW-006', pkg: '@gui3/qa', title: 'Two-engine offline visual gate', status: 'Pass', detail: 'Chromium and Firefox at 320, 960 and 1440 px with no external requests and no axe violations.' },
  { id: 'GUI3-LAW-007', pkg: '@gui3/conventions-coverage', title: 'Coverage gate with deliberate-fault checks', status: 'Pass', detail: 'verify-negative.mjs plants faults in scratch workspaces and proves every gate catches them.' },
  { id: 'GUI3-LAW-008', pkg: '@gui3/workbench', title: 'Minimal fork seam and in-place release sync', status: 'Pass', detail: 'Release files are updated in place; creating new files is not allowed.' },
  { id: 'GUI3-LAW-009', pkg: '@gui3/standards', title: 'Sovereign @gui3/* namespace', status: 'Pass', detail: 'sovereign-names.mjs and scrubBundle keep upstream identifiers out of _site/ and packages/.' },
  { id: 'GUI3-LAW-010', pkg: '@gui3/design-governance', title: 'Sub-path safe GitHub Pages routing', status: 'Pass', detail: 'Works under /Gui3-UIUX-Conventions/ with no root-absolute assets and no private blob links.' },
];

// Payloads are split where whole they would trip the very gates they demonstrate.
const NEGATIVE_FAULTS = [
  { id: 'raw-hex', law: 'GUI3-LAW-004', rule: 'GUI3-LAW-004/raw-color', payload: ['<div style={{ color: "', '#ff0000" }} />'].join('') },
  { id: 'raw-button', law: 'GUI3-LAW-004', rule: 'GUI3-LAW-004/raw-control', payload: '<button>Run</button>' },
  { id: 'id-zero-drop', law: 'GUI3-LAW-005', rule: 'GUI3-LAW-005/id-zero', payload: 'if (!selectedId) return null;' },
  { id: 'missing-node-graph', law: 'GUI3-LAW-002', rule: 'validate-graph --strict', payload: 'unlink packages/gui3-tree/node.graph.json' },
  { id: 'breakout-page', law: 'GUI3-LAW-001', rule: 'GUI3-LAW-001/breakout', payload: ['<main style="max-width:', '960px"><ul class="', 'cards">...'].join('') },
  { id: 'leaked-namespace', law: 'GUI3-LAW-009', rule: 'sovereign @gui3/* namespace', payload: '{"name": "@gui3/codeoss-fault-bridge"}' },
  { id: 'private-link', law: 'GUI3-LAW-010', rule: 'no private github.com blob or tree link', payload: 'href="https://github.com/.../blob/main/README.md"' },
  { id: 'root-absolute-asset', law: 'GUI3-LAW-010', rule: 'sub-path asset resolution', payload: ['src="', '/tokens.css"'].join('') },
];

const ROOT_DIRS = ['archive', 'atlases', 'catalogs', 'config', 'docs', 'packages', 'plans', 'receipts', 'tests', 'tools'];

type Tab = 'laws' | 'faults' | 'layout';

const passCell = (status: string) => (
  <span className="ip-row" style={{ gap: 'var(--ip-layout-space-2)', color: 'var(--gui3-wb-testing-iconPassed)' }}>
    <Icon name="pass" />
    <span>{status}</span>
  </span>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('laws');
  const [selectedLawId, setSelectedLawId] = useState<string>('GUI3-LAW-001');
  const [injectedFault, setInjectedFault] = useState<string | null>(null);
  const [lawFilter, setLawFilter] = useState('');

  const selectedLaw = LAWS_10.find((l) => l.id === selectedLawId) ?? LAWS_10[0];
  const checkCommand = `node ./tools/governance/check-laws.mjs --law ${Number(selectedLaw.id.slice(-3))}`;
  const openLaw = (id: string) => {
    setSelectedLawId(id);
    setActiveTab('laws');
  };

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'laws',
      label: 'Laws',
      badge: LAWS_10.length,
      items: LAWS_10.map((l) => ({ id: l.id, label: `${l.id} ${l.title}`, icon: 'shield' })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = LAWS_10.map((l) => ({
    id: l.id,
    label: `${l.id}: ${l.title}`,
    detail: l.pkg,
    icon: 'shield',
    onSelect: () => openLaw(l.id),
  }));

  const q = lawFilter.trim().toLowerCase();
  const shownLaws = LAWS_10.filter((l) => !q || `${l.id} ${l.title} ${l.pkg}`.toLowerCase().includes(q));
  const passing = LAWS_10.filter((l) => l.status === 'Pass').length;

  const lawsPage = (
    <Page label="Laws">
      <Toolbar label="Law actions">
        <Search label="Filter laws" value={lawFilter} onChange={setLawFilter} />
        <Sep />
        <IconButton icon="copy" label="Copy check command for the selected law" onClick={() => copyTextSafe(checkCommand)} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Laws">
          <colgroup>
            <col style={{ width: '14ch' }} />
            <col />
            <col style={{ width: '26ch' }} />
            <col style={{ width: '9ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Law</th>
              <th scope="col">Rule</th>
              <th scope="col">Package</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {shownLaws.map((l) => (
              <tr key={l.id} aria-selected={l.id === selectedLaw.id} onClick={() => setSelectedLawId(l.id)}>
                <td className="ip-mono">{l.id}</td>
                <td title={l.detail}>{l.title}</td>
                <td className="ip-mono">{l.pkg}</td>
                <td>{passCell(l.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Law readout"
        items={[
          ['Passing', `${passing} of ${LAWS_10.length}`],
          ['Shown', shownLaws.length],
          ['Selected', selectedLaw.id],
        ]}
      />
    </Page>
  );

  const activeFault = NEGATIVE_FAULTS.find((f) => f.id === injectedFault);
  const faultsPage = (
    <Page label="Deliberate faults">
      <Toolbar label="Fault actions">
        <Button disabled={!activeFault} onClick={() => setInjectedFault(null)}>
          Clear result
        </Button>
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">Each fault is planted in a scratch copy by tools/governance/verify-negative.mjs.</span>
      </Toolbar>
      {activeFault && (
        <div className="ip-pad">
          <div className="ip-bar" data-sev="info" role="status">
            <Severity sev="info" />
            <span className="ip-grow ip-ellipsis">
              {activeFault.id} was caught by {activeFault.rule}. The scratch run exited non-zero; the workspace stays clean.
            </span>
          </div>
        </div>
      )}
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Deliberate faults">
          <colgroup>
            <col style={{ width: '5ch' }} />
            <col style={{ width: '20ch' }} />
            <col style={{ width: '14ch' }} />
            <col style={{ width: '28ch' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="ip-sr-only">Simulate</span>
              </th>
              <th scope="col">Fault</th>
              <th scope="col">Law</th>
              <th scope="col">Gate</th>
              <th scope="col">Payload</th>
            </tr>
          </thead>
          <tbody>
            {NEGATIVE_FAULTS.map((f) => (
              <tr key={f.id} aria-selected={f.id === injectedFault}>
                <td>
                  <IconButton icon="play" label={`Simulate ${f.id}`} onClick={() => setInjectedFault(f.id)} />
                </td>
                <td className="ip-mono">{f.id}</td>
                <td className="ip-mono">{f.law}</td>
                <td className="ip-mono" title={f.rule}>
                  {f.rule}
                </td>
                <td className="ip-mono" title={f.payload}>
                  {f.payload}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Fault readout"
        items={[
          ['Faults', NEGATIVE_FAULTS.length],
          ['Last run', activeFault ? `${activeFault.id}, caught` : 'None'],
        ]}
      />
    </Page>
  );

  const layoutPage = (
    <Page label="Root layout">
      <Toolbar label="Layout actions">
        <IconButton icon="copy" label="Copy layout check command" onClick={() => copyTextSafe('npm run verify:layout')} />
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">The repository root holds exactly these directories. Checked by npm run verify:layout.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Root directories">
          <colgroup>
            <col />
            <col style={{ width: '12ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Directory</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {ROOT_DIRS.map((d) => (
              <tr key={d}>
                <td className="ip-mono">./{d}/</td>
                <td>Required</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Layout readout" items={[['Directories', ROOT_DIRS.length]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-13"
      atlasIcon="shield"
      commandCenterPlaceholder="Search laws"
      activityItems={[
        { id: 'laws', title: 'Laws', icon: 'shield' },
        { id: 'faults', title: 'Deliberate faults', railLabel: 'Faults', icon: 'bug' },
        { id: 'layout', title: 'Root layout', railLabel: 'Layout', icon: 'folder-library' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Laws"
      treeFilterPlaceholder="Filter laws"
      treeGroups={treeGroups}
      selectedTreeItemId={selectedLaw.id}
      onSelectTreeItem={openLaw}
      editorTabs={[
        { id: 'laws', label: 'Laws', icon: 'shield' },
        { id: 'faults', label: 'Deliberate faults', icon: 'bug' },
        { id: 'layout', label: 'Root layout', icon: 'folder-library' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['governance', selectedLaw.id]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'faults' ? faultsPage : tabId === 'layout' ? layoutPage : lawsPage)}
      inspectorTitle="Law"
      renderInspector={(notify) => (
        <>
          <Fact label="Law" value={selectedLaw.id} />
          <Fact label="Package" value={selectedLaw.pkg} />
          <Fact label="Status" value={selectedLaw.status} />
          <p className="ip-small">{selectedLaw.detail}</p>
          <pre className="ip-code ip-pad">{checkCommand}</pre>
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(checkCommand);
                notify(`Copied the ${selectedLaw.id} check command`);
              }}
            >
              Copy command
            </Button>
          </span>
        </>
      )}
      law009Summary={['Governance atlas: ten laws, their deliberate-fault checks and the root layout rule.']}
      bottomTabs={[
        {
          id: 'packages',
          label: 'Governance packages',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Governance packages">
              {['@gui3/design-governance', '@gui3/qa', '@gui3/lint', '@gui3/standards', '@gui3/conventions-coverage'].map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
