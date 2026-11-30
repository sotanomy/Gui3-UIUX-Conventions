import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {BasePressable, Icon} from '@gui3/ux-core';
import {attachRovingFocus} from '@gui3/ux-core/dom';
import {Fields, InspectActions} from './Inspector.jsx';
import {objects} from './objects.jsx';

const themes = [['light','GitHub Light Default'],['dark','One Dark Pro'],['hc-light','High Contrast Light'],['hc-dark','High Contrast Dark']];
const densities = [['compact','Compact'],['comfortable','Comfortable'],['touch','Touch']];

function Profile({label,value,options,onChange}) {
  return <label className="profile">{label}
    <select value={value} onChange={e=>onChange(e.target.value)}>
      {options.map(([id,name])=><option key={id} value={id}>{name}</option>)}
    </select>
  </label>;
}

function ObjectList({selected,current,onSelect,pending}) {
  const list=useRef(null);
  useLayoutEffect(()=>{
    const roving=attachRovingFocus(list.current,{orientation:'vertical'});
    return ()=>roving.dispose();
  },[]);
  return <aside className="object-list"><h2><Icon name="list-tree"/>Capture objects</h2>
    <div role="toolbar" aria-label="Capture objects" aria-orientation="vertical" ref={list}>
      {objects.map(item=><BasePressable key={item.id} data-gui3-roving-item="" aria-pressed={selected===item.id}
        aria-current={current===item.id?'true':undefined} onCommand={()=>onSelect(item)}>
        {item.icon}<span>{item.title}</span>
        {current===item.id&&<small>Current</small>}
      </BasePressable>)}
    </div>
    <p className="list-help">Use ↑ and ↓ to move focus. Enter selects an object.</p>
    <div className="current"><span>Applied object</span><strong>{objects.find(o=>o.id===current).title}</strong>
      {pending && <small>Applying selection…</small>}</div>
  </aside>;
}

function Auxiliary({popup,theme,density,item,onMark,onClose}) {
  useEffect(()=>{
    const handle=()=>onClose();
    popup.addEventListener('pagehide',handle);
    return ()=>popup.removeEventListener('pagehide',handle);
  },[popup,onClose]);
  return createPortal(<main className="gui3-root aux" data-gui3-theme={theme} data-gui3-density={density}>
    <header className="aux-heading"><p className="eyebrow">Auxiliary window</p><h1>{item.title}</h1></header>
    <p>{item.role}</p><Fields item={item}/>
    <div className="buttons"><InspectActions item={item} onMark={onMark}/></div>
    <p className="hint">The inspector opens in this window. The object selection follows the main workspace.</p>
  </main>,popup.document.querySelector('div[data-mount]'));
}

