import assert from 'node:assert/strict';
import test from 'node:test';
import { attachSplit } from '../dist/split-controller.js';

function mount(options = {}, store = new Map()) {
  const events = new Map(), attrs = new Map(), changes = [];
  const captured = new Set(), frames = new Map();
  let reads=0, nextFrame=0;
  const noObserver = class { observe(){} disconnect(){} };
  const view = {
    ResizeObserver: noObserver, MutationObserver: noObserver,
    getComputedStyle() {
      reads++;
      return {direction:'ltr',getPropertyValue:key=>({
        '--gui3-sidebar-width':'320px','--gui3-sidebar-min-width':'170px','--gui3-action-target-size':'24px'
      })[key]};
    },
    localStorage:{getItem:key=>store.get(key)??null,setItem:(key,val)=> store.set(key,val)},
    requestAnimationFrame(fn){frames.set(++nextFrame,fn); return nextFrame;},
    cancelAnimationFrame(id){frames.delete(id);}
  };
  const root={clientWidth:800, closest(){return null;}, ownerDocument:{defaultView:view,documentElement:{}},
    style:{setProperty(){}},dataset:{}};
  const sash={offsetWidth:6,focus(){},setAttribute:(key,val)=>attrs.set(key,val),
    addEventListener:(key,listener)=>events.set(key,listener),removeEventListener:key=>events.delete(key),
    setPointerCapture:id=>captured.add(id),releasePointerCapture:id=>captured.delete(id),
    hasPointerCapture:id=>captured.has(id)};
  const config = {...options,onCommand:c=>changes.push(c)};
  const ctrl=attachSplit(root,sash,config);
  function fire(type, x, id=1) { events.get(type)?.({button:0,isPrimary:true,pointerId:id,clientX:x,preventDefault(){}}); }
  function flush(){for(const [id,fn] of frames){frames.delete(id);fn();}}
  return {attrs,changes,ctrl,config,store,root,events,frames,fire,flush,reads:()=>reads};
}

test('pointer move coalesces to one frame; only release issues one persisted command', () => {
  const m=mount({storageKey:'registers',defaultSize:240});
  m.fire('pointerdown',240);
  const baseline=m.reads();
  m.fire('pointermove',250); m.fire('pointermove',255); m.fire('pointermove',280);
  assert.equal(m.frames.size,1); m.flush();
  assert.equal(m.reads(),baseline);assert.equal(m.attrs.get('aria-valuenow'),'280');
  assert.deepEqual(m.changes,[]);m.fire('pointerup',282);
  assert.deepEqual(m.changes,[{type:'resizePane',size:282}]);
  assert.equal(m.store.get('gui3.split-pane.v1:registers'),'282');
  m.ctrl.dispose();assert.equal(m.events.size,0);
  const reload=mount({storageKey:'registers'},m.store);
  assert.equal(reload.attrs.get('aria-valuenow'),'282');reload.ctrl.dispose();
});
test('cancel, lost capture and unrelated pointers cannot persist or publish an unfinished gesture', () => {
  const m=mount({defaultSize:240});
  for(const event of ['pointercancel','lostpointercapture']){
    m.fire('pointerdown',240);m.fire('pointermove',300);
    m.fire('pointerup',300,2);assert.equal(m.frames.size,1);
    m.fire(event,300); m.flush();assert.equal(m.attrs.get('aria-valuenow'),'240');
  }
  assert.equal(m.changes.length,0);m.ctrl.dispose();
});
test('controlled parent may reject a resize; shrinking and growing preserve the requested width', () => {
  const m=mount({size:310,storageKey:'controlled'});
  m.fire('pointerdown',310);m.fire('pointerup',390);
  assert.equal(m.attrs.get('aria-valuenow'),'310');assert.equal(m.changes[0].size,390);
  assert.equal(m.store.size,0);
  m.root.clientWidth=230;m.ctrl.update({...m.config,size:390});assert.equal(m.attrs.get('aria-valuenow'),'200');
  m.root.clientWidth=800;m.ctrl.update({...m.config,size:390});assert.equal(m.attrs.get('aria-valuenow'),'390');
  m.ctrl.dispose();
});
test('invalid persisted values fall back to initial token or default',()=>{
  for(const bad of ['', '   ','NaN','-2','Infinity','broken']){
    const m=mount({storageKey:'x'},new Map([['gui3.split-pane.v1:x',bad]]));
    assert.equal(m.attrs.get('aria-valuenow'),'320');m.ctrl.dispose();
  }
});
