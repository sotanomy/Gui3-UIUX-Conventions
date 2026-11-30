import {useId, useState} from 'react';
import {Badge, Button, Input, Select} from '@gui3/primitives';
import type {DemoProps} from '../scenario-types.js';

export function LiveReadback({report}: DemoProps) {
  const [sample,setSample] = useState(40);
  const [draft,setDraft] = useState<string|null>(null);
  const [error,setError] = useState('');
  const errorId = useId();
  return <div className="field-fixture">
    <div className="field-readout"><span>Live threshold</span><output aria-label="Live threshold">{sample} mV</output></div>
    <label>Threshold draft (mV)<Input inputMode="numeric" value={draft ?? String(sample)} aria-invalid={Boolean(error)} aria-describedby={error?errorId:undefined}
      onCommand={c=>{setDraft(c.value);setError('');}}/></label>
    <div><Badge>{draft===null?'Follows live value':'Unapplied draft'}</Badge></div>
    {error && <p id={errorId} role="alert" className="field-error">{error}</p>}
    <div className="field-actions">
      <Button onCommand={()=>{setSample(previous=>previous+1);report('Received a new threshold sample.');}}>Receive sample</Button>
      <Button disabled={draft===null} onCommand={()=>{
        if (draft===null || !/^\d+$/.test(draft) || !Number.isSafeInteger(Number(draft))) {
          setError('Enter a nonnegative whole number in millivolts.');return;
        }
        setSample(Number(draft));setDraft(null);setError('');report('Applied threshold '+Number(draft)+' mV.');
      }}>Apply threshold</Button>
      <Button disabled={draft===null} onCommand={()=>{setDraft(null);setError('');report('Restored the latest sample.');}}>Discard draft</Button>
    </div>
  </div>;
}

const devices = [
  {id:'bridge-a',label:'Bridge A',ports:['Clock','RX']},
  {id:'bridge-b',label:'Bridge B',ports:['Clock','TX']},
  {id:'offline',label:'Offline bridge',ports:[]}
];

export function DependentPort({report}: DemoProps) {
  const [bridge,setBridge] = useState(devices[0]), [port,setPort] = useState('Clock');
  const [connected,setConnected] = useState('No port connected.');
  return <div className="field-fixture">
    <label>Bridge<Select value={bridge.id} onCommand={c=>{
      const next=devices.find(d=>d.id===c.value)!;
      setBridge(next);
      if(!next.ports.includes(port)) setPort('');
      report('Showing '+next.label+'.');
    }}>{devices.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</Select></label>
    <label>Port<Select value={port} disabled={bridge.ports.length===0} onCommand={c=>setPort(c.value)}>
      <option value="">{bridge.ports.length?'Choose a port':'No ports available'}</option>
      {bridge.ports.map(name=><option key={name}>{name}</option>)}
    </Select></label>
    <div className="field-actions"><Button disabled={!port} onCommand={()=>{const next=bridge.label+' / '+port;setConnected(next);report('Connected '+next);}}>Connect port</Button></div>
    <output aria-label="Connected port">{connected}</output>
  </div>;
}

const channelNames:Record<string,string> = {'rx-0':'Receive','tx-0':'Transmit'};

export function EntityDrafts({report}: DemoProps) {
  const [id,setId] = useState('rx-0'), [names,setNames] = useState(channelNames);
  const [drafts,setDrafts] = useState<Record<string,string>>({});
  const dirty = Object.hasOwn(drafts,id);
  const blank = dirty && !drafts[id].trim();
  const reason = useId();
  return <div className="field-fixture">
    <label>Inspected channel<Select value={id} onCommand={c=>{setId(c.value);report('Inspecting '+c.value);}}>
      <option value="rx-0">RX-0</option><option value="tx-0">TX-0</option>
    </Select></label>
    <label>Channel alias<Input value={dirty?drafts[id]:names[id]} maxLength={40} aria-invalid={blank} aria-describedby={blank?reason:undefined} onCommand={c=>setDrafts({...drafts,[id]:c.value})}/></label>
    {blank && <span className="field-error" id={reason}>Enter a nonblank alias to save.</span>}
    <div className="field-readout"><span>Applied alias</span><output aria-label="Applied alias">{names[id]}</output></div>
    <div className="field-actions"><Button disabled={!dirty || !drafts[id]?.trim()} onCommand={()=>{
      setNames({...names,[id]:drafts[id].trim()});
      const remaining={...drafts};delete remaining[id];setDrafts(remaining);
      report('Saved alias for '+id+'.');
    }}>Save channel alias</Button></div>
  </div>;
}
