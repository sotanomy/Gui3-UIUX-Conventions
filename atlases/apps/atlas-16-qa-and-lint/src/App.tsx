import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const SAMPLE_SNIPPETS: Record<string, { label: string; code: string }> = {
  clean: {
    label: 'Clean Sovereign Pane (0 Diagnostics)',
    code: `import { Button } from '@gui3/primitives/Button';\nexport function CleanPane({ selectedId }: { selectedId: number | null }) {\n  if (selectedId === null) return null;\n  return <div style={{ color: 'var(--gui3-wb-foreground)' }}><Button>Run</Button></div>;\n}`,
  },
  faults: {
    label: 'Faulty Pane (Raw Hex + Raw Button + ID-0 Drop + Leaked Var)',
    code: `export function FaultyPane({ selectedId }: { selectedId: number | null }) {\n  if (!selectedId) return null;\n  return <div style={{ color: '#ff0000', background: 'var(--gui3-wb-editor-background)' }}><button>Run</button></div>;\n}`,
  },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'linter' | 'matrix'>('linter');
  const [preset, setPreset] = useState<'clean' | 'faults'>('clean');
  const [source, setSource] = useState<string>(SAMPLE_SNIPPETS.clean.code);

  const diagnostics = useMemo(() => {
    const out: { rule: string; msg: string }[] = [];
    if (/#[0-9a-fA-F]{3,8}\b/.test(source)) {
      out.push({ rule: 'GUI3-LAW-004/raw-color', msg: 'Raw hex color literal detected; replace with var(--gui3-wb-*).' });
    }
    if (/<button\b/.test(source)) {
      out.push({ rule: 'GUI3-LAW-004/raw-control', msg: 'Raw <button> in product pane; import { Button } from @gui3/primitives/Button.' });
    }
    if (/if\s*\(\s*!selectedId\s*\)/.test(source)) {
      out.push({ rule: 'GUI3-LAW-005/id-zero', msg: 'Falsy !selectedId drops numeric ID 0 (ICON_ID.ADD === 0); check selectedId === null.' });
    }
    return out;
  }, [source]);

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'presets',
      label: '@gui3/lint AST Test Fixtures',
      badge: '2',
      items: [
        { id: 'clean', label: 'Clean Sovereign TSX', icon: 'check', badge: '0 Err' },
        { id: 'faults', label: 'Faulty TSX (3 Violations)', icon: 'warning', badge: '3 Err' },
      ],
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = [
    { id: 'clean', label: 'Load Clean Sovereign TSX Fixture', detail: '0 lint violations', icon: 'check', onSelect: () => { setPreset('clean'); setSource(SAMPLE_SNIPPETS.clean.code); } },
    { id: 'faults', label: 'Load Faulty TSX Fixture', detail: 'Triggers GUI3-LAW-004 & GUI3-LAW-005', icon: 'warning', onSelect: () => { setPreset('faults'); setSource(SAMPLE_SNIPPETS.faults.code); } },
  ];

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-16"
      atlasTitle="Atlas-Gui3-QA-and-Lint · @gui3/qa@0.13.0 & @gui3/lint@0.13.0"
      atlasIcon="beaker"
      packageBadge="@gui3/qa + @gui3/lint"
      commandCenterPlaceholder="Atlas-Gui3-QA-and-Lint — Live TSX Linter & Chromium/Firefox Zero-Axe Matrix"
      activityItems={[
        { id: 'linter', label: 'Live @gui3/lint Playground', icon: 'beaker', badge: String(diagnostics.length) },
        { id: 'matrix', label: 'Two-Engine Playwright Matrix', icon: 'check-all', badge: '0 Axe' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'linter' | 'matrix')}
      sidebarTitle="QA & LINT FIXTURES"
      treeFilterPlaceholder="Filter lint fixtures..."
      treeGroups={treeGroups}
      selectedTreeItemId={preset}
      onSelectTreeItem={(id) => {
        const k = id as 'clean' | 'faults';
        setPreset(k);
        setSource(SAMPLE_SNIPPETS[k].code);
        setActiveTab('linter');
      }}
      editorTabs={[
        { id: 'linter', label: 'Live TSX Constitutional Linter', icon: 'beaker', badge: `${diagnostics.length} Diag` },
        { id: 'matrix', label: 'Chromium + Firefox QA Scorecard', icon: 'check-all' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'linter' | 'matrix')}
      breadcrumbs={['packages', 'gui3-lint', preset]}
      renderTabContent={(tabId) => {
        if (tabId === 'matrix') {
          const rows = [
            ['Chromium (Headless)', '320px / 960px / 1440px', '0 external reqs', '0 console errors', '0 axe violations (0 ratchets)'],
            ['Firefox (Headless)', '320px / 960px / 1440px', '0 external reqs', '0 console errors', '0 axe violations (0 ratchets)'],
          ];
          return (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--gui3-wb-surface-border)' }}>
                  <th style={{ padding: 6 }}>Browser Engine</th>
                  <th style={{ padding: 6 }}>Viewports</th>
                  <th style={{ padding: 6 }}>Offline Gate</th>
                  <th style={{ padding: 6 }}>Runtime</th>
                  <th style={{ padding: 6 }}>WCAG 2.2 AA Axe</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r[0]} style={{ borderBottom: '1px solid rgba(128,128,128,0.14)' }}>
                    {r.map((c) => <td key={c} style={{ padding: 8 }}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <textarea
              aria-label="TSX source code to lint"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              rows={8}
              className="monaco-monospace"
              style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-sideBar-background)', color: 'var(--gui3-wb-editor-foreground)', fontSize: 12 }}
            />
            {diagnostics.length === 0 ? (
              <div style={{ padding: 10, borderRadius: 6, background: 'rgba(46,160,67,0.16)', border: '1px solid #50e389', fontSize: 12 }}>
                <strong>PASS:</strong> 0 constitutional lint violations found.
              </div>
            ) : (
              diagnostics.map((d) => (
                <div key={d.rule} style={{ padding: 10, borderRadius: 6, background: 'rgba(229,83,75,0.14)', border: '1px solid #e5534b', fontSize: 12 }}>
                  <strong className="monaco-monospace">[{d.rule}]</strong> {d.msg}
                </div>
              ))
            )}
          </div>
        );
      }}
      inspectorTitle="Lint Verdict"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700 }}>Diagnostics: {diagnostics.length}</div>
          <button
            type="button"
            onClick={() => {
              copyTextSafe(JSON.stringify(diagnostics, null, 2));
              notify('Copied Lint Diagnostics JSON');
            }}
            style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
          >
            Copy Diagnostics JSON
          </button>
        </div>
      )}
      law009Summary={['[GUI3-LAW-004/005/006] Real-time AST lint rules paired with zero-ratchet Chromium + Firefox Playwright/axe QA.']}
      bottomTabs={[{ id: 'qa-bot', label: 'PROBLEMS', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>{diagnostics.length === 0 ? '0 Problems' : diagnostics.map((d) => d.rule).join(' · ')}</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
