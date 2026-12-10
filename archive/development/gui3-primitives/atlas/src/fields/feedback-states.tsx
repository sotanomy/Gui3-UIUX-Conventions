import {useEffect, useRef, useState} from 'react';
import {Badge, Button, Input, Kbd, Select, Skeleton} from '@gui3/primitives';
import type {DemoProps} from '../scenario-types.js';

export function StatusAction({report}: DemoProps) {
  const [watching,setWatching] = useState(false);
  return <div className="field-fixture">
    <div className="field-readout"><span>Clock recovery monitor</span><Badge role="status">{watching?'Watching':'Paused'}</Badge></div>
    <div className="field-actions"><Button onCommand={()=>{
      setWatching(!watching);report(watching?'Paused the monitor.':'Started the monitor.');
    }}>{watching?'Pause monitor':'Resume monitor'}</Button></div>
  </div>;
}

type ReadState = 'idle'|'loading'|'error'|'ready';

export function ReadWithRetry({report}: DemoProps) {
  const [state,setState] = useState<ReadState>('idle');
  const attempts = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const messages:Record<ReadState,string> = {
    idle:'Capture metadata has not been read.', loading:'Reading capture metadata…',
    error:'Capture metadata was unavailable. Retry the read.', ready:'Capture metadata loaded.'
  };
  function startRead() {
    if(state==='loading') return;
    const attempt = ++attempts.current;
    setState('loading');
    timer.current=setTimeout(()=>{
      const next=attempt===1?'error':'ready';
      setState(next);report(messages[next]);
    },850);
  }
  return <div className="field-fixture">
    <p className="field-note">This local source fails its first read and succeeds on retry.</p>
    <div role="status">{messages[state]}</div>
    <section aria-label="Capture metadata" aria-busy={state==='loading'} className="field-result-panel">
      {state==='loading' && <><Skeleton/><Skeleton/></>}
      {state==='ready' && <dl className="field-description"><dt>Capture format</dt><dd>Trace CSV</dd></dl>}
    </section>
    <div className="field-actions"><Button onCommand={startRead} pending={state==='loading'}>
      {state==='error'?'Retry metadata':state==='ready'?'Read again':'Read metadata'}
    </Button></div>
  </div>;
}

const faultLabels = ['Link interrupted','Clock unlocked','Buffer overrun'];

export function EmptyResults({report}: DemoProps) {
  const [query,setQuery] = useState('');
  const matches = faultLabels.filter(label=>label.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="field-fixture">
    <label>Filter faults<Input type="search" value={query} onCommand={c=>setQuery(c.value)}/></label>
    <div role="status">{matches.length===0?'No matching faults.':matches.length+' matching '+(matches.length===1?'fault.':'faults.')}</div>
    {matches.length>0 && <ul aria-label="Matching faults" className="field-record-list">{matches.map(item=><li key={item}>{item}</li>)}</ul>}
    <div className="field-actions"><Button disabled={!query} onCommand={()=>{setQuery('');report('Cleared the fault filter.');}}>Clear fault filter</Button></div>
  </div>;
}

type ReadRequest = {sequence:number;subject:string};
const devices:Record<string,string> = {A:'22 mV',B:'37 mV'};

export function StaleResponse({report}: DemoProps) {
  const [subject,setSubject] = useState('A');
  const [queue,setQueue] = useState<ReadRequest[]>([]);
  const [latest,setLatest] = useState<number|null>(null);
  const [value,setValue] = useState('No fresh reading');
  const [result,setResult] = useState('');
  const sequence = useRef(0);
  function deliver(request:ReadRequest) {
    setQueue(items=>items.filter(item=>item.sequence!==request.sequence));
    if (subject===request.subject && request.sequence===latest) {
      setValue(devices[subject]);
      setResult('Accepted '+subject+' #'+request.sequence+'.');report('Accepted reading '+request.sequence+'.');
    } else {
      setResult('Ignored stale '+request.subject+' #'+request.sequence+'.');report('Ignored stale reading '+request.sequence+'.');
    }
  }
  return <div className="field-fixture">
    <label>Probe<Select value={subject} onCommand={c=>{setSubject(c.value);setLatest(null);setValue('No fresh reading');}}>
      <option value="A">Probe A</option><option value="B">Probe B</option>
    </Select></label>
    <div className="field-readout"><span>Selected probe reading</span><output aria-label="Selected probe reading">{value}</output></div>
    <div className="field-actions"><Button onCommand={()=>{
      const request={subject,sequence:++sequence.current};
      setQueue(items=>[...items,request]);setLatest(request.sequence);report('Queued probe '+subject+' #'+request.sequence+'.');
    }}>Request reading</Button></div>
    <div className="field-actions" role="group" aria-label="Queued responses">{queue.map(item=>
      <Button key={item.sequence} onCommand={()=>deliver(item)}>Deliver {item.subject} #{item.sequence}</Button>)}</div>
    <span role="status">{result}</span>
  </div>;
}

export function LocalShortcut({report}: DemoProps) {
  const [draft,setDraft] = useState('Capture start'), [saved,setSaved] = useState('Capture start');
  function commit() {
    const trimmed=draft.trim();
    if(!trimmed) return;
    setSaved(trimmed);setDraft(trimmed);report('Saved annotation: '+trimmed);
  }
  return <div className="field-fixture" role="group" aria-label="Annotation editor" onKeyDown={e=>{
    if(e.nativeEvent.isComposing || e.repeat) return;
    if(e.ctrlKey && !e.altKey && !e.metaKey && e.key==='Enter') {
      e.preventDefault();e.stopPropagation();commit();
    }
  }}>
    <label>Annotation<Input value={draft} onCommand={c=>setDraft(c.value)}/></label>
    <div className="field-actions"><Button disabled={!draft.trim()} onCommand={commit}>Save annotation</Button>
      <span className="field-note">While editing, <Kbd>Ctrl</Kbd> + <Kbd>Enter</Kbd> saves.</span></div>
    <output aria-label="Saved annotation">{saved}</output>
  </div>;
}

export function ReadingQuality({report}: DemoProps) {
  const [connected,setConnected] = useState(true), [voltage,setVoltage] = useState(24);
  const [reference,setReference] = useState<number|null>(null);
  return <div className="field-fixture">
    <div className="field-readout"><span>Observed level</span><output aria-label="Observed level">{voltage} mV</output>
      <Badge role="status">{connected?'Fresh':'Stale — last known'}</Badge></div>
    <div className="field-actions"><Button onCommand={()=>{
      if(!connected) setVoltage(n=>n+3);
      setConnected(!connected);report(connected?'Probe disconnected.':'Fresh sample received.');
    }}>{connected?'Disconnect probe':'Reconnect probe'}</Button>
    <Button disabled={!connected} onCommand={()=>{setReference(voltage);report('Updated reference to '+voltage+' mV.');}}>Use as reference</Button></div>
    <div className="field-readout"><span>Reference</span><output aria-label="Current reference">{reference===null?'Unset':reference+' mV'}</output></div>
  </div>;
}
