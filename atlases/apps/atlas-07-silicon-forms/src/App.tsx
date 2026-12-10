import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe, Icon } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import type { AtlasQuickOpenItem, AtlasTreeGroup } from '../../../../packages/gui3-atlas-framework/core/types';

interface SiliconFormState {
  presetId: string;
  clockBank: 'PLL_CORE_A' | 'PLL_SERDES_B' | 'PLL_NOC_C';
  refClkMhz: number;
  fbDiv: number;
  postDiv: number;
  channelAlias: string;
  baseAddress: string;
  txPreCursor: number;
  txMainCursor: number;
  txPostCursor: number;
  dfeEnabled: boolean;
  sequenceSteps: string[];
}

const PRESETS: Record<string, SiliconFormState> = {
  serdes448g: {
    presetId: 'serdes448g',
    clockBank: 'PLL_SERDES_B',
    refClkMhz: 156.25,
    fbDiv: 64,
    postDiv: 2,
    channelAlias: 'RX_PAM6_LANE0',
    baseAddress: '0x40020100',
    txPreCursor: -6,
    txMainCursor: 42,
    txPostCursor: -12,
    dfeEnabled: true,
    sequenceSteps: ['ASSERT_RESET_N', 'WAIT_CDR_LOCK', 'START_PRBS31Q', 'CAPTURE_EYE_SCAN'],
  },
  pcie6_cxl: {
    presetId: 'pcie6_cxl',
    clockBank: 'PLL_CORE_A',
    refClkMhz: 100,
    fbDiv: 64,
    postDiv: 2,
    channelAlias: 'PCIE6_X16_PORT0',
    baseAddress: '0x50004000',
    txPreCursor: -4,
    txMainCursor: 48,
    txPostCursor: -8,
    dfeEnabled: true,
    sequenceSteps: ['LTSSM_DETECT', 'PAM4_EQ_PHASE2', 'CXL_FLIT_ALIGN'],
  },
  noc_axi5: {
    presetId: 'noc_axi5',
    clockBank: 'PLL_NOC_C',
    refClkMhz: 125,
    fbDiv: 32,
    postDiv: 2,
    channelAlias: 'NOC_MESH_RING0',
    baseAddress: '0x60010000',
    txPreCursor: 0,
    txMainCursor: 56,
    txPostCursor: 0,
    dfeEnabled: false,
    sequenceSteps: ['CLEAR_QOS_FIFOS', 'ENABLE_SNOOP_FILTER'],
  },
};

