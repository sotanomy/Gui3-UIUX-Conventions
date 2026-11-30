import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { Icon } from "../Icon";
import { StudyArtwork } from "./StudyArtwork";
import { fitScene, layers, zoomAt, type Camera, type LayerId, type Size } from "./model";
import "./canvas-lab.css";

interface Props { onInspect: (id: string, state: string) => void }
const initialSize = {w: 560, h: 240};
const shortLabels: Record<LayerId,string> = {frame:"Frame",grid:"Grid",transition:"Transition"};

export function CanvasLab({ onInspect }: Props) {
  const prefix = useId().replace(/[^a-zA-Z0-9_-]/g,"");
  const viewport = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<Size>(initialSize);
  const [active, setActive] = useState<LayerId>("frame");
  const [camera, setCamera] = useState<Camera>(() => fitScene(initialSize));
  const [panning, setPanning] = useState(false);
  const pan = useRef<{id:number; x:number; y:number} | null>(null);
  const followingFit = useRef(true);
  const previousSize = useRef<Size>(initialSize);
  const selected = layers.find(layer => layer.id === active)!;

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    function resize() {
      if (!element) return;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const next = {w: rect.width, h: rect.height};
      const old = previousSize.current;
      if (next.w === old.w && next.h === old.h) return;
      const fitting = followingFit.current;
      setCamera(c => fitting ? fitScene(next) : {...c,x:c.x+(next.w-old.w)/2,y:c.y+(next.h-old.h)/2});
      setSize(next);
      previousSize.current = next;
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function fit() {
    followingFit.current = true;
    setCamera(fitScene(size));
  }
  const zoom = useCallback((factor:number, point:{x:number;y:number}) => {
    followingFit.current = false;
    setCamera(c => zoomAt(c,point,factor));
  }, []);
  const center = {x:size.w/2,y:size.h/2};
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    function wheel(event:WheelEvent) {
      if (!element || (!event.ctrlKey && !event.metaKey)) return;
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const delta = event.deltaMode === 1 ? event.deltaY*16 : event.deltaMode === 2 ? event.deltaY*rect.height : event.deltaY;
      zoom(Math.exp(-Math.max(-200,Math.min(200,delta))*.0035), {x:event.clientX-rect.left,y:event.clientY-rect.top});
    }
    element.addEventListener("wheel",wheel,{passive:false});
    return () => element.removeEventListener("wheel",wheel);
  }, [zoom]);

  function pointerDown(e:PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest("[data-wc-object]")) return;
    e.currentTarget.focus({preventScroll:true});
    e.currentTarget.setPointerCapture(e.pointerId);
    pan.current = {id:e.pointerId,x:e.clientX,y:e.clientY};
    setPanning(true);
  }
  function pointerMove(e:PointerEvent<SVGSVGElement>) {
    const drag = pan.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!dx && !dy) return;
    followingFit.current=false;
    pan.current={id:drag.id,x:e.clientX,y:e.clientY};
    setCamera(c => ({...c,x:c.x+dx,y:c.y+dy}));
  }
  function pointerUp(e:PointerEvent<SVGSVGElement>) {
    if (pan.current?.id !== e.pointerId) return;
    pan.current=null;
    setPanning(false);
    if(e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function keys(e:KeyboardEvent<SVGSVGElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const distance=e.shiftKey?72:24;
    const motion:Record<string,[number,number]>={
      ArrowLeft:[distance,0],ArrowRight:[-distance,0],ArrowUp:[0,distance],ArrowDown:[0,-distance],
    };
    if (motion[e.key]) {
      const [x,y]=motion[e.key];
      followingFit.current=false;
      setCamera(c=>({...c,x:c.x+x,y:c.y+y}));
    } else if(e.key==="+"||e.key==="=") zoom(1.25,center);
    else if(e.key==="-") zoom(0.8,center);
    else if(e.key==="0") fit();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }

  return <section className="wc-lab" aria-label="Atlas canvas lab">
    <header className="wc-bar">
      <h2><Icon name="symbol-color"/>Atlas canvas lab</h2>
      <div className="wc-zoom-controls" role="group" aria-label="Canvas zoom">
        <button type="button" aria-label="Zoom out" title="Zoom out (−)" onClick={()=>zoom(.8,center)} disabled={camera.scale<=.15}><Icon name="remove"/></button>
        <output aria-label="Canvas zoom level">{Math.round(camera.scale*100)}%</output>
        <button type="button" aria-label="Zoom in" title="Zoom in (+)" onClick={()=>zoom(1.25,center)} disabled={camera.scale>=4}><Icon name="add"/></button>
        <button type="button" className="wc-fit" onClick={fit} aria-label="Fit canvas to view" title="Fit canvas to view (0)"><Icon name="screen-full"/><span>Fit</span></button>
      </div>
    </header>
    <div className="wc-body">
      <aside className="wc-layers" aria-label="Lab layers">
        <h3>Layers</h3>
        {layers.map(layer=><button type="button" aria-pressed={layer.id===active} aria-label={`Select ${layer.name} layer`} onClick={()=>setActive(layer.id)} key={layer.id}>
          <Icon name={layer.icon}/><span className="wc-layer-long">{layer.name}</span><span className="wc-layer-short">{shortLabels[layer.id]}</span>
        </button>)}
      </aside>
      <svg ref={viewport} className={`wc-stage${panning?" wc-dragging":""}`} role="group" tabIndex={0}
          aria-label="Pan and zoom canvas" aria-describedby={prefix+"-help"}
          viewBox={`0 0 ${size.w} ${size.h}`} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
          onPointerCancel={pointerUp} onLostPointerCapture={pointerUp} onKeyDown={keys}>
        <defs><pattern id={prefix+"-grid"} width={18*camera.scale} height={18*camera.scale} x={camera.x} y={camera.y} patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r={Math.min(1, camera.scale*.9)} fill="var(--vscode-descriptionForeground)" opacity=".45"/>
        </pattern></defs>
        <rect width="100%" height="100%" fill={`url(#${prefix}-grid)`}/>
        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
          <StudyArtwork active={active} onSelect={setActive} prefix={prefix}/>
        </g>
      </svg>
      <aside className="wc-inspector" aria-label="Lab inspector">
        <h3>Inspector</h3>
        <div className="wc-inspector-target"><Icon name={selected.icon}/><strong>{selected.name}</strong></div>
        <span className="wc-kind">{selected.kind}</span>
        <dl>{selected.properties.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <button type="button" className="wc-reference" onClick={()=>onInspect(selected.reference.node,selected.reference.state)}>
          <Icon name="inspect"/>{selected.reference.title}
        </button>
      </aside>
    </div>
    <footer className="wc-caption"><Icon name="move"/><span id={prefix+"-help"}>Drag empty space or use arrow keys to pan. Use + / − to zoom.</span></footer>
  </section>;
}
