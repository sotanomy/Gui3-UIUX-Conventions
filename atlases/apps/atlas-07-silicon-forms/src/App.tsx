import React, { useMemo, useState } from 'react';
import { AtlasWorkbenchShell } from '../../../../packages/gui3-atlas-framework/core/AtlasWorkbenchShell';
import { copyTextSafe } from '../../../../packages/gui3-atlas-framework/core/CoreIcon';
import {
  Button,
  Fact,
  Field,
  IconButton,
  Page,
  Readout,
  Search,
  Section,
  Sep,
  Toolbar,
} from '../../../../packages/gui3-atlas-framework/core/inside-page';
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

const FORM_EXPORTS: readonly [string, string][] = [
  ['PropertyInspector', 'component'],
  ['InspectorRow', 'component'],
  ['NumericField', 'component'],
  ['HexAddressField', 'component'],
  ['ArrayField', 'component'],
  ['SchemaForm', 'component'],
  ['ValidationSummary', 'component'],
  ['schema', 'module'],
  ['validation', 'module'],
  ['styles.css', 'stylesheet'],
  ['registry', 'subpath'],
  ['forms.registry.json', 'data'],
  ['package.json', 'manifest'],
  ['.', 'entry'],
];

type Tab = 'form' | 'diff' | 'exports';
type FieldKey = keyof SiliconFormState;

const FIELD_LABELS: readonly [FieldKey, string][] = [
  ['channelAlias', 'Channel'],
  ['baseAddress', 'Base address'],
  ['clockBank', 'Clock bank'],
  ['refClkMhz', 'Reference clock'],
  ['fbDiv', 'Feedback divider'],
  ['postDiv', 'Post divider'],
  ['txPreCursor', 'Pre-cursor tap'],
  ['txMainCursor', 'Main tap'],
  ['txPostCursor', 'Post-cursor tap'],
  ['dfeEnabled', 'DFE'],
  ['sequenceSteps', 'Bring-up steps'],
];

const show = (v: unknown) => (Array.isArray(v) ? v.join(', ') : String(v));
const tapSum = (s: SiliconFormState) => Math.abs(s.txPreCursor) + Math.abs(s.txMainCursor) + Math.abs(s.txPostCursor);

