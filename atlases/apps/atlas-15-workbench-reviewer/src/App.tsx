import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, Icon, IconButton, Page, Readout, Search, Toolbar, useRovingList } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const RULER_CHECKS = [
  { id: 'CHK-TTL-35', label: 'CHK-TTL-35', part: 'Title bar', selector: '#workbench.parts.titlebar', target: '35 px (Windows, Linux, web), 38 px (macOS)', measured: '35 px at y 0', verdict: 'Pass' },
  { id: 'CHK-ACT-48', label: 'CHK-ACT-48', part: 'Activity Bar', selector: '#workbench.parts.activitybar', target: '48 px classic, 44 px floating', measured: '48 px at x 0', verdict: 'Pass' },
  { id: 'CHK-SIDE-320', label: 'CHK-SIDE-320', part: 'Primary Side Bar', selector: '#workbench.parts.sidebar', target: '260 to 320 px, collapses below 170 px', measured: '260 px, resizable', verdict: 'Pass' },
  { id: 'CHK-TAB-35', label: 'CHK-TAB-35', part: 'Editor tabs', selector: 'MultiEditorTabsControl', target: '35 px high, 7 px connected shoulders', measured: '35 px, no reflow', verdict: 'Pass' },
  { id: 'CHK-AUX-280', label: 'CHK-AUX-280', part: 'Inspector', selector: '#workbench.parts.auxiliarybar', target: '280 to 300 px, right dock', measured: '300 px, resizable', verdict: 'Pass' },
  { id: 'CHK-STS-22', label: 'CHK-STS-22', part: 'Status Bar', selector: '#workbench.parts.statusbar', target: '22 px, flush at the bottom', measured: '22 px at bottom 0', verdict: 'Pass' },
];

const GUIDE_GROUPS = [
  { id: 'arch', title: 'Workbench architecture', count: 18, sample: 'One #gui3-workbench root with no top nav wrapper; 8 color themes under --gui3-wb-*.' },
  { id: 'a11y', title: 'WCAG 2.2 AA, two engines', count: 24, sample: '256 token contrast pairs across Light, Dark, HC Dark and HC Light in Chromium and Firefox.' },
  { id: 'silicon', title: 'Hardware and EDA conventions', count: 24, sample: '32-bit word-aligned CSR grids, 50,000-point LTTB downsampling and silicon icon fixtures.' },
];
const GUIDE_TOTAL = GUIDE_GROUPS.reduce((n, g) => n + g.count, 0);
const PASSED = RULER_CHECKS.filter((c) => c.verdict === 'Pass').length;

