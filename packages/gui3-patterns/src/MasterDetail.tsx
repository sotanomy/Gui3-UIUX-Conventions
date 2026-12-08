import { useMemo, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Badge, Button, Input } from '@gui3/primitives';
import { Tree } from '@gui3/tree';
import {
  HexAddressField,
  InspectorRow,
  NumericField,
  PropertyInspector,
  fieldErrorId,
  type FieldValidationIssue,
  type HexFieldCommand,
  type NumericFieldCommand,
} from '@gui3/forms';
import { DataGrid, type DataSource, type TableColumn } from '@gui3/table';
import { LineChart } from '@gui3/charts';
import { REGISTER_BANKS, SAMPLE_TIMES_MS, createRegisterTreeNodes, type RegisterRecord } from './registers.js';
import {
  DEFAULT_STACK_BREAKPOINT,
  returnFocusToMaster,
  useContainerLayout,
  useMasterDetailState,
  useScrollMemory,
  type LayoutMode,
  type MasterDetailState,
  type MasterDetailStateOptions,
} from './state.js';

export type MasterDetailTheme = 'auto' | 'light' | 'dark' | 'hc-light' | 'hc-dark';

export interface MasterDetailShellProps {
  readonly state: Pick<MasterDetailState, 'invoker' | 'treeRef' | 'gridRef' | 'drafts'>;
  readonly master: ReactNode;
  readonly detail: ReactNode;
  readonly layout?: LayoutMode;
  readonly stackBreakpoint?: number;
  /** Optional standalone theme. Omit it (H-3) and the pattern inherits the host `.gui3-root` theme and density. */
  readonly theme?: MasterDetailTheme;
  readonly density?: 'compact' | 'comfortable' | 'touch';
  readonly label?: string;
  readonly className?: string;
}

/**
 * Master and detail stay mounted in one DOM position. A width change only flips `data-layout` (split side by
 * side, or stacked master over detail), so scroll offsets, tree expansion and focus survive every layout.
 */
export function MasterDetailShell({ state, master, detail, layout = 'auto', stackBreakpoint = DEFAULT_STACK_BREAKPOINT, theme, density, label = 'Master detail', className }: MasterDetailShellProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const effective = useContainerLayout(rootRef, layout, stackBreakpoint);
  useScrollMemory(rootRef, effective);
  const onDetailKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (Object.keys(state.drafts).length > 0) return; // field-first Escape: the field reverts its draft before focus returns
    if (returnFocusToMaster(state)) event.preventDefault();
  };
  return (
    <div
      ref={rootRef}
      className={['g3-md', theme ? 'gui3-root' : '', className ?? ''].filter(Boolean).join(' ')}
      data-layout={effective}
      data-gui3-theme={theme}
      data-gui3-density={density}
      role="group"
      aria-label={label}
    >
      <div className="g3-md-master">{master}</div>
      <section className="g3-md-detail" aria-label="Detail" onKeyDown={onDetailKeyDown}>{detail}</section>
    </div>
  );
}

export function RegisterTree({ state }: { readonly state: MasterDetailState }) {
  const nodes = useMemo(() => createRegisterTreeNodes(state.registers), [state.registers]);
  return (
    <div className="g3-md-tree">
      <Input type="search" aria-label="Filter register tree" placeholder="Filter registers" value={state.filter} onCommand={c => state.setFilter(c.value)} />
      <Tree
        ref={state.treeRef}
        label="Register hierarchy"
        nodes={nodes}
        expandedIds={state.expandedIds}
        selectedIds={state.selectedId === null ? [] : [state.selectedId]}
        activeId={state.treeActiveId}
        query={state.filter}
        onCommand={state.onTreeCommand}
      />
    </div>
  );
}

export function RegisterGrid({ state, label = 'Register map' }: { readonly state: MasterDetailState; readonly label?: string }) {
  const { select } = state;
  const columns = useMemo<readonly TableColumn<RegisterRecord>[]>(() => [
    { id: 'name', label: 'Register', width: 168, pin: 'start', value: r => r.name },
    {
      id: 'inspect',
      label: 'Detail',
      width: 78,
      value: r => r.id,
      format: r => (
        <Button data-master-trigger="" tabIndex={-1} aria-label={`Inspect ${r.name} (ID ${r.id})`} onCommand={() => select(r.id, { kind: 'row', id: r.id })}>Inspect</Button>
      ),
    },
    { id: 'address', label: 'Address', width: 116, value: r => r.address },
    { id: 'bank', label: 'Bank', width: 84, facets: REGISTER_BANKS.map(b => b.name), value: r => r.bank },
    { id: 'access', label: 'Access', width: 68, value: r => r.access },
    { id: 'divider', label: 'Divider', kind: 'number', width: 72, value: r => r.divider },
    { id: 'id', label: 'ID', kind: 'number', width: 56, value: r => r.id },
  ], [select]);
  const source = useMemo<DataSource<RegisterRecord>>(() => ({ mode: 'client', rows: state.registers }), [state.registers]);
  // Enter on a grid cell, or a click on a cell, opens that row in the detail pane (same path as its Inspect button).
  const rowOf = (target: EventTarget): number | null => {
    const raw = (target as HTMLElement).closest?.('[data-row-id]')?.getAttribute('data-row-id');
    const id = raw === null || raw === undefined || raw === '' ? Number.NaN : Number(raw);
    return Number.isSafeInteger(id) ? id : null;
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' || event.defaultPrevented || (event.target as HTMLElement).getAttribute('role') !== 'gridcell') return;
    const id = rowOf(event.target);
    if (id !== null) { event.preventDefault(); select(id, { kind: 'row', id }); }
  };
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button,input,a') !== null || (event.target as HTMLElement).closest('td[role="gridcell"]') === null) return;
    const id = rowOf(event.target);
    if (id !== null) select(id, { kind: 'row', id });
  };
  return (
    <div className="g3-md-grid" ref={state.gridRef} onKeyDown={onKeyDown} onClick={onClick}>
      <DataGrid label={label} source={source} columns={columns} getRowId={r => r.id} selectionMode="single" selectionStore={state.selectionStore} />
    </div>
  );
}

