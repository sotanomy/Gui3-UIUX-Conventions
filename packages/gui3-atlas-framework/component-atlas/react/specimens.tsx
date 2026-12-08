// The 16 Live preview specimens. Each renders REAL @gui3/* package exports (compiled from package sources) and
// replays its route state. Session state lives in the app-level bag so drafts survive tab and route switches.
import { createContext, forwardRef, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Combobox, IconButton, Input, Popover, SplitButton, ToggleButton, Tooltip } from "@gui3/primitives";
import { CommandPalette, Tabs } from "@gui3/containers";
import { Tree } from "@gui3/tree";
import { ArrayField, HexAddressField, InspectorRow, NumericField, PropertyInspector, fieldErrorId, fieldHintId, formatHexAddress, mergeDescribedBy, validateHexAddressDraft, validateNumericDraft } from "@gui3/forms";
import { DataGrid, createSelectionStore, setRowsSelected, type TableColumn } from "@gui3/table";
import { ChartsEngineProvider, Heatmap, LineChart } from "@gui3/charts";
import * as offlineECharts from "@gui3/echarts-offline-bridge";
import { COMMANDS, CORES, ENTITIES, LANGUAGES, LATENCY, LAYERS, LINKS, RAILS, REGISTERS, SIGNALS, SPARSE, TRACE_X, railValues, type Signal } from "./data";

type Bag = Record<string, any>;
export const BagCtx = createContext<{ bag: Bag; set: (key: string, next: any, init: any) => void }>({ bag: {}, set: () => {} });
export function useBag<T>(key: string, init: T): [T, (next: T | ((prev: T) => T)) => void] {
  const { bag, set } = useContext(BagCtx);
  return [key in bag ? bag[key] : init, next => set(key, next, init)];
}
/** Draft problems: retained drafts that fail validation. */
export const draftProblems = (bag: Bag) => Object.entries(bag).filter(([key, v]) => key.startsWith("draft:") && v?.error).length;

const tick = (ms = 40) => new Promise(done => setTimeout(done, ms));
const fmt = (command: unknown) => JSON.stringify(command, (_, v) => (typeof v === "bigint" ? `${v}n` : v));
function typeInto(el: HTMLInputElement, text: string) {
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, text);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}
const press = (el: Element | null, key: string) => el?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
/** Replays the route state's interaction once the specimen is mounted. */
function useReplay(state: string, run: (root: HTMLElement) => Promise<void> | void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    const root = ref.current;
    if (root) root.dataset.replay = "pending"; // QA hooks wait until no replay is pending
    void (async () => { try { await tick(); if (live && root) await run(root); await tick(120); } finally { if (root) root.dataset.replay = "done"; } })();
    return () => { live = false; };
  }, [state]);
  return ref;
}
/** Applies a state's data change once per route state; a return from the React TSX tab does not re-seed. */
function useSeed(key: string, state: string, apply: () => void) {
  const [seen, setSeen] = useBag(`seed:${key}`, "");
  useEffect(() => { if (seen !== state) { setSeen(state); apply(); } }, [state]);
}

const Stage = forwardRef<HTMLDivElement, { title: string; log?: string; children: ReactNode; className?: string }>(function Stage({ title, log, children, className }, ref) {
  return (
    <div ref={ref} className={`g3af-stage ${className ?? ""}`}>
      <h2 className="g3af-stage-title">{title}</h2>
      <div className="g3af-stage-body">{children}</div>
      {log !== undefined && <p className="g3af-log" data-part="command-log" role="status">{log || "No command emitted yet"}</p>}
    </div>
  );
});
interface Props { state: string; entity: number | null }
// entityId 0 is a real entity: only null means "none selected".
const eid = (entity: number | null) => (entity === null ? undefined : entity);