type Tab = 'ruler' | 'guides';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('ruler');
  const [filter, setFilter] = useState('');
  const shown = RULER_CHECKS.filter((c) => `${c.id} ${c.part} ${c.selector}`.toLowerCase().includes(filter.trim().toLowerCase()));
  const roving = useRovingList(shown, RULER_CHECKS[0].id);
  const selected = RULER_CHECKS.find((c) => c.id === roving.active) ?? RULER_CHECKS[0];
  const select = (id: string) => {
    setFilter('');
    roving.setActive(id);
    setActiveTab('ruler');
  };

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'geometry-6',
      label: 'Geometry checks',
      badge: `${PASSED}/${RULER_CHECKS.length}`,
      items: RULER_CHECKS.map((c) => ({ id: c.id, label: c.id, icon: 'symbol-ruler' })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = RULER_CHECKS.map((c) => ({
    id: c.id,
    label: `${c.id}: ${c.part}`,
    detail: c.measured,
    icon: 'symbol-ruler',
    onSelect: () => select(c.id),
  }));

  const rulerPage = (
    <Page label="Geometry checks">
      <Toolbar label="Check actions" trailing={<span className="ip-small" role="status">{`${PASSED} of ${RULER_CHECKS.length} pass`}</span>}>
        <Search label="Filter checks" value={filter} onChange={setFilter} />
        <IconButton icon="copy" label="Copy geometry receipt as JSON" onClick={() => copyTextSafe(JSON.stringify(RULER_CHECKS, null, 2))} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table
          className="ip-table"
          role="grid"
          aria-label="Geometry checks"
          tabIndex={0}
          aria-activedescendant={`chk-${roving.active}`}
          onKeyDown={(e) => roving.onKeyDown(e)}
        >
          <thead>
            <tr>
              <th scope="col">Check</th>
              <th scope="col">Part</th>
              <th scope="col">Contract</th>
              <th scope="col">Measured</th>
              <th scope="col">Verdict</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr
                key={c.id}
                id={`chk-${c.id}`}
                aria-selected={c.id === roving.active}
                className={c.id === roving.active ? 'ip-active' : undefined}
                onClick={() => roving.setActive(c.id)}
              >
                <td className="ip-mono">{c.id}</td>
                <td title={c.selector}>{c.part}</td>
                <td title={c.target}>{c.target}</td>
                <td className="ip-mono">{c.measured}</td>
                <td>
                  <span className="ip-row">
                    <Icon name={c.verdict === 'Pass' ? 'check' : 'error'} />
                    {c.verdict}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="ip-empty">No check matches the filter.</p>}
      </div>
      <Readout label="Check readout" items={[['Shown', shown.length], ['Passed', PASSED], ['Selected', selected.id]]} />
    </Page>
  );

  const guidesPage = (
    <Page label="Guides">
      <Toolbar label="Guide actions">
        <IconButton icon="copy" label="Copy guide groups as JSON" onClick={() => copyTextSafe(JSON.stringify(GUIDE_GROUPS, null, 2))} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Reviewer guides">
          <colgroup>
            <col style={{ width: '30ch' }} />
            <col style={{ width: '8ch' }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Group</th>
              <th scope="col" className="ip-num">
                Guides
              </th>
              <th scope="col">Example rule</th>
            </tr>
          </thead>
          <tbody>
            {GUIDE_GROUPS.map((g) => (
              <tr key={g.id}>
                <td>{g.title}</td>
                <td className="ip-num">{g.count}</td>
                <td title={g.sample}>{g.sample}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Guide readout" items={[['Groups', GUIDE_GROUPS.length], ['Guides', GUIDE_TOTAL]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-15"
      atlasIcon="checklist"
      commandCenterPlaceholder="Search geometry checks"
      activityItems={[
        { id: 'ruler', title: 'Geometry checks', railLabel: 'Geometry', icon: 'symbol-ruler' },
        { id: 'guides', title: 'Guides', icon: 'book' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Reviewer checks"
      treeFilterPlaceholder="Filter checks"
      treeGroups={treeGroups}
      selectedTreeItemId={selected.id}
      onSelectTreeItem={select}
      editorTabs={[
        { id: 'ruler', label: 'Geometry checks', icon: 'symbol-ruler' },
        { id: 'guides', label: 'Guides', icon: 'book', badge: GUIDE_TOTAL },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['workbench-reviewer', selected.id]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'guides' ? guidesPage : rulerPage)}
      inspectorTitle="Verdict"
      renderInspector={(notify) => (
        <>
          <Fact label="Check" value={selected.id} />
          <Fact label="Part" value={selected.part} />
          <Fact label="Selector" value={selected.selector} />
          <Fact label="Contract" value={selected.target} />
          <Fact label="Measured" value={selected.measured} />
          <Fact label="Verdict" value={selected.verdict} />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(JSON.stringify(RULER_CHECKS, null, 2));
                notify('Copied the geometry receipt');
              }}
            >
              Copy receipt
            </Button>
          </span>
        </>
      )}
      law009Summary={['Reviewer atlas: each workbench part is measured against its geometry contract.']}
      bottomTabs={[
        {
          id: 'rev-sum',
          label: 'Totals',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Totals">
              <li>{`Geometry checks passed: ${PASSED} of ${RULER_CHECKS.length}`}</li>
              <li>Contrast pairs: 256</li>
              <li>{`Guides: ${GUIDE_TOTAL}`}</li>
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