/** Three supply rails over time. Zero samples and isolated samples between gaps are drawn, never dropped. */
export function RegisterChartDetail({ register, renderer = 'svg', height = 220 }: { readonly register: RegisterRecord; readonly renderer?: 'svg' | 'canvas'; readonly height?: number }) {
  const x = SAMPLE_TIMES_MS;
  const series = useMemo(() => register.rails.map(r => ({ id: r.id, label: r.label, values: r.samples })), [register]);
  return (
    <LineChart
      key={register.id}
      title={`${register.name} supply rails`}
      summary={`Three supply rails sampled every 5 ms for register ID ${register.id}`}
      renderer={renderer}
      x={x}
      xLabel="Time (ms)"
      yLabel="Voltage (V)"
      series={series}
      height={height}
      showToolbar={false}
    />
  );
}

export function RegisterInspector({ state }: { readonly state: MasterDetailState }) {
  const { active, drafts, setDraft, updateRegister } = state;
  const firstFieldRef = useRef<HTMLInputElement | null>(null);
  if (active === null) return <p className="g3-md-empty" role="status">Select a register to inspect it.</p>;
  const divKey = `div-${active.id}`;
  const addrKey = `addr-${active.id}`;
  const divDraft = drafts[divKey];
  const addrDraft = drafts[addrKey];
  const onNumeric = (cmd: NumericFieldCommand) => {
    if (cmd.type === 'draftNumber') setDraft(divKey, { raw: cmd.raw, valid: cmd.valid, error: cmd.error });
    else if (cmd.type === 'commitNumber') { updateRegister(active.id, { divider: cmd.value }); setDraft(divKey, null); }
    else if (cmd.type === 'revertDraft') setDraft(divKey, null);
  };
  const onHex = (cmd: HexFieldCommand) => {
    if (cmd.type === 'draftHex') setDraft(addrKey, { raw: cmd.raw, valid: cmd.valid, error: cmd.error });
    else if (cmd.type === 'commitHex') { updateRegister(active.id, { address: cmd.formatted }); setDraft(addrKey, null); }
    else if (cmd.type === 'revertHexDraft') setDraft(addrKey, null);
  };
  const issues: FieldValidationIssue[] = [];
  if (divDraft && !divDraft.valid && divDraft.error) issues.push({ fieldId: 'divider', controlId: divKey, label: 'Clock divider', message: divDraft.error, entityId: active.id });
  if (addrDraft && !addrDraft.valid && addrDraft.error) issues.push({ fieldId: 'address', controlId: addrKey, label: 'CSR address', message: addrDraft.error, entityId: active.id });
  return (
    <PropertyInspector
      title={active.name}
      subjectId={active.id}
      subjectBadge={`ID ${active.id}`}
      entityId={active.id}
      fluid
      issues={issues}
      sections={[
        {
          id: 'config',
          title: 'Register parameters',
          defaultOpen: true,
          children: (
            <div>
              <InspectorRow controlId={divKey} label="Clock divider" dirty={Boolean(divDraft)} error={divDraft?.error}>
                <NumericField ref={firstFieldRef} id={divKey} fieldId="divider" entityId={active.id} value={active.divider} draft={divDraft?.raw ?? null} min={1} max={64} integer aria-invalid={Boolean(divDraft?.error)} aria-describedby={divDraft?.error ? fieldErrorId(divKey) : undefined} onCommand={onNumeric} />
              </InspectorRow>
              <InspectorRow controlId={addrKey} label="CSR address" dirty={Boolean(addrDraft)} error={addrDraft?.error}>
                <HexAddressField id={addrKey} fieldId="address" entityId={active.id} value={active.address} draft={addrDraft?.raw ?? null} bitWidth={32} alignBytes={4} aria-invalid={Boolean(addrDraft?.error)} aria-describedby={addrDraft?.error ? fieldErrorId(addrKey) : undefined} onCommand={onHex} />
              </InspectorRow>
            </div>
          ),
        },
      ]}
    />
  );
}

export interface MasterDetailProps extends MasterDetailStateOptions {
  readonly layout?: LayoutMode;
  readonly stackBreakpoint?: number;
  readonly theme?: MasterDetailTheme;
  readonly density?: 'compact' | 'comfortable' | 'touch';
  readonly className?: string;
}

/** Register tree + register grid (master) and inspector + rail chart (detail). Selecting ID 0 works like any ID. */
export function MasterDetail({ layout, stackBreakpoint, theme, density, className, ...options }: MasterDetailProps) {
  const state = useMasterDetailState(options);
  const { active } = state;
  return (
    <MasterDetailShell
      state={state}
      layout={layout}
      stackBreakpoint={stackBreakpoint}
      theme={theme}
      density={density}
      className={className}
      master={
        <>
          <header className="g3-md-heading">
            <strong>Register map</strong>
            <Badge>{`${state.registers.length} registers`}</Badge>
          </header>
          <RegisterTree state={state} />
          <RegisterGrid state={state} />
        </>
      }
      detail={
        <>
          <header className="g3-md-heading">
            <strong>{active === null ? 'No subject' : `Subject ID ${active.id} · ${active.name}`}</strong>
          </header>
          <RegisterInspector state={state} />
          {active === null ? null : <RegisterChartDetail register={active} />}
        </>
      }
    />
  );
}

export default MasterDetail;