function Workbench() {
  const [theme,setTheme]=useState('light'), [density,setDensity]=useState('compact');
  const [selected,setSelected]=useState(objects[0]), [current,setCurrent]=useState(objects[0].id);
  const [pending,setPending]=useState(false), [popup,setPopup]=useState(null);
  const [events,setEvents]=useState([]);
  const popupButton=useRef(null), inFlight=useRef(null), serial=useRef(0), auxWin=useRef(null);
  const log=message=>{const event={id:++serial.current,message}; setEvents(prev=>[event,...prev].slice(0,8));};
  useEffect(()=>()=>{clearTimeout(inFlight.current);auxWin.current?.close();},[]);
  function apply() {
    if(inFlight.current!==null||selected.id===current) return;
    setPending(true);
    const target=selected;
    log('Applying '+target.title+'…');
    inFlight.current=setTimeout(()=>{
      inFlight.current=null;
      setCurrent(target.id);setPending(false);
      log('Applied '+target.title+'.');
    },700);
  }
  function openWindow() {
    if(auxWin.current&&!auxWin.current.closed) {auxWin.current.focus();return;}
    const doc=popupButton.current.ownerDocument;
    const win=doc.defaultView.open('','','popup,width=650,height=520');
    if(!win){log('The auxiliary window was blocked. Allow pop-ups and try again.');return;}
    win.document.title='Auxiliary inspector · GUI3';
    for(const asset of doc.head.querySelectorAll('[data-review-asset]')) win.document.head.append(asset.cloneNode(true));
    win.document.documentElement.lang='en';
    const target=win.document.createElement('div');target.dataset.mount='';
    win.document.body.append(target);
    auxWin.current=win;setPopup(win);log('Opened auxiliary inspector.');
  }
  const index=objects.indexOf(selected);
  const direction=index===objects.length-1?'input':'output';
  const adjacent=objects[index+(direction==='output'?1:-1)];
  function followConnection() {
    setSelected(adjacent);
    log('Followed '+selected.title+' → '+adjacent.title+'.');
  }
  const mark=item=>log('Reviewed '+item.title+'.');
  return <main className="gui3-root desk" data-gui3-theme={theme} data-gui3-density={density}>
    <header className="titlebar"><div className="app-title"><Icon name="list-tree"/><h1>GUI3 UX Core Reviewer</h1></div>
      <div className="profiles"><Profile label="Theme" options={themes} value={theme} onChange={setTheme}/>
        <Profile label="Density" options={densities} value={density} onChange={setDensity}/></div>
    </header>
    <div className="workspace"><ObjectList selected={selected.id} current={current} pending={pending}
      onSelect={item=>{if(item.id!==selected.id){setSelected(item);log('Selected '+item.title+'.');}}}/>
      <article className="editor" aria-label="Object inspector">
        <div className="editor-bar"><Icon name="inspect"/><strong>Object inspector</strong><code>{selected.path}</code></div>
        <div className="editor-body"><p className="eyebrow">Capture pipeline / {selected.stage}</p>
          <h2 className="object-title">{selected.title}</h2><p>{selected.role}</p>
          <div className="buttons commands">
            <InspectActions item={selected} onMark={mark}/>
            <BasePressable ref={popupButton} onCommand={openWindow}>Open window</BasePressable>
            <BasePressable className="apply" disabled={selected.id===current} pending={pending} onCommand={apply}> {pending?'Applying…':'Apply selection'}</BasePressable>
          </div>
          <p className="hint" data-draft>{pending?'Applying the captured selection.':current===selected.id?'This object is currently applied.':'Selection differs from the applied object.'}</p>
          <h3 className="section-title">Properties</h3><Fields item={selected}/>
          <div className="connection"><span>Connected object</span><BasePressable onCommand={followConnection}>
            Follow {direction} → {adjacent.title}</BasePressable></div>
          <details className="guide"><summary>Interaction guide</summary>
            <ul><li>Hover over Quick inspect, then move diagonally into the preview. Use Enter or touch to open the same information.</li>
            <li>Pin the inspector and choose Mark reviewed. Escape closes the confirmation first and returns focus to its opener.</li>
            <li>Open a second window. Selecting an object in the main workspace updates both inspectors.</li>
            <li>Select another object and apply it. The existing object remains current until the simulated acknowledgement arrives.</li></ul>
          </details>
          <h3 className="section-title">Session history</h3>
          {events.length?<ol aria-label="Session history" className="history">{events.map(e=><li key={e.id}>{e.message}</li>)}</ol>
          :<p className="hint">Selection, apply and review actions appear here.</p>}
        </div>
      </article>
    </div>
    <footer><span>Local capture fixture</span><span role="status">{events[0]?.message||'Ready'}</span></footer>
    {popup&&!popup.closed&&<Auxiliary popup={popup} item={selected} theme={theme} density={density} onMark={mark}
      onClose={()=>{setPopup(null);auxWin.current=null;popupButton.current?.focus({preventScroll:true});}}/>}
  </main>;
}

createRoot(document.getElementById('app')).render(<Workbench/>);
