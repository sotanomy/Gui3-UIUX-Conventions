import { Profiler, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import { Button } from '@gui3/primitives';
import { ActionBar, Card, CollapsibleSection, CommandPalette, Drawer, Modal, PreviewModal, ScrollArea, SidebarViewFrame, SplitPane, Tabs } from '@gui3/containers';
import '@gui3/tokens/tokens.css';
import '@gui3/primitives/styles.css';
import '@gui3/containers/styles.css';

declare global { interface Window { n07Commits: number } }
window.n07Commits = 0;
function ProfiledPane() {
  return <Profiler id="qa-sash" onRender={() => window.n07Commits++}>
    <SplitPane primaryLabel="Explorer width" minSize={100} minSecondarySize={130} maxSize={420} defaultSize={220} storageKey="n07-qa-width"
      primary={<SidebarViewFrame title="Explorer"><label>Local note<input data-harness-control="" aria-label="Local note"/></label></SidebarViewFrame>}>
      <p>Secondary workspace</p>
    </SplitPane>
  </Profiler>;
}
function SubjectShell() {
  const [subject, select] = useState('A');
  const [tab, setTab] = useState('overview');
  const [calls, setCalls] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(false);
  const [palette, setPalette] = useState(false);
  const [extra, setExtra] = useState(false);
  const [rowVisible, setRowVisible] = useState(true);
  const [controlledOpen, setControlledOpen] = useState(true);
  const [rejectToggle, setRejectToggle] = useState(false);
  const [openRequests, setOpenRequests] = useState<boolean[]>([]);
  const [headerCalls, setHeaderCalls] = useState(0);
  const fallback = useRef<HTMLButtonElement>(null);
  const previewRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLButtonElement>(null);
  const paletteRef = useRef<HTMLButtonElement>(null);
  const [orientation, setOrientation] = useState<'horizontal' | 'vertical'>('horizontal');
  const [theme,setTheme] = useState('light');
  const [density,setDensity] = useState('compact');
  const run = () => setCalls(count => count + 1);
  return <main className="gui3-root" data-gui3-theme={theme} data-gui3-density={density}>
    <h1>N07 isolated consumer</h1>
    <label>Profile <select value={theme} onChange={event=>setTheme(event.target.value)}>{['light','dark','hc-light','hc-dark'].map(key=><option key={key}>{key}</option>)}</select></label>
    <label>Density <select value={density} onChange={event=>setDensity(event.target.value)}>{['compact','comfortable','touch'].map(key=><option key={key}>{key}</option>)}</select></label>
    <ActionBar label="Feature commands" actions={[{id:'apply',label:'Apply command',shortLabel:'Apply',icon:'inspect',badge:2}]} onCommand={run}/>
    <button data-harness-control="" type="button" onClick={()=>select('A')}>Select A</button>
    <button data-harness-control="" type="button" onClick={()=>select('B')}>Select B</button>
    <button data-harness-control="" type="button" ref={fallback} onClick={()=>setRowVisible(!rowVisible)}>Toggle preview row</button>
    {rowVisible && <button data-harness-control="" type="button" ref={previewRef}>Show preview</button>}
    <button data-harness-control="" type="button" ref={drawerRef} onClick={()=>setDrawer(true)}>Show drawer</button>
    <p data-testid="selection">Selected {subject}</p><p data-testid="calls">Calls {calls}</p>
    <PreviewModal returnFocusRef={rowVisible ? undefined : fallback} title="Preview record" subjectId={subject} triggerRef={previewRef}
      renderSubject={id=><article><h2>Preview subject {id}</h2>{Array.from({length:100},(_,i)=><p key={i}>{id} · capture {i+1}</p>)}</article>}/>
    <Drawer title="Preferences" open={drawer} onClose={()=>setDrawer(false)} triggerRef={drawerRef}>
      <button data-harness-control="" type="button" ref={modalRef} onClick={()=>setModal(true)}>Open modal</button>
      <button data-harness-control="" type="button" ref={paletteRef} onClick={()=>setPalette(true)}>Open palette</button>
    </Drawer>
    <Modal title="Options" open={modal} onClose={()=>setModal(false)} triggerRef={modalRef}>
      <label>Note <input data-harness-control="" defaultValue="draft"/></label>
    </Modal>
    <CommandPalette title="Search commands" open={palette} onClose={()=>setPalette(false)} triggerRef={paletteRef}
      commands={[{id:'apply',label:'Apply command',keywords:['save'],run},{id:'other',label:'Other command',run:()=>{}}]}/>
    <button data-harness-control="" type="button" onClick={()=>setOrientation(o=>o==='horizontal'?'vertical':'horizontal')}>Change tab orientation</button>
    <Tabs label="Record tabs" orientation={orientation} value={tab} onValueChange={setTab} items={[
      {id:'overview',label:'Overview',content:<label>Draft value <input data-harness-control="" defaultValue="initial"/></label>},
      {id:'locked',label:'Unavailable',disabled:true,content:'Unavailable'},
      {id:'history',label:'History',content:<p>History of {subject}</p>}
    ]}/>
    <p data-testid="tab">Current {tab}</p>
    <CollapsibleSection title="Labels" defaultOpen><label>Draft label <input data-harness-control="" defaultValue="candidate"/></label></CollapsibleSection>
    <div data-testid="controlled-section-harness">
      <button data-harness-control="" type="button" aria-pressed={rejectToggle} onClick={()=>setRejectToggle(value=>!value)}>Reject toggle</button>
      <button data-harness-control="" type="button" onMouseDown={event=>event.preventDefault()} onClick={()=>setControlledOpen(false)}>Parent close metadata</button>
      <button data-harness-control="" type="button" onClick={()=>setControlledOpen(true)}>Parent open metadata</button>
      <p data-testid="open-requests">Open requests {openRequests.map(String).join(',') || 'none'}</p>
      <p data-testid="header-calls">Header calls {headerCalls}</p>
      <p data-testid="outside-static">Non-focusable status text</p>
      <CollapsibleSection title="Capture metadata" open={controlledOpen}
        onOpenChange={next=>{ setOpenRequests(list=>[...list,next]); if(!rejectToggle) setControlledOpen(next); }}
        actions={<Button onCommand={()=>setHeaderCalls(count=>count+1)}>Reset metadata</Button>}>
        <label>Controlled note <input data-harness-control="" defaultValue="timing confirmed"/></label>
      </CollapsibleSection>
      <CollapsibleSection title="Capture metadata" defaultOpen>
        <label>Duplicate metadata note <input data-harness-control="" defaultValue="secondary"/></label>
      </CollapsibleSection>
      <div data-testid="narrow-section-box" style={{width:'min(100%, 320px)'}}>
        <CollapsibleSection title="Capture timing diagnostics and extended recovery interval summary header" defaultOpen
          actions={<Button onCommand={()=>setHeaderCalls(count=>count+1)}>Clear filter</Button>}>
          <p>Constrained section body</p>
        </CollapsibleSection>
      </div>
    </div>
    <Card title="Controls" actions={<button data-harness-control="" onClick={()=>setExtra(!extra)}>Expand notes</button>}>
      <ScrollArea label="Scrollable notes" style={{height:80}}>{Array.from({length:extra?50:20},(_,i)=><p key={i}>Entry {i}</p>)}</ScrollArea>
    </Card>
    <div style={{height:140}}><ProfiledPane/></div>
  </main>;
}
// Portals keep the event owner in the opener while the subject's DOM lives in a second real browser Window.
function Fixture(){
  const [target,setTarget] = useState<HTMLElement|null>(null);
  const open = () => {
    const win=window.open('','n07-qa-aux','width=800,height=650');
    if (!win) return;
    win.document.title='Auxiliary consumer';
    win.document.documentElement.lang='en';
    win.document.body.replaceChildren();
    win.document.head.querySelectorAll('style').forEach(style=>style.remove());
    for(const style of document.head.querySelectorAll('style'))win.document.head.appendChild(style.cloneNode(true));
    const root=win.document.createElement('div');
    win.document.body.appendChild(root);
    setTarget(root);
  };
  return <><SubjectShell/><button data-harness-control="" type="button" onClick={open}>Open auxiliary window</button>{target && createPortal(<SubjectShell/>,target)}</>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
