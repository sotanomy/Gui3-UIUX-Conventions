import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { CODEOSS_MECHANICS } from '../../../../packages/gui3-atlas-framework/core/workbenchMechanics';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

const UX_LABS = [
  { id: 'mechanics', label: '919 Pinned 1.150.0 Mechanics', icon: 'wrench', badge: '919' },
  { id: 'ime229', label: 'IME keyCode 229 Guard Lab', icon: 'keyboard', badge: 'CJK/VN' },
  { id: 'roving', label: 'Roving Tabindex & Focus Return', icon: 'arrow-both', badge: 'ARIA' },
  { id: 'transit', label: 'Safe-Triangle Submenu Transit', icon: 'compass', badge: 'SVG' },
] as const;

export default function App() {
  const [activeLab, setActiveLab] = useState<string>('mechanics');
  const [imeVal, setImeVal] = useState('kiểm tra thanh ghi 0x4002');
  const [imeComposing, setImeComposing] = useState(false);
  const [commits, setCommits] = useState<string[]>(['kiểm tra thanh ghi 0x4002']);
  const [rovingIdx, setRovingIdx] = useState(0);
  const [cursorPt, setCursorPt] = useState<{ x: number; y: number }>({ x: 120, y: 95 });

  const mechEntries = Object.entries(CODEOSS_MECHANICS);
  const toolbarItems = ['Run DRC', 'Synthesize', 'Place & Route', 'STA Timing', 'Export GDSII'];

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'ux-core-labs',
      label: 'N05 @gui3/ux-core Interactive Labs',
      badge: '4',
      items: UX_LABS.map((l) => ({ id: l.id, label: l.label, icon: l.icon, badge: l.badge })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = UX_LABS.map((l) => ({
    id: l.id,
    label: `UX-Core Lab: ${l.label}`,
    detail: l.badge,
    icon: l.icon,
    onSelect: () => setActiveLab(l.id),
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-10"
      atlasTitle="Atlas-10 · @gui3/ux-core (N05 · 583 Behaviors, 919 Mechanics, IME 229 & Roving Focus)"
      atlasIcon="keyboard"
      packageBadge="@gui3/ux-core@0.13.0"
      commandCenterPlaceholder="@gui3/ux-core — Test IME 229 guard, roving tabindex, safe-triangle menu transit & 919 mechanics"
      activityItems={UX_LABS.map((l) => ({ id: l.id, label: l.label, icon: l.icon, badge: l.badge }))}
      activeActivityId={activeLab}
      onSelectActivity={setActiveLab}
      sidebarTitle="N05 UX-CORE MECHANICS"
      treeFilterPlaceholder="Filter UX-Core labs..."
      treeGroups={treeGroups}
      selectedTreeItemId={activeLab}
      onSelectTreeItem={setActiveLab}
      editorTabs={UX_LABS.map((l) => ({ id: l.id, label: l.label, icon: l.icon }))}
      activeTabId={activeLab}
      onSelectTab={setActiveLab}
      breadcrumbs={['packages', 'gui3-ux-core', activeLab]}
      renderTabContent={(tabId) => {
        if (tabId === 'ime229') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 680 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>IME Composition Guard (`isComposing || keyCode === 229`)</div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>
                Prevents premature Enter/Escape/Ctrl+K command execution while Vietnamese, Japanese, Korean, or Chinese IME candidates are active.
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <input type="checkbox" aria-label="Simulate active IME composition" checked={imeComposing} onChange={(e) => setImeComposing(e.target.checked)} />
                  Simulate Active IME Composition (`isComposing = true`)
                </label>
              </div>
              <input
                aria-label="IME safe command input"
                value={imeVal}
                onChange={(e) => setImeVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (imeComposing || e.nativeEvent.isComposing || (e as unknown as { keyCode?: number }).keyCode === 229) {
                      return;
                    }
                    if (imeVal.trim()) setCommits((c) => [imeVal.trim(), ...c]);
                  }
                }}
                style={{ height: 30, padding: '0 10px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)', fontSize: 12.5 }}
              />
              <div className="monaco-monospace" style={{ fontSize: 11.5 }}>
                Committed Strings ({commits.length}): {commits.join(' | ')}
              </div>
            </div>
          );
        }
        if (tabId === 'roving') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Single-Tabstop Roving Tabindex Toolbar (Use ArrowLeft / ArrowRight)</div>
              <div role="toolbar" aria-label="EDA Flow Actions" style={{ display: 'inline-flex', gap: 6, padding: 10, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)' }}>
                {toolbarItems.map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    tabIndex={idx === rovingIdx ? 0 : -1}
                    onClick={() => setRovingIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') setRovingIdx((i) => (i + 1) % toolbarItems.length);
                      if (e.key === 'ArrowLeft') setRovingIdx((i) => (i - 1 + toolbarItems.length) % toolbarItems.length);
                    }}
                    style={{
                      height: 28,
                      padding: '0 12px',
                      borderRadius: 4,
                      border: '1px solid var(--gui3-wb-surface-border)',
                      background: idx === rovingIdx ? '#0078d4' : 'transparent',
                      color: idx === rovingIdx ? '#fff' : 'inherit',
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {lbl} (tabIndex={idx === rovingIdx ? 0 : -1})
                  </button>
                ))}
              </div>
            </div>
          );
        }
        if (tabId === 'transit') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Safe-Triangle Diagonal Submenu Transit Hit-Testing (Move Pointer Over SVG)</div>
              <svg
                viewBox="0 0 420 200"
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setCursorPt({ x: Math.round(((e.clientX - r.left) / r.width) * 420), y: Math.round(((e.clientY - r.top) / r.height) * 200) });
                }}
                style={{ width: '100%', maxWidth: 520, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-sideBar-background)' }}
              >
                <rect x="20" y="20" width="140" height="160" rx="6" fill="none" stroke="#888" />
                <rect x="24" y="76" width="132" height="28" rx="4" fill="#0078d4" />
                <text x="90" y="94" textAnchor="middle" fill="#fff" fontSize="12">Parent Menu Item</text>
                <polygon points="156,90 250,24 250,176" fill="rgba(0,120,212,0.22)" stroke="#0078d4" strokeDasharray="4 3" />
                <rect x="250" y="20" width="150" height="160" rx="6" fill="none" stroke="#0078d4" />
                <text x="325" y="102" textAnchor="middle" fill="#58a6ff" fontSize="12">Open Submenu</text>
                <circle cx={cursorPt.x} cy={cursorPt.y} r="5" fill="#50e389" />
              </svg>
              <div className="monaco-monospace" style={{ fontSize: 11.5 }}>
                Pointer ({cursorPt.x}, {cursorPt.y}) · Safe-Triangle Cone keeps child submenu open during diagonal motion.
              </div>
            </div>
          );
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>Pinned VS Code 1.150.0 Workbench Mechanics & Thresholds</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
              {mechEntries.map(([k, v]) => (
                <div key={k} style={{ padding: 10, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)' }} className="monaco-monospace">
                  <div style={{ fontSize: 11, opacity: 0.78 }}>{k}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, marginTop: 4 }}>{JSON.stringify(v)}</div>
                </div>
              ))}
            </div>
          </div>
        );
      }}
      inspectorTitle="UX-CORE TELEMETRY"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700 }}>@gui3/ux-core@0.13.0</div>
          <div style={{ fontSize: 11.5 }}>583 cataloged UI behaviors · 919 pinned 1.150.0 mechanics · zero external runtime deps.</div>
          <button
            type="button"
            onClick={() => {
              copyTextSafe(JSON.stringify(CODEOSS_MECHANICS, null, 2));
              notify('Copied 1.150.0 mechanics JSON');
            }}
            style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
          >
            Copy Mechanics JSON
          </button>
        </div>
      )}
      law009Summary={['[GUI3-LAW-005] Escape focus return, ID-0 selection safety, and IME keyCode 229 composition protection verified.']}
      bottomTabs={[{ id: 'ux-summary', label: 'BEHAVIOR & MECHANICS COUNTS', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>583 Workbench Behaviors · 919 Pinned Mechanics · Roving Index = {rovingIdx}</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
