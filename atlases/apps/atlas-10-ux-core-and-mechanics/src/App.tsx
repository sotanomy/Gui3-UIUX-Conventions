import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { CODEOSS_MECHANICS } from '../../../../packages/gui3-atlas-framework/core/workbenchMechanics';
import { Button, Fact, Field, IconButton, Page, Readout, Search, Section, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const UX_LABS = [
  { id: 'mechanics', label: 'Mechanics', railLabel: 'Timing', icon: 'wrench', detail: 'Pinned workbench thresholds and timings' },
  { id: 'ime229', label: 'IME composition guard', railLabel: 'IME', icon: 'keyboard', detail: 'Enter is ignored while an IME is composing' },
  { id: 'roving', label: 'Roving tabindex', railLabel: 'Roving', icon: 'arrow-both', detail: 'One Tab stop, arrow keys move inside' },
  { id: 'transit', label: 'Submenu safe triangle', railLabel: 'Menus', icon: 'compass', detail: 'Diagonal pointer motion keeps a submenu open' },
] as const;

type LabId = (typeof UX_LABS)[number]['id'];

const TOOLBAR_ITEMS = ['Run DRC', 'Synthesize', 'Place and route', 'STA timing', 'Export GDSII'];

// The safe triangle runs from the parent item's edge to the submenu's two near corners (SVG user units).
const TRIANGLE: [number, number][] = [
  [156, 90],
  [250, 24],
  [250, 176],
];
function insideTriangle(x: number, y: number): boolean {
  const [[ax, ay], [bx, by], [cx, cy]] = TRIANGLE;
  const s = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) => (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
  const d1 = s(x, y, ax, ay, bx, by);
  const d2 = s(x, y, bx, by, cx, cy);
  const d3 = s(x, y, cx, cy, ax, ay);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

export default function App() {
  const [activeLab, setActiveLab] = useState<LabId>('mechanics');
  const [mechFilter, setMechFilter] = useState('');
  const [imeVal, setImeVal] = useState('kiểm tra thanh ghi 0x4002');
  const [imeComposing, setImeComposing] = useState(false);
  const [blocked, setBlocked] = useState(0);
  const [commits, setCommits] = useState<string[]>(['kiểm tra thanh ghi 0x4002']);
  const [rovingIdx, setRovingIdx] = useState(0);
  const [cursorPt, setCursorPt] = useState<{ x: number; y: number }>({ x: 120, y: 95 });

  const select = (id: string) => setActiveLab(id as LabId);
  const lab = UX_LABS.find((l) => l.id === activeLab) ?? UX_LABS[0];

  const allMech = Object.entries(CODEOSS_MECHANICS) as [string, unknown][];
  const q = mechFilter.trim().toLowerCase();
  const mechEntries = allMech.filter(([k, v]) => !q || k.toLowerCase().includes(q) || JSON.stringify(v).toLowerCase().includes(q));
  const inSafe = insideTriangle(cursorPt.x, cursorPt.y);

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'labs',
      label: 'Labs',
      badge: UX_LABS.length,
      items: UX_LABS.map((l) => ({ id: l.id, label: l.label, icon: l.icon })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = UX_LABS.map((l) => ({
    id: l.id,
    label: l.label,
    detail: l.detail,
    icon: l.icon,
    onSelect: () => select(l.id),
  }));

  const mechanicsPage = (
    <Page label="Mechanics">
      <Toolbar label="Mechanics actions">
        <Search label="Filter mechanics" value={mechFilter} onChange={setMechFilter} width="32ch" />
        <Sep />
        <IconButton icon="copy" label="Copy mechanics as JSON" onClick={() => copyTextSafe(JSON.stringify(CODEOSS_MECHANICS, null, 2))} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Workbench mechanics">
          <colgroup>
            <col />
            <col style={{ width: '40%' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Mechanic</th>
              <th scope="col" className="ip-num">
                Value
              </th>
            </tr>
          </thead>
          <tbody>
            {mechEntries.map(([k, v]) => (
              <tr key={k}>
                <td className="ip-mono" title={k}>
                  {k}
                </td>
                <td className="ip-mono ip-num" title={JSON.stringify(v)}>
                  {JSON.stringify(v)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {mechEntries.length === 0 && (
          <div className="ip-empty">
            <p>No mechanic matches “{mechFilter}”.</p>
            <Button onClick={() => setMechFilter('')}>Clear filter</Button>
          </div>
        )}
      </div>
      <Readout
        label="Mechanics readout"
        items={[
          ['Shown', mechEntries.length],
          ['Total', allMech.length],
        ]}
      />
    </Page>
  );

  const imePage = (
    <Page label="IME composition guard">
      <Toolbar
        label="IME actions"
        trailing={
          <span className="ip-small" role="status">
            {imeComposing ? 'Composing' : 'Idle'}
          </span>
        }
      >
        <Button disabled={!commits.length} onClick={() => setCommits([])}>
          Clear commits
        </Button>
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">Enter commits the command unless isComposing is true or keyCode is 229.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <div className="ip-form">
          <Section title="Input">
            <Field label="Simulate composition">
              {(id) => <input id={id} type="checkbox" className="ip-check" checked={imeComposing} onChange={(e) => setImeComposing(e.target.checked)} />}
            </Field>
            <Field label="Command" hint="Press Enter to commit.">
              {(id) => (
                <input
                  id={id}
                  className="ip-input ip-w-fill"
                  value={imeVal}
                  onChange={(e) => setImeVal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter') return;
                    if (imeComposing || e.nativeEvent.isComposing || e.keyCode === 229) {
                      setBlocked((n) => n + 1);
                      return;
                    }
                    if (imeVal.trim()) setCommits((c) => [imeVal.trim(), ...c]);
                  }}
                />
              )}
            </Field>
          </Section>
          <Section title={`Committed (${commits.length})`}>
            {commits.length ? (
              <ol className="ip-list" aria-label="Committed strings">
                {commits.map((c, i) => (
                  <li key={i}>
                    <span className="ip-num ip-muted">{commits.length - i}</span>
                    <span className="ip-ellipsis">{c}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <span className="ip-small ip-muted">Nothing committed yet.</span>
            )}
          </Section>
        </div>
      </div>
      <Readout
        label="IME readout"
        items={[
          ['Committed', commits.length],
          ['Blocked Enter', blocked],
        ]}
      />
    </Page>
  );

  const rovingPage = (
    <Page label="Roving tabindex">
      <Toolbar label="Roving actions">
        <span className="ip-small ip-muted ip-ellipsis">Tab into the flow toolbar below, then use the arrow keys, Home and End.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <div className="ip-pad">
          <div role="toolbar" aria-label="Flow actions" className="ip-row">
            {TOOLBAR_ITEMS.map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                className="ip-btn"
                tabIndex={idx === rovingIdx ? 0 : -1}
                onFocus={() => setRovingIdx(idx)}
                onKeyDown={(e) => {
                  const n = TOOLBAR_ITEMS.length;
                  const next =
                    e.key === 'ArrowRight' ? (idx + 1) % n : e.key === 'ArrowLeft' ? (idx - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
                  if (next < 0) return;
                  e.preventDefault();
                  setRovingIdx(next);
                  (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <table className="ip-table" aria-label="Tab stops">
          <colgroup>
            <col />
            <col style={{ width: '12ch' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Button</th>
              <th scope="col" className="ip-num">
                tabIndex
              </th>
            </tr>
          </thead>
          <tbody>
            {TOOLBAR_ITEMS.map((lbl, idx) => (
              <tr key={lbl} aria-selected={idx === rovingIdx}>
                <td>{lbl}</td>
                <td className="ip-mono ip-num">{idx === rovingIdx ? 0 : -1}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout
        label="Roving readout"
        items={[
          ['Tab stop', TOOLBAR_ITEMS[rovingIdx]],
          ['Index', rovingIdx],
        ]}
      />
    </Page>
  );

  const transitPage = (
    <Page label="Submenu safe triangle">
      <Toolbar label="Safe triangle actions">
        <span className="ip-small ip-muted ip-ellipsis">Move the pointer from the parent item toward the submenu. Inside the triangle the submenu stays open.</span>
      </Toolbar>
      <div className="ip-canvas ip-grow ip-pad">
        <svg
          viewBox="0 0 420 200"
          role="img"
          aria-label="Parent menu item, safe triangle and submenu"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setCursorPt({ x: Math.round(((e.clientX - r.left) / r.width) * 420), y: Math.round(((e.clientY - r.top) / r.height) * 200) });
          }}
          style={{ width: '100%', maxWidth: '80ch', display: 'block' }}
        >
          <rect x="20" y="20" width="140" height="160" rx="3" fill="none" stroke="var(--ip-widget-border)" />
          <rect x="24" y="76" width="132" height="28" rx="3" fill="var(--gui3-wb-list-activeSelectionBackground)" />
          <text x="90" y="94" textAnchor="middle" fill="var(--gui3-wb-list-activeSelectionForeground)" className="ip-small">
            Parent item
          </text>
          <polygon
            points={TRIANGLE.map((p) => p.join(',')).join(' ')}
            fill="var(--gui3-wb-focusBorder)"
            fillOpacity={inSafe ? 0.3 : 0.12}
            stroke="var(--gui3-wb-focusBorder)"
            strokeDasharray="4 3"
          />
          <rect x="250" y="20" width="150" height="160" rx="3" fill="none" stroke="var(--gui3-wb-focusBorder)" />
          <text x="325" y="102" textAnchor="middle" fill="var(--gui3-wb-textLink-foreground)" className="ip-small">
            Submenu
          </text>
          <circle cx={cursorPt.x} cy={cursorPt.y} r="5" fill="var(--gui3-wb-charts-green)" />
        </svg>
      </div>
      <Readout
        label="Safe triangle readout"
        items={[
          ['Pointer', `${cursorPt.x}, ${cursorPt.y}`],
          ['In triangle', inSafe ? 'Yes' : 'No'],
        ]}
      />
    </Page>
  );

  const pages: Record<LabId, React.ReactNode> = { mechanics: mechanicsPage, ime229: imePage, roving: rovingPage, transit: transitPage };

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-10"
      atlasIcon="keyboard"
      commandCenterPlaceholder="Search UX core labs"
      activityItems={UX_LABS.map((l) => ({ id: l.id, title: l.label, railLabel: ('railLabel' in l ? l.railLabel : undefined), icon: l.icon }))}
      activeActivityId={activeLab}
      onSelectActivity={select}
      sidebarTitle="UX core labs"
      treeFilterPlaceholder="Filter labs"
      treeGroups={treeGroups}
      selectedTreeItemId={activeLab}
      onSelectTreeItem={select}
      editorTabs={UX_LABS.map((l) => ({ id: l.id, label: l.label, icon: l.icon }))}
      activeTabId={activeLab}
      onSelectTab={select}
      breadcrumbs={['ux-core', activeLab]}
      fillEditor
      renderTabContent={(tabId) => pages[tabId as LabId] ?? mechanicsPage}
      inspectorTitle="Lab"
      renderInspector={(notify) => (
        <>
          <Fact label="Lab" value={lab.label} />
          <p className="ip-small">{lab.detail}</p>
          <Fact label="Mechanics" value={allMech.length} />
          <Fact label="Roving index" value={rovingIdx} />
          <Fact label="IME commits" value={commits.length} />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(JSON.stringify(CODEOSS_MECHANICS, null, 2));
                notify('Copied the mechanics as JSON');
              }}
            >
              Copy mechanics JSON
            </Button>
          </span>
        </>
      )}
      law009Summary={['UX core atlas: Escape returns focus, ID 0 stays selectable, and Enter waits for IME composition.']}
      bottomTabs={[
        {
          id: 'counts',
          label: 'Counts',
          render: () => (
            <ul className="ip-list" aria-label="Counts">
              <li>
                Mechanics <span className="ip-mono ip-num">{allMech.length}</span>
              </li>
              <li>
                Roving index <span className="ip-mono ip-num">{rovingIdx}</span>
              </li>
              <li>
                Blocked Enter presses <span className="ip-mono ip-num">{blocked}</span>
              </li>
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
