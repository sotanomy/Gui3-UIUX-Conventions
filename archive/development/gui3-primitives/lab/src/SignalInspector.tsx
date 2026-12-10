import { useRef, useState } from "react";
import { Badge, Button, ButtonGroup, CloseButton, Combobox, CopyButton, HoverCard, Input, Kbd, Popover,
  SegmentedButton, Skeleton, SplitButton, ToggleButton, Tooltip } from "@gui3/primitives";
import { Icon } from "@gui3/ux-core/icons";
import { Activity } from "./Activity.js";
import { signals, signalOptions } from "./signals.js";
import type { DataState, LogEntry, Signal } from "./signals.js";

interface InspectorProps {
  signal: Signal;
  pinned: boolean;
  onPin: () => void;
  onLocate: () => void;
  onChoose: (signal: Signal) => void;
  dataState: DataState;
  record: (text: string, signalId?: string) => void;
  entries: LogEntry[];
}

export function SignalInspector({signal,pinned,onPin,onLocate,onChoose,dataState,record,entries}: InspectorProps) {
  const [view, setView] = useState(0);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [showRole, setShowRole] = useState(true);
  const [aliases, setAliases] = useState<Record<string,string>>({});
  const loading = dataState === "loading";
  const alias = aliases[signal.id] ?? "";
  const aliasAtFocus = useRef("");
  const [reads, setReads] = useState<Record<string,number>>({});
  function refresh(all: boolean) {
    setReads(previous => {
      const next = {...previous};
      for (const item of all ? signals : [signal]) next[item.id] = (previous[item.id] ?? 1) + 1;
      return next;
    });
    record(all ? "Reloaded all fixture metadata" : "Reloaded fixture metadata", signal.id);
  }
  function storeAlias(value: string) {
    setAliases(previous => ({...previous, [signal.id]: value}));
  }
  return <section className="inspector" aria-label="Signal inspector">
    <div className="region-head"><h2><Icon name="inspect"/>Inspector</h2><span className="quiet">{pinned?"Pinned":"Follows selection"}</span></div>
    <div className="subject-selector"><div className="picker"><span aria-hidden="true">Inspect signal</span><Combobox aria-label="Inspect signal"
      value={signal.id} options={signalOptions} emptyText="No matching signals" onCommand={c=>{const next=signals.find(s=>s.id===c.value);if(next)onChoose(next);}}/></div>
      <ToggleButton pressed={pinned} onCommand={onPin}>Pin inspector</ToggleButton></div>
    <div className="subject-title"><div><h3 id="inspector-heading">{signal.label}</h3><code>{signal.identifier}</code></div><Badge>{signal.group}</Badge></div>
    <div className="view-tools">
      <SegmentedButton aria-label="View" value={view} options={[{id:0,label:"Properties"},{id:1,label:"Activity"}]} onCommand={c=>setView(c.itemId)}/>
      <Popover triggerLabel="Inspector options" label="Inspector options" open={optionsOpen} onOpenChange={setOptionsOpen}>
        <div className="overlay-body"><div className="overlay-heading"><strong>Inspector options</strong><CloseButton aria-label="Close inspector options" onCommand={()=>setOptionsOpen(false)}/></div>
          <ToggleButton pressed={showRole} onCommand={()=>setShowRole(!showRole)}>Show signal role</ToggleButton>
          <Popover triggerLabel="Restore defaults" label="Restore inspector defaults"><div className="overlay-body">
            <strong>Restore inspector defaults?</strong><p>This shows the role and clears this signal’s local alias.</p>
            <Button variant="primary" disabled={dataState!=="ready"} onCommand={()=>{setShowRole(true);storeAlias("");setOptionsOpen(false);record("Restored inspector defaults",signal.id);}}>Restore</Button>
          </div></Popover>
        </div>
      </Popover>
    </div>
    {view===1 ? <Activity entries={entries}/> : <>
      {loading ? <div className="loading-panel"><p>Reading fixture metadata…</p><Skeleton/><Skeleton/></div> :
        <dl className="property-grid"><dt>Identifier</dt><dd><code>{signal.identifier}</code></dd>
          <dt>Group</dt><dd>{signal.group}</dd>{showRole&&<><dt>Role</dt><dd>{signal.role}</dd></>}
          <dt>Fixture reads</dt><dd>{reads[signal.id] ?? 1}</dd>
          <dt><label htmlFor="signal-alias">Local alias</label></dt><dd><Input id="signal-alias" value={alias} placeholder="Optional display name" maxLength={64}
            readOnly={dataState==="readonly"} onFocus={()=>{aliasAtFocus.current=alias;}} onCommand={c=>storeAlias(c.value)} onBlur={e=>{if(e.currentTarget.value!==aliasAtFocus.current)record("Edited local alias",signal.id);}}/></dd>
        </dl>}
      <ButtonGroup aria-label="Signal tools" className="detail-tools">
        <CopyButton text={signal.identifier} pending={loading} onCommand={c=>record(c.type==="copied"?"Copied identifier":"Clipboard unavailable",signal.id)}>Copy identifier</CopyButton>
        <HoverCard triggerLabel="Signal context" label="Signal context"><div className="overlay-body"><strong>{signal.label}</strong><p>{signal.description}</p><code>{signal.identifier}</code></div></HoverCard>
        <Tooltip triggerLabel="Locate signal" onCommand={onLocate}>Clear the catalog filter and focus the inspected signal</Tooltip>
      </ButtonGroup>
    </>}
    <div className="inspector-foot">
      <SplitButton label="Refresh metadata" menuLabel="More refresh actions" pending={loading}
        items={[{id:0,label:"Refresh all signals"},{id:1,label:"Open session activity"}]}
        onCommand={c=>{if(c.type==="menu"&&c.itemId===1){setView(1);return;}
          refresh(c.type==="menu");}}/>
      <span className="hint"><Kbd>Esc</Kbd> closes a popup</span>
    </div>
  </section>;
}
