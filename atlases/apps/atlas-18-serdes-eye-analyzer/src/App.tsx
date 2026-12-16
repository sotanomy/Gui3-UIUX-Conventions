import React, { useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import { Button, Fact, Page, Readout, Segmented, Sep, Toolbar } from '../../../../packages/gui3-atlas-framework/core/inside-page';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

type Mod = 'PAM6-448G' | 'PAM4-224G';
const PRE_FEC_BER = '2.4e-7';
const POST_FEC_BER = '< 1e-15';

export default function App() {
  const [mod, setMod] = useState<Mod>('PAM6-448G');
  const [ctleDb, setCtleDb] = useState(9);
  const [dfeTap1, setDfeTap1] = useState(14);
  const [selectedLane, setSelectedLane] = useState('lane_0');

  const levels = mod === 'PAM6-448G' ? 5 : 3; // number of vertical sub-eyes
  const eyeHeightMv = Math.max(12, Math.round(34 + ctleDb * 1.8 + dfeTap1 * 0.7 - (levels === 5 ? 18 : 0)));
  const eyeWidthUi = Math.min(0.62, Number((0.24 + ctleDb * 0.015 + dfeTap1 * 0.006).toFixed(2)));

  const lanes = Array.from({ length: 8 }, (_, i) => `lane_${i}`);
  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'lanes',
      label: 'Octal SERDES macro',
      badge: lanes.length,
      items: lanes.map((l) => ({ id: l, label: `serdes_${l}`, icon: 'dashboard', badge: `${eyeHeightMv} mV` })),
    },
  ];

  const quickOpenItems: AtlasQuickOpenItem[] = lanes.map((l) => ({
    id: l,
    label: `serdes_${l}`,
    detail: `${mod}, eye height ${eyeHeightMv} mV, eye width ${eyeWidthUi} UI`,
    icon: 'dashboard',
    onSelect: () => setSelectedLane(l),
  }));

  // A number field beside its slider, so an exact value can always be typed.
  const tuner = (label: string, unit: string, value: number, min: number, max: number, set: (v: number) => void) => (
    <span className="ip-row ip-small" style={{ gap: 'var(--ip-layout-space-2)' }}>
      <span className="ip-muted">{label}</span>
      <input
        type="number"
        className="ip-input ip-num ip-w-num"
        aria-label={`${label} (${unit})`}
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(Math.max(min, Math.min(max, Number(e.target.value))))}
      />
      <span className="ip-muted">{unit}</span>
      <input type="range" className="ip-range" aria-label={`${label} slider`} min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} />
    </span>
  );

  const eyePage = (
    <Page label="Eye diagram">
      <Toolbar label="Equalizer settings" trailing={<span className="ip-small ip-mono">serdes_{selectedLane}</span>}>
        <Segmented<Mod>
          label="Modulation"
          value={mod}
          onChange={setMod}
          options={[
            { value: 'PAM6-448G', label: 'PAM6 448G' },
            { value: 'PAM4-224G', label: 'PAM4 224G' },
          ]}
        />
        <Sep />
        {tuner('CTLE peaking', 'dB', ctleDb, 2, 16, setCtleDb)}
        <Sep />
        {tuner('DFE tap 1', 'mV', dfeTap1, 0, 28, setDfeTap1)}
      </Toolbar>
      <div className="ip-canvas ip-grow">
        <svg
          viewBox="0 0 680 260"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`${mod} eye diagram with ${levels} sub-eyes, eye height ${eyeHeightMv} mV, eye width ${eyeWidthUi} UI`}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          {Array.from({ length: levels }, (_, idx) => {
            const bandH = 230 / levels;
            const cy = 15 + idx * bandH + bandH / 2;
            const rx = 140 * eyeWidthUi;
            const ry = Math.min(bandH * 0.42, (eyeHeightMv / 90) * (bandH * 0.44));
            return (
              <g key={idx}>
                <line x1="60" y1={cy - bandH / 2} x2="620" y2={cy - bandH / 2} stroke="var(--gui3-wb-charts-lines)" strokeOpacity="0.5" />
                <ellipse cx="340" cy={cy} rx={rx + 18} ry={ry + 5} fill="none" stroke="var(--gui3-wb-charts-blue)" strokeOpacity="0.5" strokeWidth="2" />
                <ellipse cx="340" cy={cy} rx={rx} ry={ry} fill="var(--gui3-wb-charts-green)" fillOpacity="0.12" stroke="var(--gui3-wb-charts-green)" strokeWidth="2" />
              </g>
            );
          })}
          <line x1="60" y1="245" x2="620" y2="245" stroke="var(--gui3-wb-charts-lines)" strokeOpacity="0.5" />
        </svg>
      </div>
      <Readout
        label="Eye measurements"
        items={[
          ['Sub-eyes', levels],
          ['Eye height', `${eyeHeightMv} mV`],
          ['Eye width', `${eyeWidthUi} UI`],
          ['Pre-FEC BER', PRE_FEC_BER],
          ['Post-FEC BER', POST_FEC_BER],
        ]}
      />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-18"
      atlasIcon="dashboard"
      commandCenterPlaceholder="Search lanes"
      activityItems={[{ id: 'eye', title: 'Eye diagram', railLabel: 'Eye', icon: 'dashboard' }]}
      activeActivityId="eye"
      onSelectActivity={() => {}}
      sidebarTitle="Lanes"
      treeFilterPlaceholder="Filter lanes"
      treeGroups={treeGroups}
      selectedTreeItemId={selectedLane}
      onSelectTreeItem={setSelectedLane}
      editorTabs={[{ id: 'eye', label: 'Eye diagram', icon: 'dashboard' }]}
      activeTabId="eye"
      onSelectTab={() => {}}
      breadcrumbs={['phy_448g', selectedLane, mod]}
      fillEditor
      renderTabContent={() => eyePage}
      inspectorTitle="Lane margin"
      renderInspector={(notify) => (
        <>
          <Fact label="Lane" value={selectedLane} />
          <Fact label="Modulation" value={mod} />
          <Fact label="Eye height" value={eyeHeightMv} unit="mV" />
          <Fact label="Eye width" value={eyeWidthUi} unit="UI" />
          <Fact label="CTLE" value={ctleDb} unit="dB" />
          <Fact label="DFE tap 1" value={dfeTap1} unit="mV" />
          <Fact label="RS-FEC lock" value={`Pass, ${POST_FEC_BER}`} />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(JSON.stringify({ lane: selectedLane, mod, eyeHeightMv, eyeWidthUi, ctleDb, dfeTap1 }, null, 2));
                notify('Copied the eye scorecard as JSON');
              }}
            >
              Copy scorecard
            </Button>
          </span>
        </>
      )}
      law009Summary={['SERDES eye atlas: CTLE and DFE settings redraw the eye and its margins for the selected lane.']}
      bottomTabs={[
        {
          id: 'ber',
          label: 'BER telemetry',
          render: () => (
            <div className="ip-mono ip-small">
              {selectedLane}, eye height {eyeHeightMv} mV, eye width {eyeWidthUi} UI, CDR locked
            </div>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
