import React, {useLayoutEffect, useRef, useState} from 'react';
import {createPortal, flushSync} from 'react-dom';
import {BasePressable, Icon} from '@gui3/ux-core';
import {attachHoverIntent, createPortalHost, registerOverlay} from '@gui3/ux-core/dom';

export function Fields({item}) {
  return <dl className="fields">
    <dt>Object path</dt><dd><code>{item.path}</code></dd>
    <dt>Stage</dt><dd>{item.stage}</dd>
    <dt>Input</dt><dd>{item.input}</dd>
    <dt>Output</dt><dd>{item.output}</dd>
  </dl>;
}

function Overlay({trigger, modal, title, onDismiss, children}) {
  const [host,setHost] = useState(null);
  const panel = useRef(null);
  const stackEntry = useRef(null);
  const latestDismiss = useRef(onDismiss);
  latestDismiss.current = onDismiss;
  useLayoutEffect(() => {
    const host = createPortalHost(trigger);
    setHost(host.element);
    return () => host.dispose();
  },[trigger]);
  useLayoutEffect(() => {
    if (!host) return;
    const entry = registerOverlay({trigger, element:panel.current, modal, onDismiss:reason=>latestDismiss.current(reason)});
    stackEntry.current = entry;
    return () => {entry.dispose(); stackEntry.current=null;};
  },[host,trigger,modal]);
  return host ? createPortal(
    <dialog ref={panel} aria-label={title} className="review-dialog"><div className="dialog-content">{children((reason='programmatic')=>stackEntry.current?.dismiss(reason))}</div></dialog>,
    host
  ) : null;
}

export function InspectDialog({item,trigger,onClose,onMark}) {
  const [confirmAt,setConfirmAt] = useState(null);
  const nested = useRef(null);
  return <Overlay trigger={trigger} modal title={'Inspect '+item.title} onDismiss={onClose}>
    {dismiss=><>
      <p className="eyebrow">Pinned inspector</p><h2>{item.title}</h2><p>{item.role}</p>
      <Fields item={item}/>
      <div className="buttons">
        <BasePressable ref={nested} onCommand={()=>setConfirmAt(nested.current)}>Mark reviewed…</BasePressable>
        <BasePressable onCommand={()=>dismiss()}>Close inspector</BasePressable>
      </div>
      {confirmAt && <Overlay trigger={confirmAt} modal title="Mark object reviewed" onDismiss={()=>setConfirmAt(null)}>
        {dismissConfirm=><><h2>Mark object reviewed?</h2><p>This adds <strong>{item.title}</strong> to this session’s review history.</p>
          <div className="buttons"><BasePressable onCommand={()=>{onMark(item);dismissConfirm();}}>Mark reviewed</BasePressable>
          <BasePressable onCommand={()=>dismissConfirm()}>Cancel</BasePressable></div></>}
      </Overlay>}
    </>}
  </Overlay>;
}

function positionPreview(trigger,panel) {
  const doc=trigger.ownerDocument;
  const win=doc.defaultView;
  function align() {
    const a=trigger.getBoundingClientRect(), b=panel.getBoundingClientRect();
    const space=Number.parseFloat(win.getComputedStyle(panel).getPropertyValue('--gui3-space-4')) || 0;
    const right=a.right+space;
    const side=right+b.width+space <= win.innerWidth;
    const left=side ? right : Math.max(space,Math.min(a.left,win.innerWidth-b.width-space));
    const top=side ? a.top + space : a.bottom+space;
    Object.assign(panel.style,{left:left+'px',top:Math.max(space,Math.min(top,win.innerHeight-b.height-space))+'px'});
  }
  align(); win.addEventListener('resize',align); doc.addEventListener('scroll',align,true);
  return ()=>{win.removeEventListener('resize',align);doc.removeEventListener('scroll',align,true);};
}

export function InspectActions({item,onMark}) {
  const trigger=useRef(null), panel=useRef(null), intent=useRef(null), entry=useRef(null), pin=useRef(null);
  const [preview,setPreview]=useState(false), [pinned,setPinned]=useState(null);
  const [host,setHost]=useState(null);
  const isPinned=useRef(false);
  useLayoutEffect(()=>{
    const mount=createPortalHost(trigger.current);
    setHost(mount.element);
    return ()=>mount.dispose();
  },[]);
  useLayoutEffect(()=>{
    if(!host) return;
    const handle=attachHoverIntent(trigger.current,{
      getPanel:()=>panel.current,
      onOpen:()=>{if(!isPinned.current)flushSync(()=>setPreview(true));},
      onClose:()=>{if(!panel.current?.contains(trigger.current.ownerDocument.activeElement))flushSync(()=>setPreview(false));}
    });
    intent.current=handle;
    return ()=>{handle.dispose();intent.current=null;};
  },[host]);
  useLayoutEffect(()=>{
    if(!preview||!panel.current) return;
    const unposition=positionPreview(trigger.current,panel.current);
    const registration=registerOverlay({trigger:trigger.current,element:panel.current,onDismiss:()=>{intent.current.close();setPreview(false);}});
    entry.current=registration;
    return ()=>{unposition();registration.dispose();entry.current=null;};
  },[preview]);

  function openPinned(anchor) {
    isPinned.current=true;
    if(preview) entry.current?.dismiss();
    setPinned({trigger:anchor,item});
  }
  return <>
    <BasePressable ref={trigger} aria-haspopup="dialog" aria-expanded={preview} onCommand={()=>{
      if (!preview) intent.current?.open();
      panel.current?.querySelector('[data-open-pinned]')?.focus({preventScroll:true});
    }}><Icon name="inspect" size="standard"/>Quick inspect</BasePressable>
    <BasePressable ref={pin} aria-haspopup="dialog" onCommand={()=>openPinned(pin.current)}>Pin inspector</BasePressable>
    {host && preview && createPortal(<section className="preview" ref={panel} role="dialog" aria-label={'Preview '+item.title}>
      <p className="eyebrow">Quick inspect</p><h3>{item.title}</h3><p>{item.role}</p><code>{item.path}</code>
      <div className="buttons"><BasePressable data-open-pinned="" onCommand={()=>openPinned(trigger.current)}>Pin this preview</BasePressable>
      <BasePressable onCommand={()=>entry.current.dismiss()}>Dismiss</BasePressable></div>
    </section>,host)}
    {pinned && <InspectDialog item={pinned.item} trigger={pinned.trigger} onClose={()=>{setPinned(null);isPinned.current=false;}} onMark={onMark}/>}
  </>;
}