function IconButtons({ state, entity }: Props) {
  const [log, setLog] = useState("");
  // The ux-core adapter ships vectors for search, filter, settings, copy, inspect, list-tree, ellipsis and sort-precedence.
  const ref = useReplay(state, root => { if (state === "focused") root.querySelector<HTMLElement>('button[aria-label="Copy file path"]')?.focus(); });
  const item = (icon: any, label: string, command: string) => (
    <IconButton icon={icon} aria-label={label} entityId={eid(entity)} disabled={state === "disabled"} onCommand={c => setLog(fmt({ command, ...c }))} />
  );
  return (
    <Stage ref={ref} title="Editor actions" log={log}>
      <div className="g3af-row" role="toolbar" aria-label="Editor actions">
        {item("copy", "Copy file path", "copyFilePath")}
        {item("search", "Find in file", "actions.find")}
        {item("filter", "Filter problems", "problems.filter")}
        {item("settings", "Editor settings", "workbench.action.openSettings")}
      </div>
    </Stage>
  );
}

function Toggles({ state, entity }: Props) {
  const [log, setLog] = useState("");
  const [wrap, setWrap] = useBag("toggle:wrap", false);
  useSeed("toggle", state, () => setWrap(state === "on"));
  return (
    <Stage title="View options" log={log}>
      <div className="g3af-row">
        <ToggleButton pressed={wrap} entityId={eid(entity)} onCommand={c => { setWrap(!wrap); setLog(fmt({ command: "editor.action.toggleWordWrap", value: !wrap, ...c })); }}>Word wrap</ToggleButton>
        <span className="g3af-hint">editor.wordWrap = {wrap ? '"on"' : '"off"'}</span>
      </div>
    </Stage>
  );
}

function Splits({ state, entity }: Props) {
  const [log, setLog] = useState("");
  const items = [{ id: 0, label: "Run active file" }, { id: 1, label: "Run without debugging" }, { id: 2, label: "Run task…" }];
  const ref = useReplay(state, async root => {
    if (state === "ready") return;
    root.querySelector<HTMLElement>('button[aria-haspopup="menu"]')?.click();
    await tick();
    if (state === "chosen") document.querySelectorAll<HTMLElement>('[role="menuitem"]')[1]?.click();
  });
  return (
    <Stage ref={ref} title="Run" log={log}>
      <SplitButton label="Run" menuLabel="Run options" items={items} entityId={eid(entity)}
        onCommand={c => setLog(fmt(c.type === "press" ? { command: "codeoss.titlebar.run", ...c } : { command: items[c.itemId].label, ...c }))} />
    </Stage>
  );
}

function Combos({ state, entity }: Props) {
  const [log, setLog] = useState("");
  const [value, setValue] = useBag("combo:language", "typescript");
  const ref = useReplay(state, async root => {
    const input = root.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    if (state === "closed") return;
    typeInto(input, state === "empty" ? "zzz" : "j");
    if (state !== "committed") return;
    await tick(); press(input, "ArrowDown"); await tick(); press(input, "Enter");
  });
  return (
    <Stage ref={ref} title="Language mode" log={log}>
      <Combobox aria-label="Select language" options={LANGUAGES} value={value} emptyText="No matches" entityId={eid(entity)} onCommand={c => { setValue(c.value); setLog(fmt({ command: "codeoss.quickpick.accept", ...c })); }} />
      <p className="g3af-hint">Files: <code>{LANGUAGES.find(l => l.value === value)?.label}</code> · {LANGUAGES.length} language modes</p>
    </Stage>
  );
}

function Tooltips({ state, entity }: Props) {
  const [log, setLog] = useState("");
  const ref = useReplay(state, async root => {
    if (state === "hidden") return;
    const trigger = root.querySelector<HTMLElement>("button")!;
    trigger.focus();
    if (state === "dismissed") { await tick(); press(trigger, "Escape"); }
  });
  return (
    <Stage ref={ref} title="Status bar item" log={log}>
      <Tooltip triggerLabel="Problems" entityId={eid(entity)} onCommand={c => setLog(fmt({ command: "codeoss.statusbar.showProblems", ...c }))}>Show the Problems panel</Tooltip>
    </Stage>
  );
}