function validate(draft: SiliconFormState): Partial<Record<FieldKey, string>> {
  const out: Partial<Record<FieldKey, string>> = {};
  if (draft.fbDiv < 8 || draft.fbDiv > 256 || !Number.isInteger(draft.fbDiv)) out.fbDiv = 'Use a whole number from 8 to 256.';
  if (draft.postDiv < 1 || draft.postDiv > 32 || !Number.isInteger(draft.postDiv)) out.postDiv = 'Use a whole number from 1 to 32.';
  if (!/^[A-Za-z_][A-Za-z0-9_]{2,31}$/.test(draft.channelAlias.trim())) out.channelAlias = 'Use 3 to 32 letters, digits or underscores, not starting with a digit.';
  const hex = draft.baseAddress.trim().replace(/_/g, '');
  if (!/^0x[0-9a-fA-F]{8}$/.test(hex)) out.baseAddress = 'Use a 32-bit address such as 0x40020100.';
  else if (parseInt(hex.slice(2), 16) % 4 !== 0) out.baseAddress = 'The address must be a multiple of 4.';
  if (tapSum(draft) > 64) out.txMainCursor = `The three taps add up to ${tapSum(draft)}, above the DAC budget of 64.`;
  if (draft.sequenceSteps.length === 0) out.sequenceSteps = 'Add at least one bring-up step.';
  return out;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('form');
  const [committed, setCommitted] = useState<SiliconFormState>(PRESETS.serdes448g);
  const [draft, setDraft] = useState<SiliconFormState>(PRESETS.serdes448g);
  const [newStep, setNewStep] = useState('DUMP_RAL_SNAPSHOT');
  const [exportFilter, setExportFilter] = useState('');
  const [commitLog, setCommitLog] = useState<string[]>(['Loaded SERDES 448G PAM6 lane at 0x40020100']);

  const errors = useMemo(() => validate(draft), [draft]);
  const errorCount = Object.keys(errors).length;
  const vcoGhz = ((draft.refClkMhz * draft.fbDiv) / draft.postDiv / 1000).toFixed(3);
  const changed = FIELD_LABELS.filter(([k]) => show(draft[k]) !== show(committed[k]));
  const isDirty = changed.length > 0;
  const set = (p: Partial<SiliconFormState>) => setDraft((d) => ({ ...d, ...p }));

  const treeGroups: AtlasTreeGroup[] = [
    {
      id: 'presets',
      label: 'Presets',
      badge: 3,
      items: [
        { id: 'serdes448g', label: 'SERDES 448G PAM6 lane', icon: 'circuit-board', badge: '0x4002' },
        { id: 'pcie6_cxl', label: 'PCIe Gen6 / CXL port', icon: 'plug', badge: '0x5000' },
        { id: 'noc_axi5', label: 'NoC AXI5 mesh ring', icon: 'symbol-structure', badge: '0x6001' },
      ],
    },
    {
      id: 'faults',
      label: 'Try an invalid value',
      badge: 2,
      items: [
        { id: 'fault-unaligned', label: 'Unaligned base address', icon: 'warning' },
        { id: 'fault-dac', label: 'Taps over the DAC budget', icon: 'error' },
      ],
    },
  ];

  const loadPresetOrFault = (id: string) => {
    if (id === 'fault-unaligned') set({ baseAddress: '0x40020103' });
    else if (id === 'fault-dac') set({ txPreCursor: -18, txMainCursor: 54, txPostCursor: -16 });
    else if (PRESETS[id]) {
      setCommitted(PRESETS[id]);
      setDraft(PRESETS[id]);
    }
    setActiveTab('form');
  };

  const commit = () => {
    setCommitted(draft);
    setCommitLog((l) => [`${new Date().toISOString().slice(11, 19)} Committed ${draft.channelAlias} at ${draft.baseAddress}, ${vcoGhz} GHz`, ...l]);
  };

  const quickOpenItems: AtlasQuickOpenItem[] = treeGroups.flatMap((g) =>
    g.items.map((it) => ({
      id: it.id,
      label: it.label,
      detail: g.label,
      icon: it.icon,
      onSelect: () => loadPresetOrFault(it.id),
    }))
  );

  const numberField = (key: 'fbDiv' | 'postDiv' | 'txPreCursor' | 'txMainCursor' | 'txPostCursor', label: string, hint?: string, error?: string) => (
    <Field label={label} hint={hint} error={error}>
      {(id) => (
        <input
          id={id}
          type="number"
          className="ip-input ip-num ip-w-num"
          aria-invalid={error ? true : undefined}
          value={draft[key]}
          onChange={(e) => set({ [key]: Number(e.target.value) } as Partial<SiliconFormState>)}
        />
      )}
    </Field>
  );

  const formPage = (
    <Page label="Form">
      <Toolbar
        label="Form actions"
        trailing={
          <span className="ip-small" role="status">
            {errorCount ? `${errorCount} to fix` : isDirty ? 'Draft, not committed' : 'Committed'}
          </span>
        }
      >
        <Button primary disabled={errorCount > 0 || !isDirty} onClick={commit}>
          Commit
        </Button>
        <Button disabled={!isDirty} onClick={() => setDraft(committed)}>
          Revert
        </Button>
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">Editing a field changes the draft only. Commit writes it once.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <div className="ip-form">
          <Section title="Channel">
            <Field label="Channel" error={errors.channelAlias}>
              {(id) => (
                <input
                  id={id}
                  className="ip-input ip-mono ip-w-field"
                  aria-invalid={errors.channelAlias ? true : undefined}
                  value={draft.channelAlias}
                  onChange={(e) => set({ channelAlias: e.target.value })}
                />
              )}
            </Field>
            <Field label="Base address" hint="32-bit, a multiple of 4." error={errors.baseAddress}>
              {(id) => (
                <input
                  id={id}
                  className="ip-input ip-mono ip-w-short"
                  aria-invalid={errors.baseAddress ? true : undefined}
                  value={draft.baseAddress}
                  onChange={(e) => set({ baseAddress: e.target.value })}
                />
              )}
            </Field>
          </Section>
          <Section title="PLL">
            <Fact label="Clock bank" value={draft.clockBank} />
            <Fact label="Reference clock" value={draft.refClkMhz} unit="MHz" />
            {numberField('fbDiv', 'Feedback divider', '8 to 256.', errors.fbDiv)}
            {numberField('postDiv', 'Post divider', '1 to 32.', errors.postDiv)}
            <Fact label="VCO" value={vcoGhz} unit="GHz" />
          </Section>
          <Section title="TX FIR taps">
            {numberField('txPreCursor', 'Pre-cursor')}
            {numberField('txMainCursor', 'Main', undefined, errors.txMainCursor)}
            {numberField('txPostCursor', 'Post-cursor')}
            <Fact label="Sum" value={`${tapSum(draft)} of 64`} />
          </Section>
          <Section title={`Bring-up steps (${draft.sequenceSteps.length})`}>
            <ol className="ip-list" aria-label="Bring-up steps">
              {draft.sequenceSteps.map((st, idx) => (
                <li key={`${st}-${idx}`}>
                  <span className="ip-num ip-muted">{idx + 1}</span>
                  <span className="ip-mono ip-grow ip-ellipsis">{st}</span>
                  <IconButton
                    icon="close"
                    label={`Remove ${st}`}
                    onClick={() => set({ sequenceSteps: draft.sequenceSteps.filter((_, i) => i !== idx) })}
                  />
                </li>
              ))}
            </ol>
            {errors.sequenceSteps && (
              <span className="ip-error" role="alert">
                {errors.sequenceSteps}
              </span>
            )}
            <Field label="New step">
              {(id) => (
                <span className="ip-row">
                  <input id={id} className="ip-input ip-mono ip-w-field" value={newStep} onChange={(e) => setNewStep(e.target.value)} />
                  <Button
                    disabled={!newStep.trim()}
                    onClick={() => set({ sequenceSteps: [...draft.sequenceSteps, newStep.trim().toUpperCase()] })}
                  >
                    Add
                  </Button>
                </span>
              )}
            </Field>
          </Section>
        </div>
      </div>
      <Readout
        label="Form readout"
        items={[
          ['Status', errorCount ? `${errorCount} errors` : 'Valid'],
          ['Changed', changed.length],
          ['VCO', `${vcoGhz} GHz`],
          ['Base', draft.baseAddress],
        ]}
      />
    </Page>
  );

  const diffPage = (
    <Page label="Draft and committed values">
      <Toolbar label="Compare actions">
        <IconButton icon="copy" label="Copy draft as JSON" onClick={() => copyTextSafe(JSON.stringify(draft, null, 2))} />
        <Sep />
        <span className="ip-small ip-muted ip-ellipsis">Changed rows are marked. Revert on the Form page drops the draft.</span>
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Draft and committed values">
          <thead>
            <tr>
              <th scope="col">Field</th>
              <th scope="col">Committed</th>
              <th scope="col">Draft</th>
            </tr>
          </thead>
          <tbody>
            {FIELD_LABELS.map(([k, label]) => {
              const differs = show(draft[k]) !== show(committed[k]);
              return (
                <tr key={k} aria-selected={differs || undefined}>
                  <td>
                    {label}
                    {differs && <span className="ip-unit">changed</span>}
                  </td>
                  <td className="ip-mono">{show(committed[k])}</td>
                  <td className="ip-mono">{show(draft[k])}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Readout label="Compare readout" items={[['Fields', FIELD_LABELS.length], ['Changed', changed.length]]} />
    </Page>
  );

  const shownExports = FORM_EXPORTS.filter(([name]) => name.toLowerCase().includes(exportFilter.trim().toLowerCase()));
  const exportsPage = (
    <Page label="Package exports">
      <Toolbar label="Exports actions">
        <Search label="Filter exports" value={exportFilter} onChange={setExportFilter} />
      </Toolbar>
      <div className="ip-scroll ip-grow">
        <table className="ip-table" aria-label="Package exports">
          <thead>
            <tr>
              <th scope="col">Export</th>
              <th scope="col">Kind</th>
            </tr>
          </thead>
          <tbody>
            {shownExports.map(([name, kind]) => (
              <tr key={name}>
                <td className="ip-mono">{name}</td>
                <td>{kind}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout label="Exports readout" items={[['Shown', shownExports.length], ['Total', FORM_EXPORTS.length]]} />
    </Page>
  );

  return (
    <AtlasWorkbenchShell
      atlasId="atlas-07"
      atlasIcon="note"
      commandCenterPlaceholder="Search presets and invalid-value examples"
      activityItems={[
        { id: 'form', title: 'Form', icon: 'note' },
        { id: 'diff', title: 'Draft and committed', railLabel: 'Draft', icon: 'diff' },
        { id: 'exports', title: 'Exports', icon: 'package' },
      ]}
      activeActivityId={activeTab}
      onSelectActivity={(id) => setActiveTab(id as Tab)}
      sidebarTitle="Form presets"
      treeFilterPlaceholder="Filter presets"
      treeGroups={treeGroups}
      selectedTreeItemId={draft.presetId}
      onSelectTreeItem={loadPresetOrFault}
      editorTabs={[
        { id: 'form', label: 'Form', icon: 'note', badge: errorCount || undefined },
        { id: 'diff', label: 'Draft and committed', icon: 'diff' },
        { id: 'exports', label: 'Exports', icon: 'package' },
      ]}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as Tab)}
      breadcrumbs={['forms', draft.channelAlias]}
      fillEditor
      renderTabContent={(tabId) => (tabId === 'exports' ? exportsPage : tabId === 'diff' ? diffPage : formPage)}
      inspectorTitle="Commit log"
      renderInspector={(notify) => (
        <>
          <Fact label="Status" value={errorCount ? `${errorCount} errors` : 'Valid'} />
          <Fact label="Draft" value={isDirty ? 'Changed' : 'Same as committed'} />
          <Fact label="Base" value={draft.baseAddress} />
          <Fact label="VCO" value={vcoGhz} unit="GHz" />
          <span className="ip-row">
            <Button
              onClick={() => {
                copyTextSafe(JSON.stringify(draft, null, 2));
                notify('Copied the draft as JSON');
              }}
            >
              Copy JSON
            </Button>
          </span>
          <ul className="ip-list ip-mono ip-small" aria-label="Commit log">
            {commitLog.map((entry, idx) => (
              <li key={idx} className="ip-ellipsis" title={entry}>
                {entry}
              </li>
            ))}
          </ul>
        </>
      )}
      law009Summary={['Forms atlas: a draft is checked field by field and written once with Commit.']}
      bottomTabs={[
        {
          id: 'history',
          label: 'Commit history',
          render: () => (
            <ul className="ip-list ip-mono" aria-label="Commit history">
              {commitLog.map((entry, idx) => (
                <li key={idx}>{entry}</li>
              ))}
            </ul>
          ),
        },
      ]}
      quickOpenItems={quickOpenItems}
    />
  );
}