const FORMS_EXPORTS_14 = [
  'PropertyInspector', 'InspectorRow', 'NumericField', 'HexAddressField',
  'ArrayField', 'SchemaForm', 'ValidationSummary', 'schema', 'validation',
  'styles.css', 'registry', 'forms.registry.json', 'package.json', '.',
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'inspector' | 'diff' | 'exports'>('inspector');
  const [committed, setCommitted] = useState<SiliconFormState>(PRESETS.serdes448g);
  const [draft, setDraft] = useState<SiliconFormState>(PRESETS.serdes448g);
  const [newStep, setNewStep] = useState('DUMP_RAL_SNAPSHOT');
  const [commitLog, setCommitLog] = useState<string[]>([
    '[Init] Loaded SERDES 448G PAM6 baseline @ 0x40020100',
  ]);

  const errors = useMemo(() => {
    const out: { field: string; msg: string }[] = [];
    if (draft.fbDiv < 8 || draft.fbDiv > 256 || !Number.isInteger(draft.fbDiv)) {
      out.push({ field: 'fbDiv', msg: 'Feedback Divider must be an integer in [8, 256].' });
    }
    if (draft.postDiv < 1 || draft.postDiv > 32 || !Number.isInteger(draft.postDiv)) {
      out.push({ field: 'postDiv', msg: 'Post Divider must be an integer in [1, 32].' });
    }
    if (!/^[A-Za-z_][A-Za-z0-9_]{2,31}$/.test(draft.channelAlias.trim())) {
      out.push({ field: 'channelAlias', msg: 'Channel Alias must be a valid 3–32 char HDL identifier.' });
    }
    const cleanHex = draft.baseAddress.trim().replace(/_/g, '');
    if (!/^0x[0-9a-fA-F]{8}$/.test(cleanHex)) {
      out.push({ field: 'baseAddress', msg: 'Base Address must be a 32-bit 0xXXXXXXXX hex address.' });
    } else if (parseInt(cleanHex.slice(2), 16) % 4 !== 0) {
      out.push({ field: 'baseAddress', msg: 'CSR Base Address must be 4-byte word-aligned (addr % 4 === 0).' });
    }
    const tapSum = Math.abs(draft.txPreCursor) + Math.abs(draft.txMainCursor) + Math.abs(draft.txPostCursor);
    if (tapSum > 64) {
      out.push({ field: 'txMainCursor', msg: `FIR Tap Magnitude Sum (|pre|+|main|+|post| = ${tapSum}) exceeds DAC budget 64.` });
    }
    if (draft.sequenceSteps.length === 0) {
      out.push({ field: 'sequenceSteps', msg: 'ArrayField requires at least 1 bring-up sequence step.' });
    }
    return out;
  }, [draft]);

  const vcoGhz = ((draft.refClkMhz * draft.fbDiv) / draft.postDiv / 1000).toFixed(3);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(committed);

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'presets',
      label: 'Silicon Hardware Form Presets',
      badge: '3',
      items: [
        { id: 'serdes448g', label: 'SERDES 448G PAM6 Lane', icon: 'circuit-board', badge: '0x4002' },
        { id: 'pcie6_cxl', label: 'PCIe Gen6 / CXL 3.1 Port', icon: 'plug', badge: '0x5000' },
        { id: 'noc_axi5', label: 'NoC AXI5 Mesh Ring', icon: 'symbol-structure', badge: '0x6001' },
      ],
    },
    {
      id: 'faults',
      label: 'Validation Fault Injectors',
      badge: '2',
      items: [
        { id: 'fault-unaligned', label: 'Inject Unaligned 0x40020103', icon: 'warning', badge: 'ERR' },
        { id: 'fault-dac', label: 'Inject FIR DAC Overflow (>64)', icon: 'error', badge: 'ERR' },
      ],
    },
  ];

  const loadPresetOrFault = (id: string) => {
    if (id === 'fault-unaligned') {
      setDraft((d) => ({ ...d, baseAddress: '0x40020103' }));
    } else if (id === 'fault-dac') {
      setDraft((d) => ({ ...d, txPreCursor: -18, txMainCursor: 54, txPostCursor: -16 }));
    } else if (PRESETS[id]) {
      setCommitted(PRESETS[id]);
      setDraft(PRESETS[id]);
    }
    setActiveTab('inspector');
  };

  const quickOpenItems: AtlasQuickOpenItem[] = treeGroups.flatMap((g) =>
    g.items.map((it) => ({
      id: it.id,
      label: `Form Preset: ${it.label}`,
      detail: it.badge,
      icon: it.icon,
      onSelect: () => loadPresetOrFault(it.id),
    }))
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-07"
      atlasTitle="Atlas-07 · @gui3/forms (N09 · Silicon PropertyInspector, HexAddressField & ArrayField)"
      atlasIcon="note"
      packageBadge="@gui3/forms@0.13.0"
      commandCenterPlaceholder="@gui3/forms — Test PLL dividers, 4-byte aligned HexAddressField, FIR taps & ArrayField"
      activityItems={[
        { id: 'inspector', label: 'PropertyInspector Form', icon: 'note', badge: errors.length ? `${errors.length}!` : 'OK' },
        { id: 'diff', label: 'Dirty vs Committed Diff', icon: 'diff', badge: isDirty ? 'DIRTY' : 'CLEAN' },
        { id: 'exports', label: '14 N09 Form Exports', icon: 'package', badge: '14' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as 'inspector' | 'diff' | 'exports')}
      sidebarTitle="N09 SILICON FORM PRESETS"
      treeFilterPlaceholder="Filter hardware presets..."
      treeGroups={treeGroups}
      selectedTreeItemId={draft.presetId}
      onSelectTreeItem={loadPresetOrFault}
      editorTabs={[
        { id: 'inspector', label: 'Silicon PropertyInspector', icon: 'note', badge: errors.length ? `${errors.length} Err` : 'Valid' },
        { id: 'diff', label: 'Draft vs Committed JSON', icon: 'diff' },
        { id: 'exports', label: '14 Subpath Exports', icon: 'package', badge: '14' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as 'inspector' | 'diff' | 'exports')}
      breadcrumbs={['packages', 'gui3-forms', draft.clockBank, draft.channelAlias]}
      renderTabContent={(tabId) => {
        if (tabId === 'exports') {
          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
              {FORMS_EXPORTS_14.map((ex) => (
                <div key={ex} style={{ padding: 10, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)' }}>
                  <code className="monaco-monospace" style={{ fontWeight: 700 }}>{ex}</code>
                  <div style={{ fontSize: 11.5, opacity: 0.78, marginTop: 4 }}>@gui3/forms@0.13.0 verified export</div>
                </div>
              ))}
            </div>
          );
        }
        if (tabId === 'diff') {
          return (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 12 }}>Committed Hardware State</div>
                <pre className="monaco-monospace" style={{ fontSize: 11, padding: 10, borderRadius: 6, background: 'var(--gui3-wb-sideBar-background)', overflow: 'auto' }}>
                  {JSON.stringify(committed, null, 2)}
                </pre>
              </div>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 12 }}>Live Draft State ({isDirty ? 'Modified' : 'Clean'})</div>
                <pre className="monaco-monospace" style={{ fontSize: 11, padding: 10, borderRadius: 6, background: 'var(--gui3-wb-sideBar-background)', overflow: 'auto' }}>
                  {JSON.stringify(draft, null, 2)}
                </pre>
              </div>
            </div>
          );
        }

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 780 }}>
            {errors.length > 0 && (
              <div role="alert" style={{ padding: 10, borderRadius: 6, border: '1px solid #e5534b', background: 'rgba(229,83,75,0.12)', fontSize: 12 }}>
                <strong>ValidationSummary ({errors.length} blocking rule{errors.length > 1 ? 's' : ''}):</strong>
                <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                  {errors.map((e) => (
                    <li key={e.field}><code className="monaco-monospace">{e.field}</code>: {e.msg}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '190px 1fr', gap: '10px 14px', alignItems: 'center', fontSize: 12 }}>
              <label htmlFor="f-alias">Channel HDL Identifier</label>
              <input
                id="f-alias"
                aria-label="Channel HDL Identifier"
                value={draft.channelAlias}
                onChange={(e) => setDraft((d) => ({ ...d, channelAlias: e.target.value }))}
                className="monaco-monospace"
                style={{ height: 28, padding: '0 8px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)' }}
              />

              <label htmlFor="f-addr">HexAddressField (4B Aligned)</label>
              <input
                id="f-addr"
                aria-label="CSR Base Hex Address"
                value={draft.baseAddress}
                onChange={(e) => setDraft((d) => ({ ...d, baseAddress: e.target.value }))}
                className="monaco-monospace"
                style={{ height: 28, padding: '0 8px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)' }}
              />

              <label htmlFor="f-fb">PLL Feedback / Post Divider</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  id="f-fb"
                  type="number"
                  aria-label="PLL Feedback Divider"
                  value={draft.fbDiv}
                  onChange={(e) => setDraft((d) => ({ ...d, fbDiv: Number(e.target.value) }))}
                  style={{ width: 90, height: 28, padding: '0 8px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)' }}
                />
                <span>/</span>
                <input
                  type="number"
                  aria-label="PLL Post Divider"
                  value={draft.postDiv}
                  onChange={(e) => setDraft((d) => ({ ...d, postDiv: Number(e.target.value) }))}
                  style={{ width: 80, height: 28, padding: '0 8px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)' }}
                />
                <span className="monaco-monospace" style={{ fontSize: 11.5, opacity: 0.85 }}>
                  Synthesized VCO = <strong>{vcoGhz} GHz</strong>
                </span>
              </div>

              <label>PAM6 TX FIR Taps (Pre/Main/Post)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="number"
                  aria-label="TX Pre-Cursor Tap"
                  value={draft.txPreCursor}
                  onChange={(e) => setDraft((d) => ({ ...d, txPreCursor: Number(e.target.value) }))}
                  style={{ width: 76, height: 28, padding: '0 6px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)' }}
                />
                <input
                  type="number"
                  aria-label="TX Main-Cursor Tap"
                  value={draft.txMainCursor}
                  onChange={(e) => setDraft((d) => ({ ...d, txMainCursor: Number(e.target.value) }))}
                  style={{ width: 76, height: 28, padding: '0 6px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)' }}
                />
                <input
                  type="number"
                  aria-label="TX Post-Cursor Tap"
                  value={draft.txPostCursor}
                  onChange={(e) => setDraft((d) => ({ ...d, txPostCursor: Number(e.target.value) }))}
                  style={{ width: 76, height: 28, padding: '0 6px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)' }}
                />
                <span className="monaco-monospace" style={{ fontSize: 11 }}>
                  Sum = {Math.abs(draft.txPreCursor) + Math.abs(draft.txMainCursor) + Math.abs(draft.txPostCursor)} / 64
                </span>
              </div>
            </div>

            <div style={{ padding: 12, borderRadius: 6, border: '1px solid var(--gui3-wb-surface-border)' }}>
              <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 8 }}>ArrayField — Bring-Up Macro Sequence ({draft.sequenceSteps.length})</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {draft.sequenceSteps.map((st, idx) => (
                  <span key={`${st}-${idx}`} className="monaco-monospace" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 8px', borderRadius: 4, background: 'var(--gui3-wb-sideBar-background)', border: '1px solid var(--gui3-wb-surface-border)', fontSize: 11 }}>
                    <span>{idx + 1}. {st}</span>
                    <button
                      type="button"
                      aria-label={`Remove step ${st}`}
                      onClick={() => setDraft((d) => ({ ...d, sequenceSteps: d.sequenceSteps.filter((_, i) => i !== idx) }))}
                      style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', padding: 0 }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  aria-label="New sequence step token"
                  value={newStep}
                  onChange={(e) => setNewStep(e.target.value)}
                  className="monaco-monospace"
                  style={{ flex: 1, height: 28, padding: '0 8px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'var(--gui3-wb-input-background)', color: 'var(--gui3-wb-input-foreground)', fontSize: 11.5 }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = newStep.trim().toUpperCase();
                    if (clean) setDraft((d) => ({ ...d, sequenceSteps: [...d.sequenceSteps, clean] }));
                  }}
                  style={{ height: 28, padding: '0 12px', borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
                >
                  Append Step
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                disabled={errors.length > 0 || !isDirty}
                onClick={() => {
                  setCommitted(draft);
                  setCommitLog((l) => [`[${new Date().toISOString().slice(11, 19)}] Committed ${draft.channelAlias} @ ${draft.baseAddress} (${vcoGhz} GHz)`, ...l]);
                }}
                style={{ height: 30, padding: '0 14px', borderRadius: 4, border: 0, background: errors.length > 0 || !isDirty ? '#555' : '#16825d', color: '#fff', fontSize: 12, fontWeight: 600, cursor: errors.length > 0 || !isDirty ? 'not-allowed' : 'pointer' }}
              >
                Commit to Hardware RAL
              </button>
              <button
                type="button"
                disabled={!isDirty}
                onClick={() => setDraft(committed)}
                style={{ height: 30, padding: '0 14px', borderRadius: 4, border: '1px solid var(--gui3-wb-surface-border)', background: 'transparent', color: 'inherit', fontSize: 12, cursor: 'pointer' }}
              >
                Revert Draft
              </button>
            </div>
          </div>
        );
      }}
      inspectorTitle="N09 FORM TRANSACTION LOG"
      renderInspector={(notify) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 12.5 }}>Synthesized Output: {vcoGhz} GHz</div>
          <div className="monaco-monospace" style={{ fontSize: 11, padding: 8, borderRadius: 4, background: 'var(--gui3-wb-input-background)' }}>
            <div>Status: {errors.length === 0 ? 'VALID' : `${errors.length} ERRORS`}</div>
            <div>Dirty Diff: {isDirty ? 'MODIFIED' : 'SYNCED'}</div>
            <div>Base: {draft.baseAddress}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              copyTextSafe(JSON.stringify(draft, null, 2));
              notify('Copied Silicon Form JSON');
            }}
            style={{ height: 28, borderRadius: 4, border: 0, background: '#0078d4', color: '#fff', fontSize: 12, cursor: 'pointer' }}
          >
            Copy Form Payload JSON
          </button>
          <div style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {commitLog.map((entry, idx) => (
              <div key={idx} className="monaco-monospace" style={{ opacity: 0.85 }}>{entry}</div>
            ))}
          </div>
        </div>
      )}
      law009Summary={['[N09 @gui3/forms] Word-aligned 32-bit HexAddressField, FIR DAC sum constraint, and atomic Commit/Revert transaction log.']}
      bottomTabs={[
        {
          id: 'ral-log',
          label: 'RAL COMMIT HISTORY',
          render: () => <div className="monaco-monospace" style={{ fontSize: 11.5 }}>{commitLog[0]}</div>,
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