function Popovers({ state, entity }: Props) {
  const [size, setSize] = useBag("popover:font", "14");
  const ref = useReplay(state, async root => {
    if (state === "closed") return;
    const trigger = root.querySelector<HTMLElement>('button[aria-haspopup="dialog"]')!;
    trigger.click();
    if (state === "returned") { await tick(); press(document.activeElement, "Escape"); }
  });
  return (
    <Stage ref={ref} title="Editor settings">
      <Popover triggerLabel="Editor settings" label="Editor settings">
        <Input aria-label="Font size (px)" value={size} entityId={eid(entity)} onCommand={c => setSize(c.value)} />
      </Popover>
      <p className="g3af-hint">editor.fontSize = {size}</p>
    </Stage>
  );
}

const FILES = [
  { id: "numeric", label: "NumericField.tsx", text: "export const NumericField = forwardRef<HTMLInputElement, NumericFieldProps>(function NumericField(" },
  { id: "hex", label: "HexAddressField.tsx", text: "const check = validateHexAddressDraft(nextRaw, constraints);" },
  { id: "grid", label: "DataGrid.tsx", text: "export function DataGrid<R>({ label, columns, source, getRowId }: DataGridProps<R>) {" },
];
function TabsSpecimen({ state, entity }: Props) {
  const [value, setValue] = useBag("tabs:value", "numeric");
  useSeed("tabs", state, () => setValue(state === "second-active" ? "hex" : "numeric"));
  useEffect(() => { if (entity !== null) setValue(FILES[entity].id); }, [entity]);
  const ref = useReplay(state, () => { if (state === "second-focused") root2(ref.current)?.focus(); });
  const items = FILES.map(f => ({ id: f.id, label: f.label, content: <pre className="g3af-code" tabIndex={0}>{f.text}</pre> }));
  return <Stage ref={ref} title="Open editors"><Tabs label="Open editors" items={items} value={value} onValueChange={setValue} /></Stage>;
}
const root2 = (root: HTMLElement | null) => root?.querySelectorAll<HTMLElement>('[role="tab"]')[1];

function Palette({ state, entity }: Props) {
  const invoker = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("");
  const ref = useReplay(state, async () => {
    setOpen(true); await tick(80);
    const input = document.querySelector<HTMLInputElement>('dialog input');
    if (!input || state === "open") return;
    if (state === "cancelled") { press(input, "Escape"); return; }
    typeInto(input, "side"); await tick();
    if (state === "invoked") press(input, "Enter");
  });
  const commands = COMMANDS.map(([id, label, keywords]) => ({ id, label, keywords: [...keywords], run: () => setLog(fmt({ command: id, entityId: eid(entity) ?? null })) }));
  return (
    <Stage ref={ref} title="Quick access" log={log}>
      <button ref={invoker} type="button" className="gui3-button" onClick={() => setOpen(true)}>Open command palette</button>
      <CommandPalette open={open} triggerRef={invoker} returnFocusRef={invoker} onClose={() => setOpen(false)} commands={commands} />
    </Stage>
  );
}

function Layers({ state, entity }: Props) {
  const [expanded, setExpanded] = useBag<number[]>("tree:expanded", []);
  const [selected, setSelected] = useBag<number[]>("tree:selected", []);
  const [log, setLog] = useState("");
  useSeed("tree", state, () => { setExpanded(state === "collapsed" ? [] : [10]); setSelected(state === "child-selected" ? [0] : []); });
  useEffect(() => { if (entity !== null) { setExpanded(e => (e.includes(10) ? e : [...e, 10])); setSelected([entity]); } }, [entity]);
  return (
    <Stage title="ArtCraft layer stack" log={log} className="g3af-tall">
      <Tree label="Layer stack" nodes={LAYERS} expandedIds={expanded} selectedIds={selected} onCommand={c => {
        setLog(fmt(c));
        if (c.type === "expand") setExpanded(e => (c.expanded ? [...new Set([...e, c.id])] : e.filter(id => id !== c.id)));
        if (c.type === "select") setSelected([...c.selectedIds]);
      }} />
    </Stage>
  );
}

