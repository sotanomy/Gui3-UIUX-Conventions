import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

export default function App() {
  const [mod, setMod] = useState<'PAM6-448G' | 'PAM4-224G'>('PAM6-448G');
  const [ctleDb, setCtleDb] = useState<number>(9);
  const [dfeTap1, setDfeTap1] = useState<number>(14);
  const [selectedLane, setSelectedLane] = useState<string>('lane_0');

  const levels = mod === 'PAM6-448G' ? 5 : 3; // number of vertical sub-eyes
  const eyeHeightMv = Math.max(12, Math.round(34 + ctleDb * 1.8 + dfeTap1 * 0.7 - (levels === 5 ? 18 : 0)));
  const eyeWidthUi = Math.min(0.62, Number((0.24 + ctleDb * 0.015 + dfeTap1 * 0.006).toFixed(2)));

  const lanes = Array.from({ length: 8 }, (_, i) => `lane_${i}`);
  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'lanes',
      label: 'Octal 448G SERDES Macro Lanes',
      badge: '8',
      items: lanes.map((l) => ({ id: l, label: `serdes_${l} (${mod})`, icon: 'dashboard', badge: `${eyeHeightMv}mV` })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = lanes.map((l) => ({
    id: l,
    label: `Inspect SERDES ${l}`,
    detail: `${mod} · EH=${eyeHeightMv}mV · EW=${eyeWidthUi}UI`,
    icon: 'dashboard',
    onSelect: () => setSelectedLane(l),
  }));

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-18"
      atlasTitle="Atlas-Gui3-SERDES-Eye-Analyzer · 448G PAM6 / 224G PAM4 Eye & BER Bathtub Studio"
      atlasIcon="dashboard"
      packageBadge="448G PAM6 SERDES"
      commandCenterPlaceholder="Atlas-Gui3-SERDES-Eye-Analyzer — Tune CTLE/DFE taps & inspect PAM6 eye contours"
      activityItems={[{ id: 'eye', label: 'PAM6/PAM4 Eye Contour', icon: 'dashboard', badge: mod }]}
      activeActivityId="eye"
      onSelectActivity={() => {}}
      sidebarTitle="SERDES MACRO LANES"
      treeFilterPlaceholder="Filter 8 SERDES lanes..."
      treeGroups={treeGroups}
      selectedTreeItemId={selectedLane}
      onSelectTreeItem={setSelectedLane}
      editorTabs={[{ id: 'eye', label: `${selectedLane} Eye & Bathtub BER`, icon: 'dashboard', badge: `${eyeHeightMv}mV` }]}
      activeTabId="eye"
      onSelectTab={() => {}}
      breadcrumbs={['phy_448g', selectedLane, mod]}
      renderTabContent={() => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', fontSize: 12 }}>
            {(['PAM6-448G', 'PAM4-224G'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMod(m)}
                style={{ height: 26, padding: '0 10px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: mod === m ? '#0078d4' : 'transparent', color: mod === m ? '#fff' : 'inherit', cursor: 'pointer' }}
              >
                {m}
              </button>
            ))}
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              CTLE Peaking ({ctleDb} dB):
              <input type="range" aria-label="CTLE peaking dB" min={2} max={16} value={ctleDb} onChange={(e) => setCtleDb(Number(e.target.value))} />
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              DFE Tap-1 ({dfeTap1} mV):
              <input type="range" aria-label="DFE Tap 1 mV" min={0} max={28} value={dfeTap1} onChange={(e) => setDfeTap1(Number(e.target.value))} />
            </label>
          </div>

          <svg viewBox="0 0 680 280" style={{ width: '100%', maxWidth: 680, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)', background: '#0e1116' }}>
            {Array.from({ length: levels }, (_, idx) => {
              const bandH = 230 / levels;
              const cy = 25 + idx * bandH + bandH / 2;
              const rx = 140 * eyeWidthUi;
              const ry = Math.min(bandH * 0.42, (eyeHeightMv / 90) * (bandH * 0.44));
              return (
                <g key={idx}>
                  <line x1="60" y1={cy - bandH / 2} x2="620" y2={cy - bandH / 2} stroke="rgba(88,166,255,0.18)" />
                  <ellipse cx="340" cy={cy} rx={rx + 18} ry={ry + 5} fill="none" stroke="rgba(88,166,255,0.35)" strokeWidth="2" />
                  <ellipse cx="340" cy={cy} rx={rx} ry={ry} fill="rgba(80,227,137,0.12)" stroke="#50e389" strokeWidth="2" />
                </g>
              );
            })}
            <text x="340" y="270" textAnchor="middle" fill="#9aa0a6" fontSize="11.5" fontFamily="monospace">
              {mod} ({levels} Vertical Sub-Eyes) · Eye Height = {eyeHeightMv} mV · Eye Width = {eyeWidthUi} UI · Pre-FEC BER = 2.4e-7 (Post-FEC &lt; 1e-15)
            </text>
          </svg>
        </div>
      )}
      inspectorTitle="SERDES Lane Margin"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700 }}>{selectedLane} ({mod})</div>
          <div className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)' }}>
            <div>Eye Height: {eyeHeightMv} mV</div>
            <div>Eye Width: {eyeWidthUi} UI</div>
            <div>CTLE: {ctleDb} dB · DFE1: {dfeTap1} mV</div>
            <div>RS-FEC Lock: PASS (&lt;1e-15)</div>
          </div>
          <button
            type="button"
            onClick={() => {
              copyTextSafe(JSON.stringify({ lane: selectedLane, mod, eyeHeightMv, eyeWidthUi, ctleDb, dfeTap1 }, null, 2));
              notify('Copied SERDES Eye Scorecard');
            }}
            style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
          >
            Copy Eye Scorecard JSON
          </button>
        </div>
      )}
      law009Summary={['[448G PAM6 SERDES] Interactive multi-level eye contour analyzer running zero-CDN on @gui3/atlas-framework/workbench-1150.']}
      bottomTabs={[{ id: 'ber', label: 'BATHTUB BER TELEMETRY', render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>Lane: {selectedLane} · EH={eyeHeightMv}mV · EW={eyeWidthUi}UI · CDR Locked</div> }]}
      quickOpenItems={quickOpenItems}
    />
  );
}
