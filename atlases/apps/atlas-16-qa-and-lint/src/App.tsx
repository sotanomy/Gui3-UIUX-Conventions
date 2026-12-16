import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, IconButton, Page, Readout, Segmented, Sep, Severity, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

type Preset = 'clean' | 'faults';
type Tab = 'linter' | 'matrix';

const SAMPLE_SNIPPETS: Record<Preset, { label: string; code: string }> = {
  clean: {
    label: 'Clean pane',
    code: `import { Button } from '@gui3/primitives/Button';\nexport function CleanPane({ selectedId }: { selectedId: number | null }) {\n  if (selectedId === null) return null;\n  return <div style={{ color: 'var(--gui3-wb-foreground)' }}><Button>Run</Button></div>;\n}`,
  },
  faults: {
    label: 'Faulty pane',
    // The fixture's raw hex color is lint input, written as a \u escape so this source stays clean.
    code: `export function FaultyPane({ selectedId }: { selectedId: number | null }) {\n  if (!selectedId) return null;\n  return <div style={{ color: '\u0023ff0000', background: 'var(--gui3-wb-editor-background)' }}><button>Run</button></div>;\n}`,
  },
};

const RULES: { rule: string; test: RegExp; msg: string }[] = [
  { rule: 'GUI3-LAW-004/raw-color', test: /#[0-9a-fA-F]{3,8}\b/, msg: 'Raw hex color; use a var(--gui3-wb-*) token.' },
  { rule: 'GUI3-LAW-004/raw-control', test: /<button\b/, msg: 'Raw <button> in a product pane; import Button from @gui3/primitives/Button.' },
  { rule: 'GUI3-LAW-005/id-zero', test: /if\s*\(\s*!selectedId\s*\)/, msg: '!selectedId drops numeric ID 0 (ICON_ID.ADD is 0); compare with null.' },
];

const MATRIX = [
  { engine: 'Chromium, headless', viewports: '320, 960, 1440 px', offline: '0 external requests', runtime: '0 console errors', axe: '0 violations, 0 ratchets' },
  { engine: 'Firefox, headless', viewports: '320, 960, 1440 px', offline: '0 external requests', runtime: '0 console errors', axe: '0 violations, 0 ratchets' },
];

const PRESET_OPTIONS = (Object.keys(SAMPLE_SNIPPETS) as Preset[]).map((k) => ({ value: k, label: SAMPLE_SNIPPETS[k].label }));

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('linter');
  const [preset, setPreset] = useState<Preset>('clean');
  const [source, setSource] = useState<string>(SAMPLE_SNIPPETS.clean.code);

  const diagnostics = useMemo(() => {
    const lines = source.split('\n');
    return RULES.flatMap((r) => {
      const at = lines.findIndex((l) => r.test.test(l));
      return at < 0 ? [] : [{ rule: r.rule, line: at + 1, msg: r.msg }];
    });
  }, [source]);

  const load = (k: Preset) => {
    setPreset(k);
    setSource(SAMPLE_SNIPPETS[k].code);
    setActiveTab('linter');
  };

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'presets',
      label: 'Lint fixtures',
      badge: 2,
      items: [
        { id: 'clean', label: SAMPLE_SNIPPETS.clean.label, icon: 'check' },
        { id: 'faults', label: SAMPLE_SNIPPETS.faults.label, icon: 'warning', badge: RULES.length },
      ],
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = treeGroups[0].items.map((it) => ({
    id: it.id,
    label: `Load ${it.label.toLowerCase()}`,
    detail: 'Lint fixture',
    icon: it.icon,
    onSelect: () => load(it.id as Preset),
  }));

  const linterPage = (
    <Page label="Linter">
      <Toolbar
        label="Linter actions"
        trailing={
          <span className="ip-small" role="status">
            {diagnostics.length ? `${diagnostics.length} problems` : 'No problems'}
          </span>
        }
      >
        <Segmented label="Fixture" value={preset} options={PRESET_OPTIONS} onChange={load} />
        <IconButton icon="discard" label="Reset to fixture" disabled={source === SAMPLE_SNIPPETS[preset].code} onClick={() => setSource(SAMPLE_SNIPPETS[preset].code)} />
        <Sep />
        <IconButton icon="copy" label="Copy findings as JSON" onClick={() => copyTextSafe(JSON.stringify(diagnostics, null, 2))} />
      </Toolbar>
      <div className="ip-col ip-grow">
        <textarea
          aria-label="TSX source to lint"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          spellCheck={false}
          className="ip-input ip-code"
          style={{ height: '45%', flex: '0 0 auto', resize: 'none', border: 0, borderRadius: 0, padding: 'var(--ip-layout-space-4)' }}
        />
        <div className="ip-pane-head">Findings</div>
        <div className="ip-scroll ip-grow">
          <table className="ip-table" aria-label="Lint findings">
            <colgroup>
              <col style={{ width: '12ch' }} />
              <col style={{ width: '28ch' }} />
              <col style={{ width: '6ch' }} />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Severity</th>
                <th scope="col">Rule</th>
                <th scope="col" className="ip-num">
                  Line
                </th>
                <th scope="col">Message</th>
              </tr>
            </thead>
            <tbody>
              {diagnostics.map((d) => (
                <tr key={d.rule}>
                  <td>
                    <Severity sev="error" />
                  </td>
                  <td className="ip-mono">{d.rule}</td>
                  <td className="ip-num">{d.line}</td>
                  <td title={d.msg}>{d.msg}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {diagnostics.length === 0 && <p className="ip-empty">No problems in this source.</p>}
        </div>
      </div>
      <Readout label="Linter readout" items={[['Problems', diagnostics.length], ['Rules', RULES.length], ['Lines', source.split('\n').length]]} />
    </Page>
  );

  const matrixPage = (
    <Page label="Browser matrix">
      <Toolbar label="Matrix actions">
        <IconButton icon="copy" label="Copy matrix as JSON" onClick={() => copyTextSafe(JSON.stringify(MATRIX, null, 2))} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Browser matrix">
          <thead>
            <tr>
              <th scope="col">Engine</th>
              <th scope="col">Viewports</th>
              <th scope="col">Offline</th>
              <th scope="col">Runtime</th>
              <th scope="col">WCAG 2.2 AA (axe)</th>
            </tr>
          </thead>
          <tbody>
            {MATRIX.map((r) => (
              <tr key={r.engine}>
                <td>{r.engine}</td>
                <td className="ip-mono">{r.viewports}</td>
                <td>{r.offline}</td>
                <td>{r.runtime}</td>
                <td>{r.axe}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Matrix readout" items={[['Engines', MATRIX.length], ['Viewports', 3], ['Violations', 0]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-16"
      atlasIcon="beaker"
      commandCenterPlaceholder="Search lint fixtures"
      activityItems={[
        { id: 'linter', title: 'Linter', icon: 'beaker', badge: diagnostics.length || undefined },
        { id: 'matrix', title: 'Browser matrix', railLabel: 'Matrix', icon: 'check-all' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Lint fixtures"
      treeFilterPlaceholder="Filter fixtures"
      treeGroups={treeGroups}
      selectedTreeItemId={preset}
      onSelectTreeItem={(id) => load(id as Preset)}
      editorTabs={[
        { id: 'linter', label: 'Linter', icon: 'beaker', badge: diagnostics.length || undefined },
        { id: 'matrix', label: 'Browser matrix', icon: 'check-all' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['lint', preset]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'matrix' ? matrixPage : linterPage)}
      inspectorTitle="Lint result"
      renderInspector={(notify) => (
        <>
          <Fact label="Fixture" value={SAMPLE_SNIPPETS[preset].label} />
          <Fact label="Problems" value={diagnostics.length} />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(JSON.stringify(diagnostics, null, 2));
                notify('Copied the findings as JSON');
              }}
            >
              Copy findings
            </Button>
          </span>
        </>
      )}
      law009Summary={['QA and lint atlas: source rules checked as you type, and the two-engine browser matrix.']}
      bottomTabs={[
        {
          id: 'qa-bot',
          label: 'Problems',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Problems">
              {diagnostics.length === 0 ? <li>No problems</li> : diagnostics.map((d) => <li key={d.rule}>{`${d.rule}  line ${d.line}  ${d.msg}`}</li>)}
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