interface Draft { raw: string; error?: string }
/** A committed value plus a retained draft; the draft (and its aria-invalid state) lives in the app-level bag. */
function useField<T>(controlId: string, initial: T) {
  const [value, setValue] = useBag<T>(`value:${controlId}`, initial);
  const [draft, setDraft] = useBag<Draft | null>(`draft:${controlId}`, null);
  return { value, setValue, draft, setDraft };
}
function NumRow({ controlId, fieldId, label, unit, min, max, integer, step, entity, initial, field }: any) {
  const f = field;
  const error = f.draft?.error;
  return (
    <InspectorRow controlId={controlId} label={label} unit={unit} error={error}>
      <NumericField id={controlId} fieldId={fieldId} label={label} value={f.value} draft={f.draft ? f.draft.raw : null} min={min} max={max} step={step} integer={integer} unit={unit}
        entityId={eid(entity)} aria-invalid={Boolean(error)} aria-describedby={mergeDescribedBy(unit ? fieldHintId(controlId) : undefined, error && fieldErrorId(controlId))}
        onCommand={c => {
          if (c.type === "draftNumber") f.setDraft({ raw: c.raw, error: c.error });
          if (c.type === "commitNumber") { f.setValue(c.value); f.setDraft(null); }
          if (c.type === "revertDraft") f.setDraft(null);
        }} />
    </InspectorRow>
  );
}
const numError = (raw: string, c: object) => { const r = validateNumericDraft(raw, c); return r.ok ? undefined : r.message; };

function Numeric({ state, entity }: Props) {
  const field = useField<number>("decision-threshold", 42.5);
  const c = { label: "Confidence threshold", min: 0, max: 100, unit: "%" };
  useSeed("numeric", state, () => {
    if (state === "invalid-draft" && !field.draft) field.setDraft({ raw: "150", error: numError("150", c) });
    if (state === "corrected") { field.setValue(87.5); field.setDraft(null); }
  });
  return (
    <Stage title={`Decision inspector · ${ENTITIES["numeric-field"][entity ?? 0]}`}>
      <NumRow controlId="decision-threshold" fieldId="threshold" label="Confidence threshold" unit="%" min={0} max={100} step={0.5} entity={entity} field={field} />
      <p className="g3af-hint">Committed threshold: <strong data-part="committed">{field.value}</strong> %</p>
    </Stage>
  );
}

const hexConstraints = { bitWidth: 8 as const, requirePrefix: true, groupNibbles: false };
function Registers({ state, entity }: Props) {
  const fields = REGISTERS.map(r => useField<number>(`reg-${r.id}`, r.reset));
  const target = REGISTERS[entity ?? 0];
  const t = fields[entity ?? 0];
  useSeed("hex", state, () => {
    if (state === "invalid-draft" && !t.draft) { const raw = "0x4G"; const r = validateHexAddressDraft(raw, { ...hexConstraints, label: target.name }); t.setDraft({ raw, error: r.ok ? undefined : r.message }); }
    if (state === "committed") { t.setValue(0x5a); t.setDraft(null); }
  });
  return (
    <Stage title="UART0 register bank · 8-bit" className="g3af-bank">
      {REGISTERS.map((r, i) => {
        const f = fields[i], controlId = `reg-${r.id}`, error = f.draft?.error;
        return (
          <div key={r.id} className="g3af-reg" data-register={r.name} data-selected={entity === i}>
            <InspectorRow controlId={controlId} label={`${r.name} @ ${r.offset}`} description={r.note} error={error}>
              <HexAddressField id={controlId} fieldId={r.id} label={r.name} value={f.value} draft={f.draft ? f.draft.raw : null} {...hexConstraints} entityId={i}
                aria-invalid={Boolean(error)} aria-describedby={error ? fieldErrorId(controlId) : undefined}
                onCommand={c => {
                  if (c.type === "draftHex") f.setDraft({ raw: c.raw, error: c.error });
                  if (c.type === "commitHex") { f.setValue(Number(c.address)); f.setDraft(null); }
                  if (c.type === "revertHexDraft") f.setDraft(null);
                }} />
            </InspectorRow>
          </div>
        );
      })}
      <p className="g3af-hint">Committed: {REGISTERS.map((r, i) => `${r.name}=${formatHexAddress(fields[i].value, 8, false)}`).join(" · ")}</p>
    </Stage>
  );
}

const MASKS = [{ id: "m-0", value: "Alpha" }, { id: "m-1", value: "Luma" }, { id: "m-2", value: "Depth" }];
function Masks({ state, entity }: Props) {
  const [items, setItems] = useBag("array:masks", MASKS);
  useSeed("array", state, () => {
    if (state === "initial") setItems(MASKS);
    if (state === "added") setItems(p => (p.some(m => m.id === "m-3") ? p : [...p, { id: "m-3", value: "Matte" }]));
    if (state === "removed") setItems(p => p.filter(m => m.id !== "m-1"));
  });
  return (
    <Stage title="Layer masks">
      <ArrayField fieldId="masks" label="Layer masks" itemLabel="Mask" addLabel="Add mask" items={items} entityId={eid(entity)} onCommand={c => {
        if (c.type === "addItem") setItems(p => [...p, { id: `m-${Math.max(...p.map(m => +m.id.slice(2)), -1) + 1}`, value: "Matte" }]);
        if (c.type === "removeItem") setItems(p => p.filter(m => m.id !== c.itemId));
        if (c.type === "changeItem") setItems(p => p.map(m => (m.id === c.itemId ? { ...m, value: c.value } : m)));
      }} />
    </Stage>
  );
}

function Inspector({ state, entity }: Props) {
  const focal = useField<number>("shot-focal-length", 35);
  const iso = useField<number>("shot-iso", 800);
  const c = { label: "Focal length", min: 8, max: 1200, unit: "mm" };
  useSeed("inspector", state, () => {
    if (state === "invalid" && !focal.draft) focal.setDraft({ raw: "4", error: numError("4", c) });
    if (state === "corrected") { focal.setValue(50); focal.setDraft(null); }
  });
  const issues = [focal.draft?.error && { fieldId: "focalLength", controlId: "shot-focal-length", label: "Focal length", message: focal.draft.error }].filter(Boolean) as any[];
  const sections = [
    { id: "lens", title: "Lens", children: <NumRow controlId="shot-focal-length" fieldId="focalLength" label="Focal length" unit="mm" min={8} max={1200} entity={entity} field={focal} /> },
    { id: "sensor", title: "Sensor", children: <NumRow controlId="shot-iso" fieldId="iso" label="ISO" min={100} max={25600} integer entity={entity} field={iso} /> },
  ];
  return <Stage title="Shot framer"><PropertyInspector title={`Shot ${12 + (entity ?? 0)}`} subjectId={`shot-${12 + (entity ?? 0)}`} entityId={eid(entity)} fluid issues={issues} sections={sections} /></Stage>;
}

const gridStore = createSelectionStore();
const columns: TableColumn<Signal>[] = [
  { id: "name", label: "Signal", value: r => r.name, width: 170 }, { id: "source", label: "Source", value: r => r.source, width: 90 },
  { id: "sink", label: "Sink", value: r => r.sink, width: 100 }, { id: "protocol", label: "Protocol", value: r => r.protocol, width: 100 },
  { id: "mhz", label: "Rate (MHz)", value: r => r.mhz, kind: "number", width: 110 }, { id: "status", label: "Status", value: r => r.status, width: 100 },
];
function Grid({ state, entity }: Props) {
  useSeed("grid", state, () => {
    setRowsSelected(gridStore, SIGNALS.map(s => s.id), false);
    if (state !== "initial") setRowsSelected(gridStore, [0, 2], true);
  });
  useEffect(() => { if (entity !== null) setRowsSelected(gridStore, [entity], true); }, [entity]);
  return (
    <Stage title="Signal routing matrix" className="g3af-grid">
      <div className="g3af-grid-host"><DataGrid key={state === "sorted" ? "sorted" : "plain"} label="Signal routes" columns={columns} source={{ mode: "client", rows: SIGNALS }} getRowId={r => r.id}
        selectionMode="bulk" selectionStore={gridStore} initialQuery={state === "sorted" ? { sorting: [{ id: "name", desc: false }] } : undefined} /></div>
    </Stage>
  );
}

const chartSummary = (values: number[], name: string) => `${name}: ${values.length} samples, range ${Math.min(...values).toFixed(2)} V to ${Math.max(...values).toFixed(2)} V.`;
function Lines({ state, entity }: Props) {
  const ref = useReplay(state, async root => {
    if (state !== "inspected") return;
    const plot = root.querySelector<HTMLElement>('[role="group"][aria-label$="plot area"]');
    plot?.focus(); await tick(); press(plot, "ArrowRight"); await tick(); press(plot, "ArrowRight");
  });
  const empty = state === "empty";
  const series = RAILS.map((r, i) => ({ id: r.id, label: r.label, unit: "V", values: empty ? [] : railValues(r, i), colorToken: (["info-fg", "success-fg", "warning-fg"] as const)[i] }));
  const active = entity === null ? undefined : RAILS[entity].id;
  return (
    <Stage ref={ref} title="Power rails · sequence capture" className="g3af-charts">
      <ChartsEngineProvider engine={offlineECharts as any}>
        {(["svg", "canvas"] as const).map(renderer => (
          <LineChart key={renderer} title={`Rail voltage (${renderer.toUpperCase()})`} renderer={renderer} height={200} summary={empty ? "Rail voltage: no samples." : chartSummary(railValues(RAILS[0]), "Rail voltage")}
            x={empty ? [] : TRACE_X} xUnit="ms" yUnit="V" status={empty ? "empty" : "ready"} activeSeriesId={active} series={series} />
        ))}
      </ChartsEngineProvider>
    </Stage>
  );
}

function Matrix({ state, entity }: Props) {
  const ref = useReplay(state, async root => {
    const plot = root.querySelector<HTMLElement>('[role="group"][aria-label$="matrix area"]');
    plot?.focus(); await tick(); press(plot, "ArrowRight");
    if (state === "restored") { await tick(); press(plot, "ArrowLeft"); }
  });
  const sparse = state === "sparse";
  const values = sparse ? SPARSE : LATENCY;
  const sampled = values.flat().filter(v => v !== null).length;
  return (
    <Stage ref={ref} title="Topology link latency" className="g3af-charts">
      <ChartsEngineProvider engine={offlineECharts as any}>
        <Heatmap title="Link latency" height={220} summary={`Link latency: ${sampled} of ${values.flat().length} cells sampled.`} rows={CORES} columns={LINKS} values={values} valueUnit="ms"
          cellIds={CORES.map((_, r) => LINKS.map((__, c) => `${"abcd"[r]}${c + 1}`))} activePointId={entity === null ? undefined : `${"abcd"[entity]}1`} />
      </ChartsEngineProvider>
    </Stage>
  );
}

export const SPECIMENS: Record<string, (p: Props) => ReactNode> = {
  "icon-button": IconButtons, "toggle-button": Toggles, "split-button": Splits, combobox: Combos, tooltip: Tooltips, popover: Popovers, tabs: TabsSpecimen,
  "command-palette": Palette, tree: Layers, "numeric-field": Numeric, "hex-address-field": Registers, "array-field": Masks, "property-inspector": Inspector,
  "data-grid": Grid, "line-chart": Lines, heatmap: Matrix,
};
